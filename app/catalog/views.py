"""Server-rendered pages. M3 makes the class check save an attempt and update mastery."""

import json
import re
import uuid
from datetime import timedelta

from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone

from . import models
from .answer_log import log_answer

DEFAULT_LANGUAGE = "python"
LEARNER_COOKIE = "whyline-learner"
COOKIE_MAX_AGE = 60 * 60 * 24 * 365
# A key we made: 32 hex characters. A cookie we did not make is not trusted,
# so a hand-typed value cannot name another device or reach the log.
LEARNER_KEY = re.compile(r"^[0-9a-f]{32}$")


def _language(request):
    wanted = request.GET.get("lang") or DEFAULT_LANGUAGE
    language = models.Language.objects.filter(pk=wanted).first()
    if language is None:
        language = models.Language.objects.filter(pk=DEFAULT_LANGUAGE).first()
    if language is None:
        raise Http404("No languages imported yet. Run: python manage.py import_content")
    return language


def _learner_key(request):
    """A device key until accounts arrive. The client gets it as a cookie."""
    saved = request.COOKIES.get(LEARNER_COOKIE, "")
    if LEARNER_KEY.match(saved):
        return saved
    return uuid.uuid4().hex


def _question_for(concept, language):
    """The language's own check, else the neutral form, else the base check."""
    own = concept.questions.filter(language=language).prefetch_related("options").first()
    if own:
        return own
    if language.id != DEFAULT_LANGUAGE:
        neutral = concept.questions.filter(kind="neutral").prefetch_related("options").first()
        if neutral:
            return neutral
    return concept.questions.filter(kind="base").prefetch_related("options").first()


def _mastery_note(state):
    if state.state == "solid":
        return "This concept is solid: two correct answers on different days."
    if state.confidence == "high":
        return "One correct answer saved. A correct answer on another day makes this solid."
    return "Saved. This concept is worth another look."


def index(request):
    concepts = models.Concept.objects.all()
    return render(
        request,
        "catalog/index.html",
        {
            "concepts": concepts,
            "language_count": models.Language.objects.count(),
            "variant_count": models.Variant.objects.count(),
            "question_count": models.Question.objects.count(),
        },
    )


def class_page(request, number):
    language = _language(request)
    concept = get_object_or_404(models.Concept, number=number)
    learner_key = _learner_key(request)

    variant = concept.variants.select_related("language").filter(language=language).first()
    fallback = None
    if variant is None:
        fallback = concept.variants.select_related("language").filter(language_id=DEFAULT_LANGUAGE).first()

    question = _question_for(concept, language)
    options = list(question.options.select_related("misconception").all()) if question else []
    hints = list(question.hints or []) if question else []
    shown_hints = _shown_hints(request, len(hints))
    solution_note = question.solution_note if question else ""
    solution_code = list(question.solution_code or []) if question else []
    solution_revealed = bool(
        question
        and (solution_note or solution_code)
        and request.method == "GET"
        and request.GET.get("solution") == "1"
        and shown_hints == len(hints)
    )

    sampled = models.Language.objects.filter(variants__concept=concept).order_by("name").distinct()

    feedback = None
    selected = ""
    correct_position = None
    if request.method == "POST" and question:
        selected = request.POST.get("choice", "")
        feedback = _record_answer(request, concept, language, question, options, selected, learner_key, shown_hints)
        if feedback["saved"]:
            correct_position = next((o.position for o in options if o.correct), None)

    state = models.ConceptState.objects.filter(learner_key=learner_key, concept=concept).first()
    due_cue = ""
    if request.method == "GET":
        rows, _ = _review_rows(learner_key)
        due_cue = _due_cue(next((row for row in rows if row["concept"].pk == concept.pk), None))
    choices = [
        {
            "position": option.position,
            "label": option.label,
            "chosen": str(option.position) == selected,
            "is_correct": correct_position == option.position,
        }
        for option in options
    ]

    response = render(
        request,
        "catalog/class.html",
        {
            "concept": concept,
            "language": language,
            "variant": variant,
            "fallback": fallback,
            "question": question,
            "choices": choices,
            "selected": selected,
            "shown_hints": shown_hints,
            "shown_hints_list": hints[:shown_hints],
            "next_hint": shown_hints + 1 if shown_hints < len(hints) else None,
            "hints_total": len(hints),
            "solution_note": solution_note,
            "solution_code": "\n".join(solution_code),
            "solution_revealed": solution_revealed,
            "focus_hints": request.method == "GET"
            and ("hint" in request.GET or "solution" in request.GET),
            "feedback": feedback,
            "mastery": state,
            "mastery_note": _mastery_note(state) if state else "",
            "due_cue": due_cue,
            "sampled": sampled,
            "language_count": models.Language.objects.count(),
            "next_concept": concept.next_concept,
            "previous_concept": concept.previous_concept,
        },
    )
    if request.COOKIES.get(LEARNER_COOKIE) != learner_key:
        response.set_cookie(LEARNER_COOKIE, learner_key, max_age=COOKIE_MAX_AGE, httponly=True, samesite="Lax")
    return response


def _shown_hints(request, total):
    """How many hints of the ladder the learner has revealed, clamped to the list."""
    raw = request.GET.get("hint", 0) if request.method == "GET" else request.POST.get("hints_used", 0)
    try:
        count = int(raw)
    except (TypeError, ValueError):
        count = 0
    return max(0, min(count, total))


def _record_answer(request, concept, language, question, options, choice, learner_key, hints_used=0):
    """Save one attempt and update the concept's state. Feedback is authored."""
    option = next((item for item in options if str(item.position) == choice), None)
    unsure = choice == "unsure"

    if not option and not unsure:
        return {
            "tone": "warning",
            "title": "Pick an answer first.",
            "saved": False,
            "message": "Choose one option, then submit again.",
        }
    if unsure and not question.unsure_label:
        return {
            "tone": "warning",
            "title": "This question has no “not sure” answer.",
            "saved": False,
            "message": "Choose one option, then submit again.",
        }

    misconception = option.misconception if option else None
    blocks = list(option.blocks or []) if option else list(question.unsure_blocks or [])

    # The same answer is one record per day, however often it is submitted.
    # Another day is a new attempt, which is how mastery can reach two days.
    existing = (
        models.Attempt.objects.filter(
            learner_key=learner_key,
            question=question,
            choice=choice,
            created_at__date=timezone.localdate(),
        )
        .order_by("created_at")
        .first()
    )
    if existing:
        state = models.ConceptState.objects.filter(learner_key=learner_key, concept=concept).first()
        return {
            "tone": "info" if existing.correct else "warning",
            "title": "That is right." if existing.correct else "That is not right yet.",
            "saved": True,
            "duplicate": True,
            "why": option.why if option else "",
            "blocks": blocks,
            "takeaway": question.takeaway,
            "misconception": misconception,
            "mastery_note": _mastery_note(state) if state else "Already saved on this device.",
        }

    attempt = models.Attempt.objects.create(
        question=question,
        learner_key=learner_key,
        language=language,
        choice=choice,
        correct=bool(option and option.correct),
        unsure=unsure,
        hints_used=hints_used,
        explanation={
            "question": question.prompt,
            "why": option.why if option else "",
            "blocks": blocks,
            "takeaway": question.takeaway,
            "misconception": misconception.key if misconception else "",
        },
    )

    state, _ = models.ConceptState.objects.get_or_create(learner_key=learner_key, concept=concept)
    if attempt.correct:
        earlier_day = (
            models.Attempt.objects.filter(
                question__concept=concept,
                learner_key=learner_key,
                correct=True,
                created_at__date__lt=timezone.localdate(),
            )
            .exclude(pk=attempt.pk)
            .exists()
        )
        state.state = "solid" if earlier_day else "shaky"
        state.confidence = "high"
    else:
        state.state = "shaky"
        state.confidence = "low"
    state.save()
    log_answer(attempt, state.state)

    if unsure:
        tone, title = "info", "You are not sure yet."
    elif attempt.correct:
        tone, title = "info", "That is right."
    else:
        tone, title = "warning", "That is not right yet."
    return {
        "tone": tone,
        "title": title,
        "saved": True,
        "why": option.why if option else "",
        "blocks": blocks,
        "takeaway": question.takeaway,
        "misconception": misconception,
        "mastery_note": _mastery_note(state),
    }


def _review_rows(learner_key):
    """One row per class: mastery status and the day its review is due."""
    concepts = list(models.Concept.objects.prefetch_related("prerequisites"))
    states = {
        state.concept_id: state
        for state in models.ConceptState.objects.filter(learner_key=learner_key)
    }
    latest = {}
    for attempt in (
        models.Attempt.objects.filter(learner_key=learner_key)
        .select_related("question", "language")
        .order_by("-created_at")
    ):
        latest.setdefault(attempt.question.concept_id, attempt)

    today = timezone.localdate()
    solid = {concept_id for concept_id, state in states.items() if state.state == "solid"}
    rows = []
    for concept in concepts:
        state = states.get(concept.id)
        attempt = latest.get(concept.id)
        if state and state.state == "solid":
            status = "solid"
            due = None
        elif state and state.state == "shaky":
            status = "shaky"
            if state.confidence == "low":
                due = today
            elif attempt:
                due = attempt.created_at.date() + timedelta(days=concept.review_after_days)
            else:
                due = today
        else:
            status = "unknown"
            due = today
        language = attempt.language if attempt else None
        rows.append(
            {
                "concept": concept,
                "state": state,
                "attempt": attempt,
                "status": status,
                "label": {"solid": "Solid", "shaky": "Worth checking", "unknown": "Not started"}[status],
                "due": due,
                "overdue_days": (today - due).days if due and due < today else 0,
                "language": language,
                "ready": all(prerequisite.pk in solid for prerequisite in concept.prerequisites.all()),
            }
        )
    return rows, solid


def _due_cue(row):
    """A short plain sentence for the class page, from the same date rule."""
    if row is None:
        return ""
    if row["status"] == "solid":
        return "This class is solid. Come back in a few days to keep it fresh."
    if row["status"] == "unknown":
        return "This class is new to you."
    if row["due"] is None:
        return ""
    if row["due"] <= timezone.localdate():
        if row["overdue_days"]:
            days = row["overdue_days"]
            return f"A review is due: it is {days} day{'s' if days != 1 else ''} late."
        return "A review is due today."
    return f"A review is due from {row['due'].day} {row['due'].strftime('%B')}."


def _export_rows(rows):
    """The progress rows as plain data, for a JSON download."""
    export = []
    for row in rows:
        concept = row["concept"]
        attempt = row.get("attempt")
        export.append(
            {
                "class": concept.number,
                "slug": concept.slug,
                "title": concept.title,
                "status": row["status"],
                "due": row["due"].isoformat() if row["due"] else None,
                "review_after_days": concept.review_after_days,
                "language": row["language"].id if row["language"] else None,
                "last_answer_date": attempt.created_at.date().isoformat() if attempt else None,
                "last_answer_correct": bool(attempt and attempt.correct),
                "confidence": row["state"].confidence if row["state"] else "",
            }
        )
    return export


def progress_export(request):
    """Download this device's progress as JSON. No score, just what the page shows."""
    learner_key = _learner_key(request)
    rows, solid = _review_rows(learner_key)
    payload = {
        "generated": timezone.now().replace(microsecond=0).isoformat(),
        "learner_key": learner_key,
        "rule": "A class is solid after a correct answer on two different days.",
        "summary": {
            "solid": len(solid),
            "worth_checking": sum(1 for row in rows if row["status"] == "shaky"),
            "not_started": sum(1 for row in rows if row["status"] == "unknown"),
        },
        "classes": _export_rows(rows),
    }
    response = HttpResponse(
        json.dumps(payload, indent=2, ensure_ascii=False),
        content_type="application/json; charset=utf-8",
    )
    response["Content-Disposition"] = 'attachment; filename="whyline-progress.json"'
    if request.COOKIES.get(LEARNER_COOKIE) != learner_key:
        response.set_cookie(LEARNER_COOKIE, learner_key, max_age=COOKIE_MAX_AGE, httponly=True, samesite="Lax")
    return response


def progress(request):
    """The learner's mastery, the due review queue and the next class."""
    learner_key = _learner_key(request)
    rows, solid = _review_rows(learner_key)
    today = timezone.localdate()
    review = sorted(
        (row for row in rows if row["status"] != "solid" and row["due"] <= today),
        key=lambda row: (row["due"], row["concept"].number),
    )
    later = sorted(
        (row for row in rows if row["status"] != "solid" and row["due"] > today),
        key=lambda row: (row["due"], row["concept"].number),
    )
    next_row = next(
        (row for row in sorted(rows, key=lambda item: item["concept"].number) if row["status"] != "solid" and row["ready"]),
        None,
    )

    response = render(
        request,
        "catalog/progress.html",
        {
            "rows": rows,
            "review": review,
            "later": later,
            "next_row": next_row,
            "solid_count": len(solid),
            "shaky_count": sum(1 for row in rows if row["status"] == "shaky"),
            "unknown_count": sum(1 for row in rows if row["status"] == "unknown"),
            "language": models.Language.objects.filter(pk=DEFAULT_LANGUAGE).first(),
        },
    )
    if request.COOKIES.get(LEARNER_COOKIE) != learner_key:
        response.set_cookie(LEARNER_COOKIE, learner_key, max_age=COOKIE_MAX_AGE, httponly=True, samesite="Lax")
    return response


def lab_page(request, number):
    """One authored step-through lab, in the language's adapter or Python's."""
    language = _language(request)
    concept = get_object_or_404(models.Concept, number=number)
    lab = concept.lab or {}
    adapters = lab.get("adapters") or {}
    adapter = adapters.get(language.id)
    fell_back = False
    if adapter is None:
        adapter = adapters.get(DEFAULT_LANGUAGE)
        fell_back = adapter is not None
    if not adapter:
        raise Http404("No lab for this class yet.")

    code = list(adapter.get("code") or [])
    steps = list(adapter.get("steps") or [])
    try:
        current = int(request.GET.get("step", 1))
    except (TypeError, ValueError):
        current = 1
    current = max(1, min(current, len(steps))) if steps else 1
    step = steps[current - 1] if steps else {"line": 0, "note": "", "variables": {}, "output": []}
    line_number = step.get("line")
    code_lines = [
        {"number": index + 1, "text": text, "current": index + 1 == line_number}
        for index, text in enumerate(code)
    ]
    adapter_language = language if not fell_back else models.Language.objects.filter(pk=DEFAULT_LANGUAGE).first()

    return render(
        request,
        "catalog/lab.html",
        {
            "concept": concept,
            "language": language,
            "adapter_language": adapter_language,
            "fell_back": fell_back,
            "lab": lab,
            "code_lines": code_lines,
            "step": step,
            "variables": list((step.get("variables") or {}).items()),
            "output": step.get("output") or [],
            "current": current,
            "focus_step": "step" in request.GET,
            "total": len(steps),
            "previous_step": current - 1 if current > 1 else None,
            "next_step": current + 1 if current < len(steps) else None,
        },
    )


def start(request):
    return redirect("catalog:class", number=1)

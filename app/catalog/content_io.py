"""YAML in git, database as a projection.

One file per concept. Variants and questions live inside it, so a concept and
its answer stay in one diff. The misconception catalogue is one file, because a
key is shared by every concept that uses it.

The shape matches docs/product/content-schema.md §2–§5, with the variants and
questions grouped per concept file instead of one file each.
"""

import pathlib

import yaml

from . import models

CONCEPTS_DIR = pathlib.Path("content") / "concepts"
LANGUAGES_FILE = pathlib.Path("content") / "languages.yaml"
MISCONCEPTIONS_FILE = pathlib.Path("content") / "misconceptions.yaml"


# ---------------------------------------------------------------- dump


def concept_to_dict(concept) -> dict:
    data = {
        "slug": concept.slug,
        "number": concept.number,
        "short": concept.short,
        "title": concept.title,
        "kicker": concept.kicker,
        "minutes": concept.minutes,
        "goal": concept.goal,
        "teach": list(concept.teach or []),
        "trap": {"claim": concept.trap_claim, "explain": concept.trap_explain},
        "task": concept.task,
        "takeaway": concept.takeaway,
        "terms": [list(pair) for pair in (concept.terms or [])],
    }
    if concept.deep:
        data["deep"] = dict(concept.deep)
    if concept.lab:
        data["lab"] = dict(concept.lab)
    data.update(
        {
            "review_after_days": concept.review_after_days,
            "variants": [
                variant_to_dict(variant)
                for variant in concept.variants.select_related("language").order_by("language__name")
            ],
            "questions": [question_to_dict(question) for question in _ordered_questions(concept)],
        }
    )
    return data


def variant_to_dict(variant) -> dict:
    data = {"language": variant.language_id, "code": list(variant.code or [])}
    if variant.check_code:
        data["check_code"] = list(variant.check_code)
    data.update(
        {
            "note": variant.note,
            "reference": variant.reference,
            "checked_on": variant.checked_on.isoformat() if variant.checked_on else None,
        }
    )
    return data


def question_to_dict(question) -> dict:
    return {
        "kind": question.kind,
        "language": question.language_id,
        "answer_type": question.answer_type,
        "prompt": question.prompt,
        "code": list(question.code or []),
        "note": question.note,
        "unsure": {"label": question.unsure_label, "blocks": list(question.unsure_blocks or [])}
        if question.unsure_label
        else None,
        "hints": list(question.hints or []),
        "solution": {"code": list(question.solution_code or []), "note": question.solution_note}
        if (question.solution_code or question.solution_note)
        else None,
        "takeaway": question.takeaway,
        "reasoning_only": question.reasoning_only,
        "options": [
            {
                "label": option.label,
                "correct": option.correct,
                "why": option.why,
                "blocks": list(option.blocks or []),
                "misconception": option.misconception.key if option.misconception else None,
            }
            for option in question.options.all()
        ],
    }


def _ordered_questions(concept):
    order = {"base": 0, "neutral": 1, "language": 2}
    return sorted(concept.questions.all(), key=lambda q: (order.get(q.kind, 3), q.language_id or ""))


def dump_all(content_dir: pathlib.Path) -> dict:
    content_dir = pathlib.Path(content_dir)
    (content_dir / "concepts").mkdir(parents=True, exist_ok=True)

    languages = [
        {"id": language.id, "name": language.name, "tier": language.tier}
        for language in models.Language.objects.order_by("name")
    ]
    _write(content_dir / "languages.yaml", languages)

    misconceptions = [
        {"key": item.key, "name": item.name, "repair": item.repair}
        for item in models.Misconception.objects.order_by("key")
    ]
    _write(content_dir / "misconceptions.yaml", misconceptions)

    written = []
    for concept in models.Concept.objects.all():
        path = content_dir / "concepts" / f"{concept.number}-{concept.slug}.yaml"
        _write(path, concept_to_dict(concept))
        written.append(path.name)
    return {"concepts": written, "languages": len(languages), "misconceptions": len(misconceptions)}


def _write(path: pathlib.Path, data) -> None:
    text = yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=100, default_flow_style=False)
    path.write_text(text, encoding="utf-8")


# ---------------------------------------------------------------- load


def load_languages(content_dir: pathlib.Path) -> list:
    path = pathlib.Path(content_dir) / "languages.yaml"
    if not path.exists():
        return []
    return yaml.safe_load(path.read_text(encoding="utf-8")) or []


def load_misconceptions(content_dir: pathlib.Path) -> list:
    path = pathlib.Path(content_dir) / "misconceptions.yaml"
    if not path.exists():
        return []
    return yaml.safe_load(path.read_text(encoding="utf-8")) or []


def load_concepts(content_dir: pathlib.Path) -> list:
    folder = pathlib.Path(content_dir) / "concepts"
    if not folder.exists():
        return []
    concepts = []
    for path in sorted(folder.glob("*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        data["_file"] = path.name
        concepts.append(data)
    return sorted(concepts, key=lambda item: item.get("number", 99))


# ---------------------------------------------------------------- apply


def apply_languages(languages) -> int:
    for language in languages:
        models.Language.objects.update_or_create(
            id=language["id"],
            defaults={"name": language["name"], "tier": language.get("tier", "soon")},
        )
    return len(languages)


def apply_misconceptions(items) -> dict:
    index = {}
    for item in items:
        record, _ = models.Misconception.objects.update_or_create(
            key=item["key"],
            defaults={"name": item.get("name", item["key"]), "repair": item.get("repair", "")},
        )
        index[record.key] = record
    return index


def apply_concept(data, misconceptions: dict) -> dict:
    """Create or replace one concept, its variants and its questions."""
    concept, _ = models.Concept.objects.update_or_create(
        slug=data["slug"],
        defaults={
            "number": data["number"],
            "short": data.get("short", ""),
            "title": data.get("title", ""),
            "kicker": data.get("kicker", ""),
            "minutes": data.get("minutes", 5),
            "goal": data.get("goal", ""),
            "teach": data.get("teach") or [],
            "trap_claim": (data.get("trap") or {}).get("claim", ""),
            "trap_explain": (data.get("trap") or {}).get("explain", ""),
            "task": data.get("task", ""),
            "takeaway": data.get("takeaway", ""),
            "terms": data.get("terms") or [],
            "deep": data.get("deep") or {},
            "lab": data.get("lab") or {},
            "review_after_days": data.get("review_after_days", 3),
        },
    )
    concept.variants.all().delete()

    # A question keeps its row across an import, because a saved answer points
    # at it. Variants hold no learner data, so they can be replaced.
    existing = {
        (question.kind, question.language_id or ""): question
        for question in concept.questions.all()
    }
    kept = set()

    variants = 0
    for variant in data.get("variants") or []:
        language = models.Language.objects.filter(pk=variant["language"]).first()
        if language is None:
            raise ValueError(f"{data['slug']}: unknown language {variant['language']!r}")
        models.Variant.objects.create(
            concept=concept,
            language=language,
            code=variant.get("code") or [],
            check_code=variant.get("check_code") or [],
            note=variant.get("note", ""),
            reference=variant.get("reference", ""),
            checked_on=variant.get("checked_on"),
        )
        variants += 1

    questions = options = 0
    for data_question in data.get("questions") or []:
        language = None
        if data_question.get("language"):
            language = models.Language.objects.filter(pk=data_question["language"]).first()
            if language is None:
                raise ValueError(f"{data['slug']}: unknown question language {data_question['language']!r}")
        unsure = data_question.get("unsure") or {}
        solution = data_question.get("solution") or {}
        kind = data_question.get("kind", "base")
        natural = (kind, language.id if language else "")
        question = existing.get(natural) or models.Question(concept=concept, kind=kind, language=language)
        question.answer_type = data_question.get("answer_type", "multiple_choice")
        question.prompt = data_question.get("prompt", "")
        question.code = data_question.get("code") or []
        question.note = data_question.get("note", "")
        question.unsure_label = unsure.get("label", "")
        question.unsure_blocks = unsure.get("blocks") or []
        question.hints = data_question.get("hints") or []
        question.solution_code = solution.get("code") or []
        question.solution_note = solution.get("note", "")
        question.takeaway = data_question.get("takeaway", "")
        question.reasoning_only = bool(data_question.get("reasoning_only"))
        question.save()
        kept.add(natural)
        # Options carry no learner data: an answer records the position, so a
        # replaced option at the same position still means the same choice.
        question.options.all().delete()
        questions += 1
        for position, option in enumerate(data_question.get("options") or []):
            key = option.get("misconception")
            models.Option.objects.create(
                question=question,
                position=position,
                label=option.get("label", ""),
                correct=bool(option.get("correct")),
                why=option.get("why", ""),
                blocks=option.get("blocks") or [],
                misconception=misconceptions.get(key) if key else None,
            )
            options += 1

    # A question the YAML no longer holds goes, unless a saved answer points at
    # it: losing one question is better than losing the learner's answers, and
    # the attempt keeps its own copy of the feedback it showed.
    for natural, question in existing.items():
        if natural in kept:
            continue
        if question.attempts.exists():
            continue
        question.delete()

    return {"concepts": 1, "variants": variants, "questions": questions, "options": options}


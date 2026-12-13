"""Check the content YAML before it reaches the database.

The rules come from docs/product/content-schema.md §5. Errors block an import;
warnings are honest gaps that the M2 authoring pass still has to close.

    python manage.py lint_content
    python manage.py lint_content --strict   # warnings become errors
"""

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from catalog import content_io

QUESTION_TYPES = {"multiple_choice", "predict_output", "parsons", "find_error", "fill_blank"}
QUESTION_KINDS = {"base", "neutral", "language"}


def non_text(code, where, label="code line"):
    """Errors for code lines that are not text.

    A line that ends in a colon parses as a mapping, so an unquoted
    `def add(a, b):` reaches the page as a dict instead of the source line.
    """
    return [
        f"{where}: {label} {number} is not text (quote it)"
        for number, line in enumerate(code or [], start=1)
        if not isinstance(line, str)
    ]


class Command(BaseCommand):
    help = "Validate content/ against the schema rules. Exits non-zero on an error."

    def add_arguments(self, parser):
        parser.add_argument("--content-dir", help="Folder holding the content.")
        parser.add_argument("--strict", action="store_true", help="Treat warnings as errors.")

    def handle(self, *args, **options):
        content_dir = Path(options.get("content_dir") or settings.CONTENT_DIR)
        strict = options["strict"]
        errors, warnings = [], []

        languages = content_io.load_languages(content_dir)
        language_ids = {item["id"] for item in languages}
        if not language_ids:
            errors.append("languages.yaml is empty or missing")

        catalogue = content_io.load_misconceptions(content_dir)
        keys = set()
        for item in catalogue:
            key = item.get("key")
            if not key:
                errors.append("misconceptions.yaml: an entry has no key")
            elif key in keys:
                errors.append(f"misconceptions.yaml: duplicate key {key!r}")
            else:
                keys.add(key)
            if not item.get("name") or not item.get("repair"):
                errors.append(f"misconceptions.yaml: {key!r} needs a name and a repair")

        concepts = content_io.load_concepts(content_dir)
        if not concepts:
            errors.append("no concept files found")

        seen_slugs, seen_numbers = set(), set()
        counts = {"variants": 0, "questions": 0, "options": 0, "unkeyed": 0, "keyed": 0}

        for concept in concepts:
            name = concept.get("_file", "?")
            slug = concept.get("slug")
            if not slug:
                errors.append(f"{name}: no slug")
                continue
            if slug in seen_slugs:
                errors.append(f"{name}: duplicate slug {slug!r}")
            seen_slugs.add(slug)

            number = concept.get("number")
            if not isinstance(number, int):
                errors.append(f"{name}: number must be an integer")
            elif number in seen_numbers:
                errors.append(f"{name}: duplicate number {number}")
            else:
                seen_numbers.add(number)

            for field in ("title", "goal", "takeaway"):
                if not concept.get(field):
                    errors.append(f"{name}: {field} is empty")
            teach = concept.get("teach") or []
            if len(teach) < 2:
                warnings.append(f"{name}: teach has {len(teach)} paragraph(s); the page expects two")
            for pair in concept.get("terms") or []:
                if not isinstance(pair, list) or len(pair) != 2:
                    errors.append(f"{name}: every term must be a [term, definition] pair")
            deep = concept.get("deep")
            if deep and (not isinstance(deep, dict) or not deep.get("href") or not deep.get("label")):
                errors.append(f"{name}: deep needs a href and a label")
            lab = concept.get("lab")
            if lab:
                if not isinstance(lab, dict) or not lab.get("title") or not lab.get("goal"):
                    errors.append(f"{name}: lab needs a title and a goal")
                adapters = lab.get("adapters") if isinstance(lab, dict) else None
                if not isinstance(adapters, dict) or not adapters:
                    errors.append(f"{name}: lab needs at least one adapter")
                for language, adapter in (adapters or {}).items():
                    where = f"{name}/lab/{language}"
                    if language not in language_ids:
                        errors.append(f"{where}: adapter language is not in languages.yaml")
                    code = (adapter or {}).get("code") or []
                    steps = (adapter or {}).get("steps") or []
                    if not code:
                        errors.append(f"{where}: no code")
                    if not steps:
                        errors.append(f"{where}: no steps")
                    errors += non_text(code, where)
                    for index, step in enumerate(steps, start=1):
                        errors += non_text(step.get("output"), where, f"step {index} output line")
                        line = step.get("line")
                        if not isinstance(line, int) or not 1 <= line <= len(code):
                            errors.append(f"{where}: step {index} has no valid line")
                        if not step.get("note"):
                            errors.append(f"{where}: step {index} has no note")
                        if not isinstance(step.get("variables") or {}, dict):
                            errors.append(f"{where}: step {index} variables must be a mapping")

            variant_languages = set()
            for variant in concept.get("variants") or []:
                language = variant.get("language")
                if language not in language_ids:
                    errors.append(f"{name}: variant language {language!r} is not in languages.yaml")
                if language in variant_languages:
                    errors.append(f"{name}: two variants for {language!r}")
                variant_languages.add(language)
                if not variant.get("code"):
                    errors.append(f"{name}: variant {language!r} has no code")
                errors += non_text(variant.get("code"), f"{name}/variant/{language}")
                errors += non_text(variant.get("check_code"), f"{name}/variant/{language}/check")
                counts["variants"] += 1

            question_keys = set()
            for question in concept.get("questions") or []:
                where = f"{name}/{question.get('kind')}/{question.get('language')}"
                kind = question.get("kind")
                if kind not in QUESTION_KINDS:
                    errors.append(f"{where}: unknown kind {kind!r}")
                if question.get("answer_type") not in QUESTION_TYPES:
                    errors.append(f"{where}: unknown answer_type {question.get('answer_type')!r}")

                language = question.get("language")
                if kind == "language" and language not in language_ids:
                    errors.append(f"{where}: language variant has no valid language")
                if kind != "language" and language:
                    errors.append(f"{where}: a {kind} question must not name a language")
                if (kind, language) in question_keys:
                    errors.append(f"{where}: duplicate question")
                question_keys.add((kind, language))

                if not question.get("prompt"):
                    errors.append(f"{where}: no prompt")
                if not question.get("takeaway"):
                    errors.append(f"{where}: no takeaway")
                errors += non_text(question.get("code"), where)
                errors += non_text((question.get("solution") or {}).get("code"), where, "solution line")

                hints = question.get("hints") or []
                if len(hints) not in (0, 3):
                    errors.append(f"{where}: hints must be three or none, found {len(hints)}")

                if kind == "neutral" and question.get("code"):
                    errors.append(f"{where}: a neutral question must not carry code")
                if question.get("reasoning_only") and question.get("code"):
                    errors.append(f"{where}: reasoning_only is set but code is present")

                choices = question.get("options") or []
                if len(choices) < 2:
                    errors.append(f"{where}: fewer than two options")
                correct = [choice for choice in choices if choice.get("correct")]
                if len(correct) != 1:
                    errors.append(f"{where}: {len(correct)} correct options, expected exactly one")
                for option in choices:
                    counts["options"] += 1
                    if not option.get("label"):
                        errors.append(f"{where}: an option has no label")
                    if option.get("correct"):
                        continue
                    if not option.get("why"):
                        errors.append(f"{where}: wrong option {option.get('label', '')[:40]!r} has no why")
                    key = option.get("misconception")
                    if not key:
                        counts["unkeyed"] += 1
                    elif key not in keys:
                        errors.append(f"{where}: misconception {key!r} is not in misconceptions.yaml")
                    else:
                        counts["keyed"] += 1

                if question.get("unsure") is None:
                    warnings.append(f"{where}: no 'not sure' answer")

                counts["questions"] += 1

        if len(concepts) != 6:
            warnings.append(f"{len(concepts)} concepts; the beginner path has six")
        for expected in range(1, 7):
            if expected not in seen_numbers:
                warnings.append(f"no concept numbered {expected}")

        if counts["unkeyed"]:
            warnings.append(f"{counts['unkeyed']} wrong option(s) have no misconception key")

        for warning in warnings:
            self.stdout.write(self.style.WARNING(f"warning: {warning}"))
        for error in errors:
            self.stdout.write(self.style.ERROR(f"error: {error}"))

        summary = (
            f"content lint: {len(concepts)} concepts, {len(language_ids)} languages, "
            f"{counts['variants']} variants, {counts['questions']} questions, {counts['options']} options "
            f"({counts['keyed']} keyed) — {len(errors)} errors, {len(warnings)} warnings"
        )
        if errors or (strict and warnings):
            raise CommandError(summary)
        self.stdout.write(self.style.SUCCESS(summary))

"""Import the authored prototype content into the database.

The prototype stays the single source of truth for M1, so its curriculum and
language catalog are read through scripts/dump_content.js and projected onto
the models in docs/product/content-schema.md. Run it again after a content
edit: each concept's variants and questions are replaced, not duplicated.

    python manage.py import_content
"""

import json
import subprocess

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from catalog import models


class Command(BaseCommand):
    help = "Project the prototype curriculum and language catalog into the database."

    def add_arguments(self, parser):
        parser.add_argument(
            "--source",
            help="Read JSON from this file instead of running node scripts/dump_content.js.",
        )

    def handle(self, *args, **options):
        payload = self.load(options.get("source"))
        counts = self.import_languages(payload["languages"])
        counts.update(self.import_curriculum(payload["curriculum"]))
        self.stdout.write(
            self.style.SUCCESS(
                "imported {languages} languages, {concepts} concepts, "
                "{variants} variants, {questions} questions, {options} options".format(**counts)
            )
        )

    def load(self, source):
        if source:
            with open(source, encoding="utf-8") as handle:
                return json.load(handle)
        script = settings.REPO / "scripts" / "dump_content.js"
        result = subprocess.run(
            ["node", str(script)],
            cwd=settings.REPO,
            capture_output=True,
            text=True,
            check=False,
        )
        if result.returncode != 0:
            raise CommandError(f"node failed: {result.stderr.strip()}")
        return json.loads(result.stdout)

    def import_languages(self, languages):
        for language in languages:
            models.Language.objects.update_or_create(
                id=language["id"],
                defaults={"name": language["name"], "tier": language.get("tier", "soon")},
            )
        return {
            "languages": len(languages),
            "concepts": 0,
            "variants": 0,
            "questions": 0,
            "options": 0,
        }

    def import_curriculum(self, curriculum):
        concepts = variants = questions = options = 0

        for lesson in curriculum["classes"]:
            check = lesson.get("check") or {}
            trap = lesson.get("trap") or {}
            concept, _ = models.Concept.objects.update_or_create(
                slug=lesson["id"],
                defaults={
                    "number": lesson["n"],
                    "short": lesson["short"],
                    "title": lesson["title"],
                    "kicker": lesson.get("kicker", ""),
                    "minutes": lesson.get("minutes", 5),
                    "goal": lesson.get("goal", ""),
                    "teach": lesson.get("teach", []),
                    "trap_claim": trap.get("claim", ""),
                    "trap_explain": trap.get("explain", ""),
                    "task": lesson.get("tryIt", ""),
                    "takeaway": check.get("takeaway", ""),
                    "terms": lesson.get("terms", []),
                },
            )
            concepts += 1

            # A re-import replaces this concept's rows, so a removed sample or a
            # changed option cannot survive as a ghost.
            concept.variants.all().delete()
            concept.questions.all().delete()

            for language_id, pack in curriculum["samples"].items():
                sample = pack.get(lesson["id"])
                if not sample or not sample.get("code"):
                    continue
                language = models.Language.objects.filter(pk=language_id).first()
                if language is None:
                    continue
                models.Variant.objects.create(
                    concept=concept,
                    language=language,
                    code=sample["code"],
                    note=sample.get("note", ""),
                )
                variants += 1

            # The base check is Python's form; `shared` is the neutral form for
            # every language without an own variant. Both are real questions.
            _, created = self.import_question(concept, check, None, "base")
            questions += 1
            options += created
            if check.get("shared"):
                _, created = self.import_question(concept, check["shared"], None, "neutral")
                questions += 1
                options += created

            for language_id, own in (check.get("checkBy") or {}).items():
                language = models.Language.objects.filter(pk=language_id).first()
                if language is None:
                    continue
                _, created = self.import_question(concept, own, language, "language")
                questions += 1
                options += created

        return {"concepts": concepts, "variants": variants, "questions": questions, "options": options}

    def import_question(self, concept, data, language, kind):
        unsure = data.get("unsure") or {}
        solution = data.get("solution") or {}
        question = models.Question.objects.create(
            concept=concept,
            language=language,
            kind=kind,
            prompt=data.get("q") or data.get("prompt", ""),
            code=data.get("code") or [],
            note=data.get("note", ""),
            unsure_label=unsure.get("label", "") if isinstance(unsure, dict) else "",
            unsure_blocks=unsure.get("blocks", []) if isinstance(unsure, dict) else [],
            hints=data.get("hints") or [],
            solution_code=(solution or {}).get("code") or [],
            solution_note=(solution or {}).get("note", ""),
            takeaway=data.get("takeaway", ""),
            reasoning_only=kind == "neutral",
        )
        count = 0
        for position, option in enumerate(data.get("options") or []):
            models.Option.objects.create(
                question=question,
                position=position,
                label=option.get("label", ""),
                correct=option.get("correct") is True,
                why=option.get("why", ""),
                blocks=option.get("blocks") or [],
            )
            count += 1
        return question, count

"""Project content into the database.

By default it reads the YAML in `content/` — the authoring source from M2 on.

    python manage.py import_content
    python manage.py import_content --from-prototype   # rebuild from prototype/assets

A re-import replaces each concept's variants and questions, so a removed sample
or a changed option cannot survive as a ghost.
"""

import json
import subprocess
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from catalog import content_io


class Command(BaseCommand):
    help = "Load content YAML (or the prototype) into the database."

    def add_arguments(self, parser):
        parser.add_argument("--from-prototype", action="store_true", help="Read prototype/assets instead of content/.")
        parser.add_argument("--content-dir", help="Folder holding concepts/, languages.yaml and misconceptions.yaml.")

    def handle(self, *args, **options):
        content_dir = Path(options.get("content_dir") or settings.CONTENT_DIR)

        if options["from_prototype"]:
            payload = self.dump_prototype()
            content_io.apply_languages(payload["languages"])
            misconceptions = content_io.apply_misconceptions(content_io.load_misconceptions(content_dir))
            concepts = [
                content_io.concept_from_lesson(lesson, payload["curriculum"]["samples"])
                for lesson in payload["curriculum"]["classes"]
            ]
            source = "prototype/assets"
        else:
            if not (content_dir / "concepts").exists():
                raise CommandError(f"no content at {content_dir}. Run export_content first, or pass --from-prototype.")
            content_io.apply_languages(content_io.load_languages(content_dir))
            misconceptions = content_io.apply_misconceptions(content_io.load_misconceptions(content_dir))
            concepts = content_io.load_concepts(content_dir)
            source = str(content_dir)

        totals = {"concepts": 0, "variants": 0, "questions": 0, "options": 0}
        for data in concepts:
            try:
                counts = content_io.apply_concept(data, misconceptions)
            except ValueError as error:
                raise CommandError(str(error)) from error
            for key, value in counts.items():
                totals[key] += value

        self.stdout.write(
            self.style.SUCCESS(
                "imported {concepts} concepts, {variants} variants, {questions} questions, "
                "{options} options from {source}".format(source=source, **totals)
            )
        )

    def dump_prototype(self) -> dict:
        script = settings.REPO / "scripts" / "dump_content.js"
        if not script.exists():
            raise CommandError(f"missing {script}")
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

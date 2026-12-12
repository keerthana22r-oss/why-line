"""Project the content YAML into the database.

YAML is the only authoring source, so this command reads `content/` and nothing
else.

    python manage.py import_content

A re-import replaces each concept's variants and questions, so a removed sample
or a changed option cannot survive as a ghost.
"""

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from catalog import content_io


class Command(BaseCommand):
    help = "Load content YAML into the database."

    def add_arguments(self, parser):
        parser.add_argument("--content-dir", help="Folder holding concepts/, languages.yaml and misconceptions.yaml.")

    def handle(self, *args, **options):
        content_dir = Path(options.get("content_dir") or settings.CONTENT_DIR)
        if not (content_dir / "concepts").exists():
            raise CommandError(f"no content at {content_dir}. Run export_content first to seed it.")

        content_io.apply_languages(content_io.load_languages(content_dir))
        misconceptions = content_io.apply_misconceptions(content_io.load_misconceptions(content_dir))
        concepts = content_io.load_concepts(content_dir)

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
                "{options} options from {source}".format(source=content_dir, **totals)
            )
        )

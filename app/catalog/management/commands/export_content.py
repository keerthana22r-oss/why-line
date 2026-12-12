"""Write the database back out as content YAML.

Run it once to start authoring in git, and after a prototype re-import when you
want to see what changed. Review the diff: this overwrites the files it writes.

    python manage.py export_content
"""

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from catalog import content_io


class Command(BaseCommand):
    help = "Write content/languages.yaml, content/misconceptions.yaml and content/concepts/*.yaml from the database."

    def add_arguments(self, parser):
        parser.add_argument("--content-dir", help="Where to write, instead of settings.CONTENT_DIR.")

    def handle(self, *args, **options):
        content_dir = Path(options.get("content_dir") or settings.CONTENT_DIR)
        result = content_io.dump_all(content_dir)
        self.stdout.write(
            self.style.SUCCESS(
                "wrote {concepts} concept files, {languages} languages, "
                "{misconceptions} misconceptions to {dir}".format(
                    dir=content_dir, **{k: v if k != "concepts" else len(v) for k, v in result.items()}
                )
            )
        )
        for name in result["concepts"]:
            self.stdout.write(f"  content/concepts/{name}")

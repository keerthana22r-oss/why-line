"""Build the static prototype's lesson data from the content YAML.

YAML is the only authoring source. The prototype keeps no lessons of its own:
this command writes `prototype/assets/curriculum.js` from `content/`, so the
page and the database cannot disagree.

    python manage.py build_curriculum
    python manage.py build_curriculum --check   # non-zero if the file is stale
"""

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from catalog import content_io

HEADER = """/* GENERATED FILE — do not edit.
   Lessons, code samples and checks come from content/concepts/*.yaml and
   content/languages.yaml. Rebuild with:
       cd app && .venv/bin/python manage.py build_curriculum
*/

window.WHYLINE_CURRICULUM = """

FOOTER = ""


class Command(BaseCommand):
    help = "Write prototype/assets/curriculum.js from the content YAML."

    def add_arguments(self, parser):
        parser.add_argument("--content-dir", help="Folder holding concepts/, languages.yaml and misconceptions.yaml.")
        parser.add_argument("--out", help="Where to write, instead of prototype/assets/curriculum.js.")
        parser.add_argument("--check", action="store_true", help="Exit non-zero if the file is out of date.")

    def handle(self, *args, **options):
        content_dir = Path(options.get("content_dir") or settings.CONTENT_DIR)
        out = Path(options.get("out") or settings.REPO / "prototype" / "assets" / "curriculum.js")
        concepts = content_io.load_concepts(content_dir)
        if not concepts:
            raise CommandError(f"no concept files in {content_dir / 'concepts'}")

        text = render(concepts)
        current = out.read_text(encoding="utf-8") if out.exists() else None
        if options["check"]:
            if current != text:
                raise CommandError(f"{out} is out of date. Run: manage.py build_curriculum")
            self.stdout.write(self.style.SUCCESS(f"{out} matches the YAML"))
            return
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(text, encoding="utf-8")
        self.stdout.write(self.style.SUCCESS(f"wrote {out} ({len(concepts)} concepts)"))


# ---------------------------------------------------------------- build


def render(concepts) -> str:
    data = {"classes": [lesson_from(data) for data in concepts], "samples": samples_from(concepts)}
    return HEADER + javascript(data) + ";" + FOOTER


def lesson_from(data) -> dict:
    lesson = {
        "id": data["slug"],
        "n": data["number"],
        "short": data.get("short", ""),
        "title": data.get("title", ""),
        "kicker": data.get("kicker", ""),
        "minutes": data.get("minutes", 5),
        "goal": data.get("goal", ""),
        "teach": data.get("teach") or [],
        "trap": {
            "claim": (data.get("trap") or {}).get("claim", ""),
            "explain": (data.get("trap") or {}).get("explain", ""),
        },
        "tryIt": data.get("task", ""),
    }
    for question in data.get("questions") or []:
        kind = question.get("kind")
        if kind == "base":
            lesson["check"] = check_from(question)
        elif kind == "neutral":
            lesson.setdefault("check", {})["shared"] = check_from(question)
        elif kind == "language":
            vals = lesson.setdefault("check", {}).setdefault("checkBy", {})
            vals[question["language"]] = check_from(question)
    # Classes without language questions reuse their class sample as the check
    # snippet: the question and its feedback are the same in every language.
    if "checkBy" not in lesson.get("check", {}):
        # Python is the base check's own code, so it is never repeated here.
        lesson.setdefault("check", {})["codeBy"] = {
            variant["language"]: list(variant.get("check_code") or variant.get("code") or [])
            for variant in data.get("variants") or []
            if variant["language"] != "python"
        }
    if data.get("deep"):
        lesson["deep"] = dict(data["deep"])
    lesson["terms"] = [list(pair) for pair in (data.get("terms") or [])]
    return lesson


def check_from(question) -> dict:
    check = {"q": question.get("prompt", "")}
    if question.get("code"):
        check["code"] = list(question["code"])
    if question.get("note"):
        check["note"] = question["note"]
    check["options"] = [option_from(option) for option in question.get("options") or []]
    if question.get("takeaway"):
        check["takeaway"] = question["takeaway"]
    if question.get("unsure"):
        check["unsure"] = {
            "label": question["unsure"].get("label", ""),
            "blocks": list(question["unsure"].get("blocks") or []),
        }
    if question.get("hints"):
        check["hints"] = list(question["hints"])
    if question.get("solution"):
        solution = {"note": question["solution"].get("note", "")}
        if question["solution"].get("code"):
            solution = {"code": list(question["solution"]["code"]), **solution}
        check["solution"] = solution
    return check


def option_from(option) -> dict:
    entry = {"label": option.get("label", ""), "why": option.get("why", "")}
    if option.get("correct"):
        entry = {"label": entry["label"], "correct": True, "why": entry["why"]}
    if option.get("blocks"):
        entry["blocks"] = list(option["blocks"])
    return entry


def samples_from(concepts) -> dict:
    samples = {}
    for concept in concepts:
        for variant in concept.get("variants") or []:
            pack = samples.setdefault(variant["language"], {})
            pack[concept["slug"]] = {
                "code": list(variant.get("code") or []),
                "note": variant.get("note", ""),
            }
    return samples


# ---------------------------------------------------------------- writer


def javascript(value, indent=0) -> str:
    """Print plain data as readable JavaScript: short string lists stay inline."""
    pad = "  " * indent
    if isinstance(value, dict):
        if not value:
            return "{}"
        lines = ["{"]
        for key, item in value.items():
            name = key if key.isidentifier() else _string(key)
            lines.append(f"{pad}  {name}: {javascript(item, indent + 1)},")
        lines.append(pad + "}")
        return "\n".join(lines)
    if isinstance(value, list):
        if not value:
            return "[]"
        if all(isinstance(item, (str, int, float, bool)) or item is None for item in value):
            inline = "[" + ", ".join(javascript(item, 0) for item in value) + "]"
            if len(inline) <= 100:
                return inline
        lines = ["["]
        for item in value:
            lines.append(f"{pad}  {javascript(item, indent + 1)},")
        lines.append(pad + "]")
        return "\n".join(lines)
    if isinstance(value, bool):
        return "true" if value else "false"
    if value is None:
        return "null"
    if isinstance(value, (int, float)):
        return str(value)
    return _string(value)


def _string(value: str) -> str:
    import json

    return json.dumps(value, ensure_ascii=False)

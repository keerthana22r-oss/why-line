"""Server-rendered pages. M1 proves one class page reads from the database."""

from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render

from . import models

DEFAULT_LANGUAGE = "python"


def _language(request):
    wanted = request.GET.get("lang") or DEFAULT_LANGUAGE
    language = models.Language.objects.filter(pk=wanted).first()
    if language is None:
        language = models.Language.objects.filter(pk=DEFAULT_LANGUAGE).first()
    if language is None:
        raise Http404("No languages imported yet. Run: python manage.py import_content")
    return language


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

    variant = concept.variants.select_related("language").filter(language=language).first()
    fallback = None
    if variant is None:
        fallback = concept.variants.select_related("language").filter(language_id=DEFAULT_LANGUAGE).first()

    question = (
        concept.questions.filter(language=language).prefetch_related("options").first()
        or concept.questions.filter(language__isnull=True).prefetch_related("options").first()
    )
    options = list(question.options.all()) if question else []

    sampled = (
        models.Language.objects.filter(variants__concept=concept).order_by("name").distinct()
    )

    return render(
        request,
        "catalog/class.html",
        {
            "concept": concept,
            "language": language,
            "variant": variant,
            "fallback": fallback,
            "question": question,
            "options": options,
            "sampled": sampled,
            "language_count": models.Language.objects.count(),
            "next_concept": concept.next_concept,
            "previous_concept": concept.previous_concept,
        },
    )


def start(request):
    return redirect("catalog:class", number=1)

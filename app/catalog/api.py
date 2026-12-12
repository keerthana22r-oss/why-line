"""Read API from content-schema.md §7, plus the write-only attempt route.

Feedback comes from the authored option, never generated at request time.
"""

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response

from . import models, serializers


class ConceptList(generics.ListAPIView):
    serializer_class = serializers.ConceptSummarySerializer

    def get_queryset(self):
        return models.Concept.objects.all()

    def get_serializer_context(self):
        context = super().get_serializer_context()
        language = self.request.query_params.get("lang")
        context["language"] = models.Language.objects.filter(pk=language).first() if language else None
        return context


class ConceptDetail(generics.RetrieveAPIView):
    serializer_class = serializers.ConceptSerializer
    lookup_field = "slug"
    queryset = models.Concept.objects.prefetch_related("variants__language", "questions__language", "questions__options")


class Course(generics.GenericAPIView):
    """The six classes for one language, with an honest `sampled` flag."""

    def get(self, request, language):
        lang = get_object_or_404(models.Language, pk=language)
        concepts = models.Concept.objects.all()
        data = serializers.ConceptSummarySerializer(
            concepts, many=True, context={"language": lang, "request": request}
        ).data
        return Response({"language": lang.id, "name": lang.name, "tier": lang.tier, "classes": data})


class AttemptCreate(generics.CreateAPIView):
    serializer_class = serializers.AttemptSerializer
    queryset = models.Attempt.objects.all()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attempt = serializer.save()
        return Response(
            serializers.AttemptResultSerializer(attempt).data,
            status=status.HTTP_201_CREATED,
        )

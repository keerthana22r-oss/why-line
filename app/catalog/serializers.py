from rest_framework import serializers

from . import models
from .answer_log import log_answer


class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Option
        fields = ("position", "label", "correct", "why", "blocks", "misconception")


class VariantSerializer(serializers.ModelSerializer):
    language = serializers.CharField(source="language_id")

    class Meta:
        model = models.Variant
        fields = ("language", "code", "check_code", "note", "reference", "checked_on")


class QuestionSerializer(serializers.ModelSerializer):
    language = serializers.CharField(source="language_id", allow_null=True)
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = models.Question
        fields = ("id", "language", "kind", "answer_type", "prompt", "code", "unsure_label", "hints", "takeaway", "reasoning_only", "options")


class ConceptSerializer(serializers.ModelSerializer):
    variants = VariantSerializer(many=True, read_only=True)
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = models.Concept
        fields = ("slug", "number", "short", "title", "kicker", "minutes", "goal", "teach", "trap_claim", "trap_explain", "task", "takeaway", "terms", "deep", "lab", "review_after_days", "variants", "questions")


class ConceptSummarySerializer(serializers.ModelSerializer):
    sampled = serializers.SerializerMethodField()

    class Meta:
        model = models.Concept
        fields = ("slug", "number", "short", "title", "minutes", "sampled")

    def get_sampled(self, concept):
        language = self.context.get("language")
        return bool(language) and concept.variants.filter(language=language).exists()


class AttemptSerializer(serializers.Serializer):
    question = serializers.PrimaryKeyRelatedField(queryset=models.Question.objects.all())
    learner_key = serializers.CharField(max_length=64)
    choice = serializers.CharField(max_length=16)
    language = serializers.SlugRelatedField(slug_field="id", queryset=models.Language.objects.all(), required=False, allow_null=True)
    unsure = serializers.BooleanField(default=False)
    hints_used = serializers.IntegerField(min_value=0, default=0)

    def validate(self, data):
        question = data["question"]
        if data["choice"] == "unsure":
            if not question.unsure_label:
                raise serializers.ValidationError("This question has no 'not sure' answer.")
            return data
        picks = [option for option in question.options.all() if str(option.position) == data["choice"]]
        if not picks:
            raise serializers.ValidationError("No such option on this question.")
        return data

    def create(self, validated):
        question = validated["question"]
        choice = validated["choice"]
        option = None
        if choice != "unsure":
            option = next(o for o in question.options.all() if str(o.position) == choice)
        attempt = models.Attempt.objects.create(
            question=question,
            learner_key=validated["learner_key"],
            language=validated.get("language"),
            choice=choice,
            correct=bool(option and option.correct),
            unsure=choice == "unsure",
            hints_used=validated["hints_used"],
            explanation={
                "why": option.why if option else "",
                "blocks": option.blocks if option else [],
                "takeaway": question.takeaway,
            },
        )
        # This path saves no mastery state, so the line says none.
        log_answer(attempt, source="api")
        return attempt


class AttemptResultSerializer(serializers.ModelSerializer):
    option = serializers.SerializerMethodField()

    class Meta:
        model = models.Attempt
        fields = ("id", "choice", "correct", "unsure", "hints_used", "created_at", "option", "explanation")

    def get_option(self, attempt):
        if attempt.unsure:
            return None
        option = attempt.question.options.filter(position=int(attempt.choice)).first()
        return OptionSerializer(option).data if option else None

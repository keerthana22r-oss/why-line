"""The content schema from docs/product/content-schema.md, as Django models.

One concept, many language variants. Teaching prose lives on the concept and
never mentions a language; code and language-specific answers live on the
variant and the question. Nothing here stores a score.
"""

from django.db import models


class Language(models.Model):
    """A language the catalog offers. Tier is derived from the samples."""

    TIERS = [("run", "Interactive"), ("sample", "Reading mode"), ("soon", "First program only")]

    id = models.CharField(primary_key=True, max_length=32)
    name = models.CharField(max_length=60)
    tier = models.CharField(max_length=8, choices=TIERS, default="soon")

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Concept(models.Model):
    """One class of the beginner path. Language-neutral."""

    slug = models.SlugField(unique=True)
    number = models.PositiveSmallIntegerField(unique=True)
    short = models.CharField(max_length=60)
    title = models.CharField(max_length=120)
    kicker = models.CharField(max_length=80, blank=True)
    minutes = models.PositiveSmallIntegerField(default=5)
    goal = models.TextField()
    teach = models.JSONField(default=list)
    trap_claim = models.CharField(max_length=200, blank=True)
    trap_explain = models.TextField(blank=True)
    task = models.TextField(blank=True)
    takeaway = models.TextField(blank=True)
    terms = models.JSONField(default=list, help_text="List of [term, definition] pairs.")
    deep = models.JSONField(default=dict, blank=True, help_text="Optional {'href', 'label'} link to a longer primer.")
    lab = models.JSONField(default=dict, blank=True, help_text="Optional step-through lab: adapters, code and steps.")
    prerequisites = models.ManyToManyField("self", blank=True, symmetrical=False)
    review_after_days = models.PositiveSmallIntegerField(default=3)

    class Meta:
        ordering = ["number"]

    def __str__(self) -> str:
        return f"{self.number}. {self.title}"

    @property
    def next_concept(self):
        return Concept.objects.filter(number=self.number + 1).first()

    @property
    def previous_concept(self):
        return Concept.objects.filter(number=self.number - 1).first()


class Variant(models.Model):
    """The one part of a concept that changes with the language."""

    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="variants")
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name="variants")
    code = models.JSONField(default=list, help_text="Lines of code.")
    check_code = models.JSONField(default=list, blank=True, help_text="Check snippet, when it differs from the class sample.")
    note = models.TextField(blank=True)
    reference = models.CharField(max_length=40, blank=True, help_text="Interpreter or compiler the sample was checked against.")
    checked_on = models.DateField(null=True, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["concept", "language"], name="one_variant_per_concept_language")]

    def __str__(self) -> str:
        return f"{self.concept.slug} / {self.language_id}"

    @property
    def code_text(self) -> str:
        return "\n".join(self.code or [])


class Misconception(models.Model):
    key = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    repair = models.TextField()

    def __str__(self) -> str:
        return self.name


class Question(models.Model):
    """A reasoning check. A null language is the shared form.

    The shared form is either the base check (its snippet may be Python) or a
    neutral variant that names no language at all. `kind` records which.
    """

    KINDS = [("base", "Base check"), ("neutral", "Neutral, no language"), ("language", "Language variant")]
    ANSWER_TYPES = [
        ("multiple_choice", "Multiple choice"),
        ("predict_output", "Predict output"),
        ("parsons", "Parsons"),
        ("find_error", "Find the error"),
        ("fill_blank", "Fill in the blank"),
    ]

    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="questions")
    language = models.ForeignKey(Language, null=True, blank=True, on_delete=models.CASCADE, related_name="questions")
    kind = models.CharField(max_length=10, choices=KINDS, default="base")
    answer_type = models.CharField(max_length=20, choices=ANSWER_TYPES, default="multiple_choice")
    prompt = models.TextField()
    code = models.JSONField(default=list, blank=True)
    note = models.TextField(blank=True, help_text="Caption shown with a shared or neutral question.")
    unsure_label = models.CharField(max_length=80, blank=True)
    unsure_blocks = models.JSONField(default=list, blank=True)
    hints = models.JSONField(default=list, blank=True)
    solution_code = models.JSONField(default=list, blank=True)
    solution_note = models.TextField(blank=True)
    takeaway = models.TextField(blank=True)
    reasoning_only = models.BooleanField(default=False, help_text="Choices talk about positions, not error names, because no sample exists.")

    class Meta:
        ordering = ["concept__number", "kind"]

    def __str__(self) -> str:
        return f"{self.concept.slug} / {self.language_id or self.kind}"

    @property
    def code_text(self) -> str:
        return "\n".join(self.code or [])


class Option(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="options")
    position = models.PositiveSmallIntegerField()
    label = models.TextField()
    correct = models.BooleanField(default=False)
    why = models.TextField(blank=True)
    blocks = models.JSONField(default=list, blank=True)
    misconception = models.ForeignKey(Misconception, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ["position"]
        constraints = [models.UniqueConstraint(fields=["question", "position"], name="one_option_per_position")]

    def __str__(self) -> str:
        return self.label[:60]


class Attempt(models.Model):
    """One saved answer. No score is stored or shown."""

    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="attempts")
    learner_key = models.CharField(max_length=64, help_text="Device or account key; accounts arrive after M1.")
    language = models.ForeignKey(Language, null=True, blank=True, on_delete=models.SET_NULL)
    choice = models.CharField(max_length=16)
    correct = models.BooleanField(default=False)
    unsure = models.BooleanField(default=False)
    hints_used = models.PositiveSmallIntegerField(default=0)
    explanation = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.learner_key} / {self.question_id} / {self.choice}"


class ConceptState(models.Model):
    STATES = [("unknown", "Not covered yet"), ("shaky", "Worth checking"), ("solid", "Solid")]

    learner_key = models.CharField(max_length=64)
    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="states")
    state = models.CharField(max_length=8, choices=STATES, default="unknown")
    confidence = models.CharField(max_length=6, choices=[("low", "Low"), ("high", "High")], blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["learner_key", "concept"], name="one_state_per_learner_concept")]

    def __str__(self) -> str:
        return f"{self.learner_key} / {self.concept.slug} / {self.state}"

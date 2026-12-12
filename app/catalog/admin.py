from django.contrib import admin

from . import models


class OptionInline(admin.TabularInline):
    model = models.Option
    extra = 0


class VariantInline(admin.TabularInline):
    model = models.Variant
    extra = 0


@admin.register(models.Concept)
class ConceptAdmin(admin.ModelAdmin):
    list_display = ("number", "title", "short", "minutes")
    inlines = [VariantInline]


@admin.register(models.Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("concept", "kind", "language", "answer_type", "reasoning_only")
    list_filter = ("kind", "answer_type", "reasoning_only")
    inlines = [OptionInline]


@admin.register(models.Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ("name", "id", "tier")
    list_filter = ("tier",)


admin.site.register(models.Misconception)
admin.site.register(models.Attempt)
admin.site.register(models.ConceptState)
admin.site.site_header = "Whyline content"

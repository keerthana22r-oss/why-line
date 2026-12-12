from django.urls import path

from . import api

app_name = "api"

urlpatterns = [
    path("concepts/", api.ConceptList.as_view(), name="concepts"),
    path("concepts/<slug:slug>/", api.ConceptDetail.as_view(), name="concept"),
    path("courses/<str:language>/", api.Course.as_view(), name="course"),
    path("attempts/", api.AttemptCreate.as_view(), name="attempts"),
]

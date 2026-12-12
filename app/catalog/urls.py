from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("", views.index, name="index"),
    path("class/<int:number>/", views.class_page, name="class"),
    path("class/<int:number>/lab/", views.lab_page, name="lab"),
    path("progress/", views.progress, name="progress"),
    path("start/", views.start, name="start"),
]

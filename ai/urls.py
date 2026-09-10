from django.urls import path
from .views import generate_roadmap_view


urlpatterns = [
    path("generate-roadmap/", generate_roadmap_view, name="generate-roadmap"),
]
from django.urls import path
from .views import (
    RoadmapListView,
    RoadmapDetailView,
    ModuleCreateView,
    ModuleDetailView,
    TopicCreateView,
    TopicDetailView,
)

urlpatterns = [
    # Roadmaps
    path("roadmaps", RoadmapListView.as_view(), name="roadmap-list"),
    path("roadmaps/<int:id>", RoadmapDetailView.as_view(), name="roadmap-detail-id"),
    path("roadmaps/<slug:slug>", RoadmapDetailView.as_view(), name="roadmap-detail-slug"),
    
    # Modules
    path("roadmaps/<int:roadmap_id>/modules", ModuleCreateView.as_view(), name="module-create"),
    path("modules/<int:id>", ModuleDetailView.as_view(), name="module-detail"),
    
    # Topics
    path("modules/<int:module_id>/topics", TopicCreateView.as_view(), name="topic-create"),
    path("topics/<int:id>", TopicDetailView.as_view(), name="topic-detail"),
]

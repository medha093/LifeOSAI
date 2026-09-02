from django.urls import path
from .views import (
    RoadmapProgressView,
    TopicCompleteView,
    TopicUncompleteView,
    UserDashboardProgressView,
)

urlpatterns = [
    path("roadmaps/<int:roadmap_id>/progress", RoadmapProgressView.as_view(), name="roadmap-progress"),
    path("topics/<int:topic_id>/complete", TopicCompleteView.as_view(), name="topic-complete"),
    path("topics/<int:topic_id>/uncomplete", TopicUncompleteView.as_view(), name="topic-uncomplete"),
    path("users/me/progress", UserDashboardProgressView.as_view(), name="user-me-progress"),
]

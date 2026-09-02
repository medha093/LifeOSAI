from rest_framework import status, views, permissions
from django.shortcuts import get_object_or_404
from lifeos.response import api_response
from roadmaps.models import Roadmap, Topic
from .services import (
    calculate_roadmap_stats,
    calculate_module_stats,
    get_user_progress_map_for_roadmap,
    mark_topic_complete,
    mark_topic_uncomplete,
    get_user_dashboard_metrics,
)


class RoadmapProgressView(views.APIView):
    """
    GET /api/roadmaps/{roadmap_id}/progress
    Returns user progress stats for a specific roadmap.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, roadmap_id):
        roadmap = get_object_or_404(Roadmap, id=roadmap_id)
        stats = calculate_roadmap_stats(request.user, roadmap)
        progress_map = get_user_progress_map_for_roadmap(request.user, roadmap)
        
        module_stats = []
        for module in roadmap.modules.all():
            module_stats.append(calculate_module_stats(request.user, module))
            
        data = {
            "roadmap_id": roadmap.id,
            "roadmap_title": roadmap.title,
            "roadmap_stats": stats,
            "module_stats": module_stats,
            "topics_progress": progress_map,
        }
        return api_response(
            success=True,
            message="Roadmap progress retrieved.",
            data=data
        )


class TopicCompleteView(views.APIView):
    """
    POST /api/topics/{topic_id}/complete
    Idempotently marks a topic as completed by current user.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        progress, module_stats, roadmap_stats = mark_topic_complete(request.user, topic)
        
        return api_response(
            success=True,
            message="Topic marked as completed.",
            data={
                "topic_id": topic.id,
                "completed": True,
                "completed_at": progress.completed_at,
                "module_stats": module_stats,
                "roadmap_stats": roadmap_stats,
            }
        )


class TopicUncompleteView(views.APIView):
    """
    POST /api/topics/{topic_id}/uncomplete
    Idempotently marks a topic as incomplete by current user.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        progress, module_stats, roadmap_stats = mark_topic_uncomplete(request.user, topic)
        
        return api_response(
            success=True,
            message="Topic marked as incomplete.",
            data={
                "topic_id": topic.id,
                "completed": False,
                "completed_at": None,
                "module_stats": module_stats,
                "roadmap_stats": roadmap_stats,
            }
        )


class UserDashboardProgressView(views.APIView):
    """
    GET /api/users/me/progress
    Returns user dashboard metrics: overall progress, active roadmaps, completed topics, recently completed topics.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        metrics = get_user_dashboard_metrics(request.user)
        return api_response(
            success=True,
            message="User progress statistics retrieved.",
            data=metrics
        )

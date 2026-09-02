from django.utils import timezone
from django.db.models import Count, Q
from roadmaps.models import Roadmap, Module, Topic
from .models import UserRoadmap, TopicProgress


def get_user_progress_map_for_roadmap(user, roadmap):
    """
    Returns a dictionary of {topic_id: {'completed': bool, 'completed_at': datetime}}
    for all topics in the specified roadmap for the given user.
    """
    if not user or not user.is_authenticated:
        return {}
        
    records = TopicProgress.objects.filter(
        user=user,
        topic__module__roadmap=roadmap
    ).values("topic_id", "completed", "completed_at")
    
    return {
        r["topic_id"]: {
            "completed": r["completed"],
            "completed_at": r["completed_at"]
        }
        for r in records
    }


def calculate_roadmap_stats(user, roadmap):
    """
    Computes exact completion counts and percentages for a single roadmap.
    """
    total_topics = Topic.objects.filter(module__roadmap=roadmap).count()
    if not user or not user.is_authenticated or total_topics == 0:
        return {
            "roadmap_id": roadmap.id,
            "total_topics": total_topics,
            "completed_topics": 0,
            "progress_percentage": 0.0,
            "is_completed": False
        }
        
    completed_topics = TopicProgress.objects.filter(
        user=user,
        topic__module__roadmap=roadmap,
        completed=True
    ).count()
    
    percentage = round((completed_topics / total_topics) * 100, 1) if total_topics > 0 else 0.0
    
    return {
        "roadmap_id": roadmap.id,
        "total_topics": total_topics,
        "completed_topics": completed_topics,
        "progress_percentage": percentage,
        "is_completed": completed_topics == total_topics and total_topics > 0
    }


def calculate_module_stats(user, module):
    """
    Computes exact completion counts and percentages for a single module.
    """
    total_topics = module.topics.count()
    if not user or not user.is_authenticated or total_topics == 0:
        return {
            "module_id": module.id,
            "total_topics": total_topics,
            "completed_topics": 0,
            "progress_percentage": 0.0
        }
        
    completed_topics = TopicProgress.objects.filter(
        user=user,
        topic__module=module,
        completed=True
    ).count()
    
    percentage = round((completed_topics / total_topics) * 100, 1) if total_topics > 0 else 0.0
    
    return {
        "module_id": module.id,
        "total_topics": total_topics,
        "completed_topics": completed_topics,
        "progress_percentage": percentage
    }


def mark_topic_complete(user, topic):
    """
    Idempotently marks a topic as completed by user.
    Updates UserRoadmap.last_accessed_at.
    Returns the TopicProgress object and fresh stats.
    """
    now = timezone.now()
    progress, created = TopicProgress.objects.update_or_create(
        user=user,
        topic=topic,
        defaults={
            "completed": True,
            "completed_at": now
        }
    )
    
    # Automatically ensure user is enrolled in roadmap and update last_accessed_at
    roadmap = topic.module.roadmap
    UserRoadmap.objects.update_or_create(
        user=user,
        roadmap=roadmap,
        defaults={"last_accessed_at": now}
    )
    
    module_stats = calculate_module_stats(user, topic.module)
    roadmap_stats = calculate_roadmap_stats(user, roadmap)
    
    return progress, module_stats, roadmap_stats


def mark_topic_uncomplete(user, topic):
    """
    Idempotently marks a topic as incomplete.
    Returns the TopicProgress object and fresh stats.
    """
    progress, created = TopicProgress.objects.update_or_create(
        user=user,
        topic=topic,
        defaults={
            "completed": False,
            "completed_at": None
        }
    )
    
    module_stats = calculate_module_stats(user, topic.module)
    roadmap_stats = calculate_roadmap_stats(user, topic.module.roadmap)
    
    return progress, module_stats, roadmap_stats


def get_user_dashboard_metrics(user):
    """
    Returns comprehensive learning progress for dashboard:
    - Overall platform progress
    - Active roadmaps with completion stats
    - Total completed topics
    - Recently completed topics
    """
    total_platform_topics = Topic.objects.count()
    completed_topics_count = TopicProgress.objects.filter(user=user, completed=True).count()
    overall_progress = (
        round((completed_topics_count / total_platform_topics) * 100, 1)
        if total_platform_topics > 0
        else 0.0
    )
    
    # Active user roadmaps
    enrolled_roadmaps = UserRoadmap.objects.filter(user=user).select_related("roadmap").order_by("-last_accessed_at")
    active_roadmaps_data = []
    
    for enrollment in enrolled_roadmaps:
        rm = enrollment.roadmap
        stats = calculate_roadmap_stats(user, rm)
        active_roadmaps_data.append({
            "id": rm.id,
            "title": rm.title,
            "slug": rm.slug,
            "category": rm.category,
            "difficulty": rm.difficulty,
            "thumbnail": rm.thumbnail,
            "started_at": enrollment.started_at,
            "last_accessed_at": enrollment.last_accessed_at,
            "total_topics": stats["total_topics"],
            "completed_topics": stats["completed_topics"],
            "progress_percentage": stats["progress_percentage"],
            "is_completed": stats["is_completed"],
        })
        
    # Recently completed topics
    recent_completions = (
        TopicProgress.objects.filter(user=user, completed=True)
        .select_related("topic", "topic__module", "topic__module__roadmap")
        .order_by("-completed_at")[:10]
    )
    
    recent_topics_data = [
        {
            "id": item.topic.id,
            "title": item.topic.title,
            "slug": item.topic.slug,
            "module_title": item.topic.module.title,
            "roadmap_title": item.topic.module.roadmap.title,
            "roadmap_slug": item.topic.module.roadmap.slug,
            "completed_at": item.completed_at,
        }
        for item in recent_completions
    ]
    
    return {
        "overall_progress_percentage": overall_progress,
        "total_platform_topics": total_platform_topics,
        "completed_topics_count": completed_topics_count,
        "active_roadmaps_count": enrolled_roadmaps.count(),
        "active_roadmaps": active_roadmaps_data,
        "recent_completions": recent_topics_data,
    }

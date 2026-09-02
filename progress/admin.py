from django.contrib import admin
from .models import UserRoadmap, TopicProgress


@admin.register(UserRoadmap)
class UserRoadmapAdmin(admin.ModelAdmin):
    list_display = ['user', 'roadmap', 'started_at', 'last_accessed_at']
    list_filter = ['roadmap']
    search_fields = ['user__email', 'roadmap__title']
    raw_id_fields = ['user', 'roadmap']


@admin.register(TopicProgress)
class TopicProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'topic', 'completed', 'completed_at', 'updated_at']
    list_filter = ['completed']
    search_fields = ['user__email', 'topic__title']
    raw_id_fields = ['user', 'topic']

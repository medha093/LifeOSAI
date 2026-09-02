from django.db import models
from django.conf import settings
from roadmaps.models import Roadmap, Topic


class UserRoadmap(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="user_roadmaps")
    roadmap = models.ForeignKey(Roadmap, on_delete=models.CASCADE, related_name="user_enrollments")
    started_at = models.DateTimeField(auto_now_add=True)
    last_accessed_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_roadmaps"
        constraints = [
            models.UniqueConstraint(fields=["user", "roadmap"], name="unique_user_roadmap")
        ]
        ordering = ["-last_accessed_at"]

    def __str__(self):
        return f"{self.user.email} - {self.roadmap.title}"


class TopicProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="topic_progresses")
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="progress_records")
    completed = models.BooleanField(default=False, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "topic_progress"
        constraints = [
            models.UniqueConstraint(fields=["user", "topic"], name="unique_user_topic_progress")
        ]
        ordering = ["-updated_at"]

    def __str__(self):
        status = "Completed" if self.completed else "Incomplete"
        return f"{self.user.email} - {self.topic.title} [{status}]"

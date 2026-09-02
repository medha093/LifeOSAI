from rest_framework import serializers
from .models import Roadmap, Module, Topic
from .validators import validate_youtube_url, extract_youtube_embed_url


class TopicSerializer(serializers.ModelSerializer):
    completed = serializers.SerializerMethodField()
    completed_at = serializers.SerializerMethodField()
    embed_url = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = [
            "id",
            "module",
            "title",
            "slug",
            "description",
            "youtube_url",
            "embed_url",
            "order",
            "completed",
            "completed_at",
            "created_at",
            "updated_at",
        ]

    def get_completed(self, obj):
        user_progress_map = self.context.get("user_progress_map")
        if user_progress_map is not None:
            return user_progress_map.get(obj.id, {}).get("completed", False)
        return False

    def get_completed_at(self, obj):
        user_progress_map = self.context.get("user_progress_map")
        if user_progress_map is not None:
            return user_progress_map.get(obj.id, {}).get("completed_at", None)
        return None

    def get_embed_url(self, obj):
        return extract_youtube_embed_url(obj.youtube_url)


class ModuleSerializer(serializers.ModelSerializer):
    topics = serializers.SerializerMethodField()
    total_topics = serializers.SerializerMethodField()
    completed_topics = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Module
        fields = [
            "id",
            "roadmap",
            "title",
            "description",
            "order",
            "created_at",
            "topics",
            "total_topics",
            "completed_topics",
            "progress_percentage",
        ]

    def get_topics(self, obj):
        topics = obj.topics.all().order_by("order", "id")
        return TopicSerializer(topics, many=True, context=self.context).data

    def get_total_topics(self, obj):
        return obj.topics.count()

    def get_completed_topics(self, obj):
        user_progress_map = self.context.get("user_progress_map")
        if not user_progress_map:
            return 0
        topic_ids = list(obj.topics.values_list("id", flat=True))
        return sum(1 for tid in topic_ids if user_progress_map.get(tid, {}).get("completed", False))

    def get_progress_percentage(self, obj):
        total = self.get_total_topics(obj)
        if total == 0:
            return 0.0
        completed = self.get_completed_topics(obj)
        return round((completed / total) * 100, 1)


class RoadmapDetailSerializer(serializers.ModelSerializer):
    modules = serializers.SerializerMethodField()
    total_modules = serializers.SerializerMethodField()
    total_topics = serializers.SerializerMethodField()
    completed_topics = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    next_incomplete_topic = serializers.SerializerMethodField()
    user_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Roadmap
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "category",
            "difficulty",
            "thumbnail",
            "published",
            "created_at",
            "updated_at",
            "modules",
            "total_modules",
            "total_topics",
            "completed_topics",
            "progress_percentage",
            "next_incomplete_topic",
            "user_enrolled",
        ]

    def get_modules(self, obj):
        modules = obj.modules.all().order_by("order", "id")
        return ModuleSerializer(modules, many=True, context=self.context).data

    def get_total_modules(self, obj):
        return obj.modules.count()

    def get_total_topics(self, obj):
        return Topic.objects.filter(module__roadmap=obj).count()

    def get_completed_topics(self, obj):
        user_progress_map = self.context.get("user_progress_map")
        if not user_progress_map:
            return 0
        all_topic_ids = list(Topic.objects.filter(module__roadmap=obj).values_list("id", flat=True))
        return sum(1 for tid in all_topic_ids if user_progress_map.get(tid, {}).get("completed", False))

    def get_progress_percentage(self, obj):
        total = self.get_total_topics(obj)
        if total == 0:
            return 0.0
        completed = self.get_completed_topics(obj)
        return round((completed / total) * 100, 1)

    def get_next_incomplete_topic(self, obj):
        user_progress_map = self.context.get("user_progress_map")
        topics = Topic.objects.filter(module__roadmap=obj).order_by("module__order", "order", "id")
        for topic in topics:
            if not user_progress_map or not user_progress_map.get(topic.id, {}).get("completed", False):
                return {
                    "id": topic.id,
                    "title": topic.title,
                    "slug": topic.slug,
                    "module_id": topic.module_id,
                    "module_title": topic.module.title,
                    "youtube_url": topic.youtube_url,
                }
        return None

    def get_user_enrolled(self, obj):
        return bool(self.context.get("is_enrolled", False))


class RoadmapListSerializer(serializers.ModelSerializer):
    total_modules = serializers.SerializerMethodField()
    total_topics = serializers.SerializerMethodField()
    completed_topics = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    user_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Roadmap
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "category",
            "difficulty",
            "thumbnail",
            "published",
            "created_at",
            "updated_at",
            "total_modules",
            "total_topics",
            "completed_topics",
            "progress_percentage",
            "user_enrolled",
        ]

    def get_total_modules(self, obj):
        return obj.modules.count()

    def get_total_topics(self, obj):
        return Topic.objects.filter(module__roadmap=obj).count()

    def get_completed_topics(self, obj):
        enrollments = self.context.get("user_roadmap_stats", {})
        return enrollments.get(obj.id, {}).get("completed_topics", 0)

    def get_progress_percentage(self, obj):
        enrollments = self.context.get("user_roadmap_stats", {})
        return enrollments.get(obj.id, {}).get("progress_percentage", 0.0)

    def get_user_enrolled(self, obj):
        enrollments = self.context.get("user_roadmap_stats", {})
        return obj.id in enrollments


# ==========================================
# Write Serializers (Admin CRUD & Validation)
# ==========================================

class RoadmapWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roadmap
        fields = ["id", "title", "slug", "description", "category", "difficulty", "thumbnail", "published"]
        extra_kwargs = {
            "title": {"required": True},
            "slug": {"required": False},
            "category": {"required": False, "default": "General"},
            "difficulty": {"required": False, "default": "Beginner"},
            "published": {"required": False, "default": True},
        }

    def validate_slug(self, value):
        if not value:
            return value
        val = value.strip().lower()
        instance = self.instance
        qs = Roadmap.objects.filter(slug__iexact=val)
        if instance:
            qs = qs.exclude(pk=instance.pk)
        if qs.exists():
            raise serializers.ValidationError(f"A roadmap with the slug '{val}' already exists.")
        return val


class ModuleWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Module
        fields = ["id", "roadmap", "title", "description", "order"]
        extra_kwargs = {
            "title": {"required": True},
            "order": {"required": False, "default": 0},
            "roadmap": {"required": False},
        }


class TopicWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ["id", "module", "title", "slug", "description", "youtube_url", "order"]
        extra_kwargs = {
            "title": {"required": True},
            "slug": {"required": False},
            "order": {"required": False, "default": 0},
            "module": {"required": False},
        }

    def validate_youtube_url(self, value):
        return validate_youtube_url(value)

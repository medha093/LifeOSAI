from rest_framework import status, views, permissions
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.utils import timezone
from lifeos.response import api_response
from lifeos.permissions import IsAdminUserRole
from progress.services import get_user_progress_map_for_roadmap, calculate_roadmap_stats
from progress.models import UserRoadmap
from .models import Roadmap, Module, Topic
from .serializers import (
    RoadmapListSerializer,
    RoadmapDetailSerializer,
    RoadmapWriteSerializer,
    ModuleSerializer,
    ModuleWriteSerializer,
    TopicSerializer,
    TopicWriteSerializer,
)


class RoadmapListView(views.APIView):
    """
    GET: List roadmaps with search, filter, and user progress.
    POST: (Admin only) Create a new roadmap with slug duplicate checks.
    """
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminUserRole()]
        return [permissions.AllowAny()]

    def get(self, request):
        search_query = request.query_params.get("search", "").strip()
        category = request.query_params.get("category", "").strip()
        difficulty = request.query_params.get("difficulty", "").strip()
        include_unpublished = request.query_params.get("all", "false").lower() == "true"

        is_admin = (
            request.user.is_authenticated and
            (getattr(request.user, "role", "") == "admin" or request.user.is_staff or request.user.is_superuser)
        )

        qs = Roadmap.objects.all()
        if not (is_admin and include_unpublished):
            qs = qs.filter(published=True)

        if search_query:
            qs = qs.filter(
                Q(title__icontains=search_query) |
                Q(description__icontains=search_query) |
                Q(category__icontains=search_query)
            )

        if category and category.lower() != "all":
            qs = qs.filter(category__iexact=category)

        if difficulty and difficulty.lower() != "all":
            qs = qs.filter(difficulty__iexact=difficulty)

        user_roadmap_stats = {}
        if request.user.is_authenticated:
            for rm in qs:
                user_roadmap_stats[rm.id] = calculate_roadmap_stats(request.user, rm)

        serializer = RoadmapListSerializer(
            qs,
            many=True,
            context={"request": request, "user_roadmap_stats": user_roadmap_stats}
        )
        return api_response(
            success=True,
            message="Roadmaps retrieved successfully.",
            data=serializer.data
        )

    def post(self, request):
        # Admin create roadmap
        slug = request.data.get("slug", "").strip().lower()
        if slug and Roadmap.objects.filter(slug__iexact=slug).exists():
            return api_response(
                success=False,
                message=f"A roadmap with the slug '{slug}' already exists.",
                errors={"slug": ["Slug already exists."]},
                status_code=status.HTTP_400_BAD_REQUEST
            )

        serializer = RoadmapWriteSerializer(data=request.data)
        if serializer.is_valid():
            roadmap = serializer.save()
            return api_response(
                success=True,
                message="Roadmap created successfully.",
                data=RoadmapDetailSerializer(roadmap).data,
                status_code=status.HTTP_201_CREATED
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Validation failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class RoadmapDetailView(views.APIView):
    """
    GET: Retrieve roadmap details by slug with full nested modules, topics, and completion status.
    PUT/PATCH: (Admin only) Update roadmap by ID or slug.
    DELETE: (Admin only) Delete roadmap.
    """
    def get_permissions(self):
        if self.request.method in ["PUT", "PATCH", "DELETE"]:
            return [IsAdminUserRole()]
        return [permissions.AllowAny()]

    def get(self, request, slug=None, id=None):
        lookup = {"id": id} if id is not None else {"slug__iexact": slug}
        try:
            roadmap = Roadmap.objects.prefetch_related("modules__topics").get(**lookup)
        except Roadmap.DoesNotExist:
            return api_response(
                success=False,
                message="Roadmap not found.",
                status_code=status.HTTP_404_NOT_FOUND
            )

        is_enrolled = False
        user_progress_map = {}

        if request.user.is_authenticated:
            user_progress_map = get_user_progress_map_for_roadmap(request.user, roadmap)
            # Record user access / start
            enrollment, _ = UserRoadmap.objects.update_or_create(
                user=request.user,
                roadmap=roadmap,
                defaults={"last_accessed_at": timezone.now()}
            )
            is_enrolled = True

        serializer = RoadmapDetailSerializer(
            roadmap,
            context={
                "request": request,
                "user_progress_map": user_progress_map,
                "is_enrolled": is_enrolled,
            }
        )
        return api_response(
            success=True,
            message="Roadmap details retrieved.",
            data=serializer.data
        )

    def put(self, request, id=None, slug=None):
        lookup = {"id": id} if id is not None else {"slug__iexact": slug}
        try:
            roadmap = Roadmap.objects.get(**lookup)
        except Roadmap.DoesNotExist:
            return api_response(success=False, message="Roadmap not found.", status_code=status.HTTP_404_NOT_FOUND)

        serializer = RoadmapWriteSerializer(roadmap, data=request.data, partial=True)
        if serializer.is_valid():
            roadmap = serializer.save()
            return api_response(
                success=True,
                message="Roadmap updated successfully.",
                data=RoadmapDetailSerializer(roadmap).data
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Update failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, id=None, slug=None):
        lookup = {"id": id} if id is not None else {"slug__iexact": slug}
        try:
            roadmap = Roadmap.objects.get(**lookup)
        except Roadmap.DoesNotExist:
            return api_response(success=False, message="Roadmap not found.", status_code=status.HTTP_404_NOT_FOUND)

        title = roadmap.title
        roadmap.delete()
        return api_response(
            success=True,
            message=f"Roadmap '{title}' and all its modules/topics were deleted.",
            data={}
        )


class ModuleCreateView(views.APIView):
    """
    POST: (Admin only) Create a module for a roadmap.
    """
    permission_classes = [IsAdminUserRole]

    def post(self, request, roadmap_id):
        roadmap = get_object_or_404(Roadmap, id=roadmap_id)
        data = request.data.copy()
        data["roadmap"] = roadmap.id
        if "order" not in data or data["order"] == "":
            max_order = Module.objects.filter(roadmap=roadmap).count()
            data["order"] = max_order + 1

        serializer = ModuleWriteSerializer(data=data)
        if serializer.is_valid():
            module = serializer.save(roadmap=roadmap)
            return api_response(
                success=True,
                message="Module created successfully.",
                data=ModuleSerializer(module).data,
                status_code=status.HTTP_201_CREATED
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Module creation failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class ModuleDetailView(views.APIView):
    """
    PUT/PATCH/DELETE: (Admin only) Update or delete module.
    """
    permission_classes = [IsAdminUserRole]

    def put(self, request, id):
        module = get_object_or_404(Module, id=id)
        serializer = ModuleWriteSerializer(module, data=request.data, partial=True)
        if serializer.is_valid():
            module = serializer.save()
            return api_response(
                success=True,
                message="Module updated successfully.",
                data=ModuleSerializer(module).data
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Module update failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, id):
        module = get_object_or_404(Module, id=id)
        title = module.title
        module.delete()
        return api_response(
            success=True,
            message=f"Module '{title}' deleted successfully.",
            data={}
        )


class TopicCreateView(views.APIView):
    """
    POST: (Admin only) Create a topic in a module.
    """
    permission_classes = [IsAdminUserRole]

    def post(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        data = request.data.copy()
        data["module"] = module.id
        if "order" not in data or data["order"] == "":
            max_order = Topic.objects.filter(module=module).count()
            data["order"] = max_order + 1

        serializer = TopicWriteSerializer(data=data)
        if serializer.is_valid():
            topic = serializer.save(module=module)
            return api_response(
                success=True,
                message="Topic created successfully.",
                data=TopicSerializer(topic).data,
                status_code=status.HTTP_201_CREATED
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Topic creation failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class TopicDetailView(views.APIView):
    """
    PUT/PATCH/DELETE: (Admin only) Update or delete a topic.
    """
    permission_classes = [IsAdminUserRole]

    def put(self, request, id):
        topic = get_object_or_404(Topic, id=id)
        serializer = TopicWriteSerializer(topic, data=request.data, partial=True)
        if serializer.is_valid():
            topic = serializer.save()
            return api_response(
                success=True,
                message="Topic updated successfully.",
                data=TopicSerializer(topic).data
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Topic update failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, id):
        topic = get_object_or_404(Topic, id=id)
        title = topic.title
        topic.delete()
        return api_response(
            success=True,
            message=f"Topic '{title}' deleted successfully.",
            data={}
        )

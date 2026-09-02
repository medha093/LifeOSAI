from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from roadmaps.models import Roadmap, Module, Topic


class RoadmapsAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email="admin_test@lifeos.ai",
            name="Admin Test",
            password="Password123!",
            role="admin",
            is_staff=True,
            is_superuser=True
        )
        self.learner = User.objects.create_user(
            email="learner_test@lifeos.ai",
            name="Learner Test",
            password="Password123!",
            role="user"
        )
        
        # Create a test roadmap
        self.roadmap = Roadmap.objects.create(
            title="Django Test Roadmap",
            slug="django-test-roadmap",
            description="Testing Django",
            category="Backend",
            difficulty="Intermediate",
            published=True
        )
        self.mod1 = Module.objects.create(
            roadmap=self.roadmap,
            title="Test Module 1",
            description="Module description",
            order=1
        )
        self.topic1 = Topic.objects.create(
            module=self.mod1,
            title="Intro to Testing",
            slug="intro-to-testing",
            description="Topic desc",
            youtube_url="https://www.youtube.com/watch?v=rHux0gMZ3Eg",
            order=1
        )
        self.topic2 = Topic.objects.create(
            module=self.mod1,
            title="Advanced Testing",
            slug="advanced-testing",
            description="Topic desc 2",
            youtube_url="https://www.youtube.com/watch?v=kUMe1FH4CHE",
            order=2
        )

    def test_list_roadmaps_public(self):
        url = reverse("roadmap-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(len(response.data["data"]), 1)
        self.assertEqual(response.data["data"][0]["slug"], "django-test-roadmap")

    def test_get_roadmap_by_slug(self):
        url = reverse("roadmap-detail-slug", kwargs={"slug": "django-test-roadmap"})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["data"]["title"], "Django Test Roadmap")
        self.assertEqual(len(response.data["data"]["modules"]), 1)
        self.assertEqual(len(response.data["data"]["modules"][0]["topics"]), 2)

    def test_search_non_existent_roadmap_does_not_create(self):
        count_before = Roadmap.objects.count()
        url = reverse("roadmap-detail-slug", kwargs={"slug": "non-existent-roadmap"})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(response.data["success"])
        self.assertEqual(Roadmap.objects.count(), count_before)

    def test_admin_create_roadmap_and_duplicate_slug_rejection(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse("roadmap-list")
        
        # Valid creation
        payload = {
            "title": "Machine Learning Roadmap",
            "slug": "machine-learning",
            "description": "Learn ML",
            "category": "AI",
            "difficulty": "Advanced",
            "published": True
        }
        response = self.client.post(url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["data"]["slug"], "machine-learning")

        # Duplicate slug attempt
        dup_response = self.client.post(url, payload, format="json")
        self.assertEqual(dup_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(dup_response.data["success"])

    def test_regular_user_forbidden_from_admin_roadmap_creation(self):
        self.client.force_authenticate(user=self.learner)
        url = reverse("roadmap-list")
        payload = {
            "title": "Unauthorized Roadmap",
            "slug": "unauthorized",
            "description": "Should fail"
        }
        response = self.client.post(url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

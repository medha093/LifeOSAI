from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from roadmaps.models import Roadmap, Module, Topic
from progress.models import UserRoadmap, TopicProgress


class ProgressAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(
            email="user1@example.com",
            name="User One",
            password="Password123!"
        )
        self.user2 = User.objects.create_user(
            email="user2@example.com",
            name="User Two",
            password="Password123!"
        )

        self.roadmap = Roadmap.objects.create(
            title="Progress Test Roadmap",
            slug="progress-test-roadmap",
            description="Testing progress",
            category="Web",
            difficulty="Beginner"
        )
        self.module = Module.objects.create(
            roadmap=self.roadmap,
            title="Module A",
            order=1
        )
        self.topic1 = Topic.objects.create(
            module=self.module,
            title="Topic 1",
            slug="topic-1",
            order=1
        )
        self.topic2 = Topic.objects.create(
            module=self.module,
            title="Topic 2",
            slug="topic-2",
            order=2
        )

    def test_topic_completion_idempotency_and_calculation(self):
        self.client.force_authenticate(user=self.user1)
        complete_url = reverse("topic-complete", kwargs={"topic_id": self.topic1.id})

        # 1. Complete topic 1 for the first time
        resp1 = self.client.post(complete_url)
        self.assertEqual(resp1.status_code, status.HTTP_200_OK)
        self.assertTrue(resp1.data["success"])
        self.assertEqual(resp1.data["data"]["roadmap_stats"]["completed_topics"], 1)
        self.assertEqual(resp1.data["data"]["roadmap_stats"]["progress_percentage"], 50.0)
        self.assertEqual(TopicProgress.objects.filter(user=self.user1, topic=self.topic1).count(), 1)

        # 2. Complete topic 1 second time (idempotent test)
        resp2 = self.client.post(complete_url)
        self.assertEqual(resp2.status_code, status.HTTP_200_OK)
        self.assertTrue(resp2.data["success"])
        self.assertEqual(TopicProgress.objects.filter(user=self.user1, topic=self.topic1).count(), 1)
        self.assertEqual(resp2.data["data"]["roadmap_stats"]["progress_percentage"], 50.0)

        # 3. Complete topic 2 (100% test)
        complete_url2 = reverse("topic-complete", kwargs={"topic_id": self.topic2.id})
        resp3 = self.client.post(complete_url2)
        self.assertEqual(resp3.status_code, status.HTTP_200_OK)
        self.assertEqual(resp3.data["data"]["roadmap_stats"]["completed_topics"], 2)
        self.assertEqual(resp3.data["data"]["roadmap_stats"]["progress_percentage"], 100.0)

    def test_topic_uncompletion(self):
        self.client.force_authenticate(user=self.user1)
        complete_url = reverse("topic-complete", kwargs={"topic_id": self.topic1.id})
        uncomplete_url = reverse("topic-uncomplete", kwargs={"topic_id": self.topic1.id})

        # Complete then uncomplete
        self.client.post(complete_url)
        uncomplete_resp = self.client.post(uncomplete_url)
        self.assertEqual(uncomplete_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(uncomplete_resp.data["success"])
        self.assertEqual(uncomplete_resp.data["data"]["completed"], False)
        self.assertEqual(uncomplete_resp.data["data"]["roadmap_stats"]["completed_topics"], 0)
        self.assertEqual(uncomplete_resp.data["data"]["roadmap_stats"]["progress_percentage"], 0.0)

        # Verify DB state
        progress_rec = TopicProgress.objects.get(user=self.user1, topic=self.topic1)
        self.assertFalse(progress_rec.completed)
        self.assertIsNone(progress_rec.completed_at)

    def test_user_isolation(self):
        # User 1 completes topic 1
        self.client.force_authenticate(user=self.user1)
        self.client.post(reverse("topic-complete", kwargs={"topic_id": self.topic1.id}))

        # User 2 logs in and checks roadmap progress
        self.client.force_authenticate(user=self.user2)
        progress_url = reverse("roadmap-progress", kwargs={"roadmap_id": self.roadmap.id})
        resp = self.client.get(progress_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["data"]["roadmap_stats"]["completed_topics"], 0)
        self.assertEqual(resp.data["data"]["roadmap_stats"]["progress_percentage"], 0.0)

    def test_user_dashboard_metrics(self):
        self.client.force_authenticate(user=self.user1)
        self.client.post(reverse("topic-complete", kwargs={"topic_id": self.topic1.id}))

        url = reverse("user-me-progress")
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertTrue(resp.data["success"])
        self.assertEqual(resp.data["data"]["completed_topics_count"], 1)
        self.assertEqual(len(resp.data["data"]["active_roadmaps"]), 1)
        self.assertEqual(len(resp.data["data"]["recent_completions"]), 1)

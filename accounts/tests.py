from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from .models import User


class AccountsAuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.me_url = reverse("auth-me")
        self.logout_url = reverse("auth-logout")

    def test_user_registration_success(self):
        payload = {
            "name": "Jane Doe",
            "email": "jane@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
        response = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertIn("token", response.data["data"])
        self.assertEqual(response.data["data"]["user"]["email"], "jane@example.com")
        self.assertEqual(response.data["data"]["user"]["role"], "user")

    def test_registration_duplicate_email_fails(self):
        User.objects.create_user(email="duplicate@example.com", name="Existing User", password="Password123!")
        payload = {
            "name": "Another User",
            "email": "duplicate@example.com",
            "password": "Password123!"
        }
        response = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])

    def test_login_success_and_profile_access(self):
        user = User.objects.create_user(email="login@example.com", name="Login User", password="SecretPassword123")
        payload = {
            "email": "login@example.com",
            "password": "SecretPassword123"
        }
        response = self.client.post(self.login_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        token = response.data["data"]["token"]

        # Access /api/auth/me with Bearer token
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        me_response = self.client.get(self.me_url)
        self.assertEqual(me_response.status_code, status.HTTP_200_OK)
        self.assertEqual(me_response.data["data"]["email"], "login@example.com")

    def test_login_invalid_password_fails(self):
        User.objects.create_user(email="wrong@example.com", name="Wrong User", password="SecretPassword123")
        payload = {
            "email": "wrong@example.com",
            "password": "WrongPassword999"
        }
        response = self.client.post(self.login_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])

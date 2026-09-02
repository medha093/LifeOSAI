from rest_framework import status, views, permissions
from rest_framework.authtoken.models import Token
from django.contrib.auth import login as django_login, logout as django_logout
from lifeos.response import api_response
from lifeos.permissions import IsAdminUserRole
from .models import User
from .serializers import UserSerializer, RegisterSerializer, LoginSerializer


class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            user_data = UserSerializer(user).data
            return api_response(
                success=True,
                message="Account successfully registered.",
                data={
                    "token": token.key,
                    "user": user_data
                },
                status_code=status.HTTP_201_CREATED
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Registration failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class LoginView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data["user"]
            token, _ = Token.objects.get_or_create(user=user)
            django_login(request, user)
            user_data = UserSerializer(user).data
            return api_response(
                success=True,
                message=f"Welcome back, {user.name}!",
                data={
                    "token": token.key,
                    "user": user_data
                },
                status_code=status.HTTP_200_OK
            )
        return api_response(
            success=False,
            message=next(iter(serializer.errors.values()))[0] if serializer.errors else "Invalid login credentials.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class LogoutView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            if hasattr(request.user, 'auth_token'):
                request.user.auth_token.delete()
        except Exception:
            pass
        django_logout(request)
        return api_response(
            success=True,
            message="Successfully logged out.",
            data={},
            status_code=status.HTTP_200_OK
        )


class MeView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return api_response(
            success=True,
            message="User profile retrieved.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return api_response(
                success=True,
                message="Profile updated successfully.",
                data=serializer.data,
                status_code=status.HTTP_200_OK
            )
        return api_response(
            success=False,
            message="Failed to update profile.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )


class AdminUserListView(views.APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        users = User.objects.all().order_by("-created_at")
        serializer = UserSerializer(users, many=True)
        return api_response(
            success=True,
            message="Users retrieved successfully.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    def delete(self, request, user_id=None):
        if not user_id:
            return api_response(success=False, message="User ID required.", status_code=status.HTTP_400_BAD_REQUEST)
        try:
            target_user = User.objects.get(id=user_id)
            if target_user == request.user:
                return api_response(success=False, message="You cannot delete your own admin account.", status_code=status.HTTP_400_BAD_REQUEST)
            target_user.delete()
            return api_response(success=True, message="User deleted successfully.", data={})
        except User.DoesNotExist:
            return api_response(success=False, message="User not found.", status_code=status.HTTP_404_NOT_FOUND)

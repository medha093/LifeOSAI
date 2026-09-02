from rest_framework import permissions


class IsAdminUserRole(permissions.BasePermission):
    """
    Allows access only to authenticated admin users.
    """
    message = "Admin access required for this operation."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, "role", "") == "admin" or request.user.is_staff or request.user.is_superuser)
        )


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object or admins to access/edit it.
    """
    message = "You do not have permission to access or modify this resource."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if getattr(request.user, "role", "") == "admin" or request.user.is_staff or request.user.is_superuser:
            return True
        return hasattr(obj, "user") and obj.user == request.user

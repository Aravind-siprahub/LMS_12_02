from rest_framework.permissions import BasePermission


class IsLearner(BasePermission):
    """Allows access only to users with role=LEARNER."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'LEARNER'
        )


class IsManager(BasePermission):
    """Allows access only to users with role=MANAGER."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'MANAGER'
        )


class IsManagerOrAdmin(BasePermission):
    """Allows access to managers and admins."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ('MANAGER', 'ADMIN')
        )


class IsAdmin(BasePermission):
    """Allows access only to users with role=ADMIN."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'ADMIN'
        )

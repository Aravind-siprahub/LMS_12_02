from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('role', 'bio', 'xp', 'level', 'streak_days', 'last_activity_date', 'storage_used_mb')}), 
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('role', 'bio')}),
    )
    list_display = ('username', 'email', 'role', 'is_staff', 'level', 'xp')
    list_filter = ('role', 'is_staff', 'is_superuser', 'level')
    search_fields = ('username', 'email', 'bio')

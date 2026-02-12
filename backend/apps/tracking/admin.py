from django.contrib import admin
from .models import VideoProgress, ModuleProgress, CourseProgress, Note

@admin.register(VideoProgress)
class VideoProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'video', 'watch_percentage', 'is_completed', 'updated_at')
    list_filter = ('is_completed',)
    search_fields = ('user__username', 'video__title')

@admin.register(ModuleProgress)
class ModuleProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'module', 'is_completed', 'updated_at')
    list_filter = ('is_completed',)
    search_fields = ('user__username', 'module__title')

@admin.register(CourseProgress)
class CourseProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'course', 'progress_percentage', 'is_completed', 'updated_at')
    list_filter = ('is_completed',)
    search_fields = ('user__username', 'course__title')

@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ('user', 'video', 'timestamp', 'created_at')
    list_filter = ('video__module__course',)
    search_fields = ('user__username', 'content', 'video__title')

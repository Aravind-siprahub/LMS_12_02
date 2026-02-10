from django.contrib import admin
from .models import VideoProgress, CourseCompletion, Note

@admin.register(VideoProgress)
class VideoProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'video', 'last_watched_timestamp', 'is_completed', 'updated_at')
    list_filter = ('is_completed',)

@admin.register(CourseCompletion)
class CourseCompletionAdmin(admin.ModelAdmin):
    list_display = ('user', 'course', 'completed_at', 'certificate_file')
    list_filter = ('course',)
    search_fields = ('user__username', 'course__title')

@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ('user', 'video', 'timestamp', 'created_at')
    list_filter = ('user',)

from django.contrib import admin
from nested_admin import NestedModelAdmin, NestedStackedInline
from .models import Course, Module, Video, Bookmark

from apps.quiz.models import Quiz

class VideoInline(NestedStackedInline):
    model = Video
    extra = 1
    fk_name = 'module'
    fieldsets = (
        (None, {
            'fields': ('title', 'order_index')
        }),
        ('Video Source', {
            'fields': ('video_url', 'video_file', 'duration'),
            'description': "<strong>Option 1:</strong> Paste a YouTube URL.<br><strong>Option 2:</strong> Upload a video file."
        }),
    )

class QuizInline(NestedStackedInline):
    model = Quiz
    extra = 0
    fk_name = 'module'

class ModuleInline(NestedStackedInline):
    model = Module
    extra = 1
    inlines = [VideoInline, QuizInline]

@admin.register(Course)
class CourseAdmin(NestedModelAdmin):
    inlines = [ModuleInline]
    list_display = ['title', 'has_certificate', 'created_by', 'created_at']
    fieldsets = (
        ('General', {
            'fields': ('title', 'description', 'created_by')
        }),
        ('Media', {
            'fields': ('thumbnail', 'video_url', 'promo_video'),
            'description': "Upload a thumbnail and add an intro video (URL or File)."
        }),
        ('Certificate Settings', {
            'fields': ('has_certificate', 'certificate_template')
        }),
    )

@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    # Keep standard admin for Module too, just in case
    inlines = [VideoInline]
    list_display = ['title', 'course', 'order_index']
    list_filter = ['course']

@admin.register(Video)
class VideoAdmin(admin.ModelAdmin):
    list_display = ['title', 'module', 'video_url', 'order_index']
    list_filter = ['module__course']

@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'created_at']

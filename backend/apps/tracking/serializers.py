from rest_framework import serializers
from .models import VideoProgress, ModuleProgress, CourseProgress

class VideoProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoProgress
        fields = ['video', 'last_watched_timestamp', 'watch_percentage', 'is_completed', 'updated_at']
        read_only_fields = ['watch_percentage', 'is_completed']

class ModuleProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModuleProgress
        fields = ['module', 'is_completed']

class CourseProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseProgress
        fields = ['course', 'progress_percentage', 'is_completed']

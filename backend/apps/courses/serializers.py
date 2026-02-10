from rest_framework import serializers
from .models import Course, Module, Video
from apps.quiz.serializers import QuizSerializer

from apps.tracking.models import VideoProgress

class VideoSerializer(serializers.ModelSerializer):
    user_progress = serializers.SerializerMethodField()

    class Meta:
        model = Video
        fields = ['id', 'module', 'title', 'video_file', 'video_url', 'duration', 'order_index', 'uploaded_at', 'user_progress']

    def get_user_progress(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            progress = VideoProgress.objects.filter(user=request.user, video=obj).first()
            if progress:
                return {
                    'last_watched_timestamp': progress.last_watched_timestamp,
                    'is_completed': progress.is_completed
                }
        return None

class ModuleSerializer(serializers.ModelSerializer):
    videos = VideoSerializer(many=True, read_only=True)
    quizzes = QuizSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ['id', 'title', 'order_index', 'videos', 'quizzes']

class CourseSerializer(serializers.ModelSerializer):
    modules = ModuleSerializer(many=True, read_only=True)
    author_name = serializers.ReadOnlyField(source='created_by.username')
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'thumbnail', 'created_at', 'author_name', 'modules', 'is_completed']

    def get_is_completed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.completions.filter(user=request.user).exists()
        return False

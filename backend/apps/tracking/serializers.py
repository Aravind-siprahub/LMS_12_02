from rest_framework import serializers
from .models import VideoProgress

class VideoProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoProgress
        fields = ['id', 'video', 'last_watched_timestamp', 'is_completed', 'updated_at']
        read_only_fields = ['id', 'updated_at']

from .models import Note

class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ['id', 'video', 'content', 'timestamp', 'created_at']
        read_only_fields = ['id', 'created_at']

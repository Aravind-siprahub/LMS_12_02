from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
import math
from .models import VideoProgress
from .serializers import VideoProgressSerializer
from apps.courses.models import Video

class HeartbeatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        video_id = request.data.get('video')
        timestamp = request.data.get('last_watched_timestamp')
        
        if not video_id or timestamp is None:
            return Response({'error': 'Missing video or timestamp'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            video = Video.objects.get(id=video_id)
            timestamp = float(timestamp)
        except (Video.DoesNotExist, ValueError):
            return Response({'error': 'Invalid video or timestamp'}, status=status.HTTP_400_BAD_REQUEST)

        # Get or Create Progress
        progress, created = VideoProgress.objects.get_or_create(
            user=request.user,
            video=video,
            defaults={'last_watched_timestamp': 0}
        )

        # SECURITY: Validation Logic
        now = timezone.now()
        
        # 1. Rate Limit: Ignore if update is < 5 seconds from last heartbeat (unless it's a new start 0)
        # We allow 0 to reset or start.
        if progress.last_heartbeat_at:
            time_diff = (now - progress.last_heartbeat_at).total_seconds()
            if not created and time_diff < 4 and timestamp > 5 and not progress.is_completed:
                # Too frequent updates - likely spam or multiple tabs. Ignore.
                return Response({'status': 'ignored', 'reason': 'too_fast'})

        # 2. Strict Progression: Cannot jump ahead of max_watched + buffer
        # Buffer = 15 seconds (allows for network lag/heartbeat interval)
        allowed_max = progress.max_watched_timestamp + 15
        
        # Allow rewinding (timestamp < max), but prevent forward jumping
        if timestamp > allowed_max and not progress.is_completed:
             # Detected invalid forward jump
             print(f"SECURITY WARNING: User {request.user.username} tried to jump to {timestamp}s (Max: {progress.max_watched_timestamp}s)")
             return Response({
                 'warning': 'Invalid progress jump detected',
                 'reset_to': progress.max_watched_timestamp
             }, status=status.HTTP_409_CONFLICT)

        # Update Progress
        progress.last_watched_timestamp = timestamp
        progress.last_heartbeat_at = now
        
        # Update Max Reached
        if timestamp > progress.max_watched_timestamp:
            progress.max_watched_timestamp = timestamp
        
        # Mark Complete if > 90%
        if progress.max_watched_timestamp >= (video.duration * 0.9):
            progress.is_completed = True
            
        progress.save()
        
        # LOGGING (MongoDB)
        from utils.mongo_log import log_learning_event
        log_learning_event(
            user_id=request.user.id,
            event_type='video_heartbeat',
            resource_id=video_id,
            course_id=video.module.course.id,
            metadata={
                'position': timestamp,
                'progress_percent': (timestamp / video.duration * 100) if video.duration else 0,
                'is_completed': progress.is_completed
            }
        )
        
        return Response({'status': 'synced', 'completed': progress.is_completed})

class UserProgressListView(generics.ListAPIView):
    serializer_class = VideoProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return VideoProgress.objects.filter(user=self.request.user)

from .models import Note
from .serializers import NoteSerializer

class NoteListCreateView(generics.ListCreateAPIView):
    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filter notes by video if provided in query params
        queryset = Note.objects.filter(user=self.request.user)
        video_id = self.request.query_params.get('video')
        if video_id:
            queryset = queryset.filter(video_id=video_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

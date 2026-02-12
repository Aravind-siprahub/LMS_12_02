from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.shortcuts import get_object_or_404

from .models import VideoProgress, Note, ModuleProgress, CourseProgress
from .serializers import VideoProgressSerializer, ModuleProgressSerializer, CourseProgressSerializer
from .services import TrackingService

from apps.courses.models import Video, Course

class VideoProgressUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        video_id = request.data.get('video_id') or request.data.get('video')
        # We accept 'last_watched_timestamp' as current position
        current_time = request.data.get('last_watched_timestamp') or request.data.get('watched_seconds')
        
        if not video_id or current_time is None:
            return Response({"error": "Missing video_id or timestamp"}, status=status.HTTP_400_BAD_REQUEST)
            
        video = get_object_or_404(Video, id=video_id)
        
        # Use Service
        progress = TrackingService.update_video_progress(
            user=request.user,
            video=video,
            timestamp=float(current_time)
        )
        
        return Response({
            "status": "updated",
            "video_id": video.id,
            "last_watched": progress.last_watched_timestamp,
            "watch_percentage": progress.watch_percentage,
            "is_completed": progress.is_completed
        })

class VideoProgressDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, video_id):
        # Return progress for a specific video
        progress = get_object_or_404(VideoProgress, user=request.user, video_id=video_id)
        serializer = VideoProgressSerializer(progress)
        return Response(serializer.data)

class NoteListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        video_id = request.query_params.get('video')
        if not video_id:
            return Response([], status=400)
        notes = Note.objects.filter(user=request.user, video_id=video_id).order_by('timestamp')
        return Response([{
            'id': n.id,
            'content': n.content,
            'timestamp': n.timestamp,
            'created_at': n.created_at
        } for n in notes])

    def post(self, request):
        video_id = request.data.get('video')
        content = request.data.get('content')
        timestamp = request.data.get('timestamp', 0)
        
        video = get_object_or_404(Video, id=video_id)
        note = Note.objects.create(
            user=request.user,
            video=video,
            content=content,
            timestamp=timestamp
        )
        return Response({
            'id': note.id,
            'content': note.content,
            'timestamp': note.timestamp
        })

class CourseProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        
        # Ensure progress exists (lazy create)
        # We can't rely just on get_object_or_404(CourseProgress) if it hasn't started
        # But usually we return 0 progress.
        
        course_progress, _ = CourseProgress.objects.get_or_create(user=request.user, course=course)
        
        # Also fetch module progresses
        module_progresses = ModuleProgress.objects.filter(user=request.user, module__course=course)
        module_serializer = ModuleProgressSerializer(module_progresses, many=True)
        
        # Also may need video progresses for this course
        video_progresses = VideoProgress.objects.filter(user=request.user, video__module__course=course)
        video_serializer = VideoProgressSerializer(video_progresses, many=True)
        
        return Response({
            "course_id": course.id,
            "progress_percentage": course_progress.progress_percentage,
            "is_completed": course_progress.is_completed,
            "modules": module_serializer.data,
            "videos": video_serializer.data
        })

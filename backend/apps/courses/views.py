from rest_framework import generics, permissions, viewsets
from .models import Course, Video, Module
from .serializers import CourseSerializer, VideoSerializer, ModuleSerializer

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().order_by('-created_at')
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class ModuleViewSet(viewsets.ModelViewSet):
    queryset = Module.objects.all().order_by('order_index')
    serializer_class = ModuleSerializer
    permission_classes = [permissions.IsAuthenticated]

class VideoViewSet(viewsets.ModelViewSet):
    queryset = Video.objects.all().order_by('order_index')
    serializer_class = VideoSerializer
    permission_classes = [permissions.IsAuthenticated]

class CourseListView(generics.ListAPIView):
    queryset = Course.objects.all().order_by('-created_at')
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Bookmark

class BookmarkListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        bookmarks = Bookmark.objects.filter(user=request.user)
        courses = [b.course for b in bookmarks]
        # Context needed for is_completed check
        serializer = CourseSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id)
            bookmark, created = Bookmark.objects.get_or_create(user=request.user, course=course)
            if not created:
                bookmark.delete()
                return Response({'status': 'removed'}, status=status.HTTP_200_OK)
            return Response({'status': 'added'}, status=status.HTTP_201_CREATED)
        except Course.DoesNotExist:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

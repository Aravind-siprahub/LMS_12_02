from rest_framework import generics, permissions, viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Course, Video, Module, Bookmark, CourseCategory
from .serializers import CourseSerializer, VideoSerializer, ModuleSerializer
from apps.users.permissions import IsManagerOrAdmin


# --- Admin Management ViewSets (admin/manager only) ---

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().order_by('-created_at')
    serializer_class = CourseSerializer
    permission_classes = [IsManagerOrAdmin]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ModuleViewSet(viewsets.ModelViewSet):
    queryset = Module.objects.all().order_by('order_index')
    serializer_class = ModuleSerializer
    permission_classes = [IsManagerOrAdmin]


class VideoViewSet(viewsets.ModelViewSet):
    queryset = Video.objects.all().order_by('order_index')
    serializer_class = VideoSerializer
    permission_classes = [IsManagerOrAdmin]


# --- Learner-facing Views (any authenticated user) ---

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CourseCategory.objects.all()
    serializer_class = lambda x: x # We need a serializer
    permission_classes = [permissions.AllowAny]

    def list(self, request, *args, **kwargs):
        categories = self.get_queryset()
        data = [{'id': c.id, 'name': c.name, 'slug': c.slug} for c in categories]
        return Response(data)

class CourseListView(generics.ListAPIView):
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Course.objects.all().order_by('-created_at')
        category_slug = self.request.query_params.get('category', None)
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)
        return queryset


class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]


class BookmarkListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        bookmarks = Bookmark.objects.filter(user=request.user)
        courses = [b.course for b in bookmarks]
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

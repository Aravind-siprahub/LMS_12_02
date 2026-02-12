from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CourseListView, CourseDetailView, CourseViewSet, VideoViewSet, ModuleViewSet, BookmarkListView, CategoryViewSet

router = DefaultRouter()
router.register(r'manage/courses', CourseViewSet)
router.register(r'manage/modules', ModuleViewSet)
router.register(r'manage/videos', VideoViewSet)
router.register(r'categories', CategoryViewSet)

urlpatterns = [
    path('', CourseListView.as_view(), name='course-list'),
    path('bookmarks/', BookmarkListView.as_view(), name='bookmark-list'),
    path('bookmarks/<int:course_id>/', BookmarkListView.as_view(), name='bookmark-toggle'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('', include(router.urls)),
]

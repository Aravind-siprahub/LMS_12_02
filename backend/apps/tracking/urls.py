from django.urls import path
from .views import VideoProgressUpdateView, VideoProgressDetailView, NoteListCreateView, CourseProgressView

urlpatterns = [
    path('video-progress/', VideoProgressUpdateView.as_view(), name='video-progress-update'),
    path('detail/<int:video_id>/', VideoProgressDetailView.as_view(), name='video-progress-detail'),
    path('course-progress/<int:course_id>/', CourseProgressView.as_view(), name='course-progress'),
    path('notes/', NoteListCreateView.as_view(), name='notes-list-create'),
]

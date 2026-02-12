from django.urls import path
from .views import VideoQuizView

urlpatterns = [
    path('video/<int:video_id>/', VideoQuizView.as_view(), name='video-quizzes'),
]

from rest_framework import generics
from .models import Quiz
from .serializers import QuizSerializer

class VideoQuizView(generics.ListAPIView):
    serializer_class = QuizSerializer
    pagination_class = None # Quizzes are usually small in number

    def get_queryset(self):
        video_id = self.kwargs.get('video_id')
        return Quiz.objects.filter(video_id=video_id)

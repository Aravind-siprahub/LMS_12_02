from rest_framework import generics, permissions, status, views, viewsets
from rest_framework.response import Response
from .models import Quiz, Question, Choice, QuizAttempt
from .serializers import QuizSerializer, QuizAttemptSerializer, QuestionSerializer, ChoiceSerializer

class QuizViewSet(viewsets.ModelViewSet):
    queryset = Quiz.objects.all().order_by('-created_at')
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated]

class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all().order_by('order_index')
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

class ChoiceViewSet(viewsets.ModelViewSet):
    queryset = Choice.objects.all()
    serializer_class = ChoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

class QuizDetailView(generics.RetrieveAPIView):
    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated]

class QuizAttemptView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            quiz = Quiz.objects.get(pk=pk)
        except Quiz.DoesNotExist:
            return Response({"error": "Quiz not found"}, status=status.HTTP_404_NOT_FOUND)

        user_answers = request.data.get('answers', {}) # {question_id: choice_id}
        score = 0
        total_questions = quiz.questions.count()

        for question in quiz.questions.all():
            choice_id = user_answers.get(str(question.id))
            if choice_id:
                try:
                    choice = Choice.objects.get(id=choice_id, question=question)
                    if choice.is_correct:
                        score += 1
                except Choice.DoesNotExist:
                    pass
        
        # Calculate Percentage (Simple Pass/Fail > 70%)
        percentage = (score / total_questions) * 100 if total_questions > 0 else 0
        passed = percentage >= 70

        attempt = QuizAttempt.objects.create(
            user=request.user,
            quiz=quiz,
            score=score,
            passed=passed
        )

        return Response(QuizAttemptSerializer(attempt).data, status=status.HTTP_201_CREATED)

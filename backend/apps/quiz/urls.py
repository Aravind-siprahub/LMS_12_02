from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import QuizDetailView, QuizAttemptView, QuizViewSet, QuestionViewSet, ChoiceViewSet

router = DefaultRouter()
router.register(r'manage/quizzes', QuizViewSet)
router.register(r'manage/questions', QuestionViewSet)
router.register(r'manage/choices', ChoiceViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('<int:pk>/', QuizDetailView.as_view(), name='quiz-detail'),
    path('<int:pk>/submit/', QuizAttemptView.as_view(), name='quiz-submit'),
]

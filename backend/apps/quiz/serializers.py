from rest_framework import serializers
from .models import Quiz, Question, QuizAttempt

class LearnerQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'text', 'option_a', 'option_b', 'option_c', 'option_d', 'difficulty', 'order_index']

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'quiz', 'text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'difficulty', 'order_index']

class LearnerQuizSerializer(serializers.ModelSerializer):
    """Used for learner-facing views — hides correct_answer."""
    questions = LearnerQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'questions']

class QuizSerializer(serializers.ModelSerializer):
    """Used for admin management — shows correct_answer."""
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'questions']

class QuizAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizAttempt
        fields = ['id', 'user', 'quiz', 'score', 'passed', 'completed_at']
        read_only_fields = ['user', 'score', 'passed', 'completed_at']

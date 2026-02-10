from rest_framework import serializers
from .models import DailyStudyLog, Challenge, UserChallengeProgress
from django.contrib.auth import get_user_model

User = get_user_model()

class DailyStudyLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyStudyLog
        fields = ['date', 'study_seconds', 'xp_earned']

class ChallengeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Challenge
        fields = ['id', 'title', 'description', 'xp_reward', 'goal_count', 'type']

class UserChallengeProgressSerializer(serializers.ModelSerializer):
    challenge = ChallengeSerializer(read_only=True)

    class Meta:
        model = UserChallengeProgress
        fields = ['challenge', 'current_count', 'completed_at']

class LeaderboardUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'xp', 'level', 'role']

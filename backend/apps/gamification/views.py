from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status, viewsets
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
from .models import DailyStudyLog, Challenge, UserChallengeProgress
from .serializers import DailyStudyLogSerializer, LeaderboardUserSerializer, ChallengeSerializer
from apps.courses.models import Course, Bookmark
from apps.courses.serializers import CourseSerializer
# Imports moved to local scope

User = get_user_model()

class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # 1. Basic Stats
        total_xp = user.xp
        level = user.level
        streak = user.streak_days
        
        # 2. Activity Data (Last 7 Days)
        today = timezone.now().date()
        last_7_days = today - timedelta(days=6)
        logs = DailyStudyLog.objects.filter(user=user, date__gte=last_7_days).order_by('date')
        activity_data = DailyStudyLogSerializer(logs, many=True).data

        # 3. Course Progress
        from apps.tracking.models import VideoProgress
        completed_lessons = VideoProgress.objects.filter(user=user, is_completed=True).count()
        # Mocking total lessons for now or calculating query
        # For simplicity, we just return the count
        
        # 4. Recent Courses (Courses interacted with recently)
        # In a real scenario, we'd query VideoProgress for distinct videos -> modules -> courses
        # For now, return all enrolled or some default
        recent_courses = Course.objects.all()[:3] # Mock: just return first 3
        recent_courses_data = CourseSerializer(recent_courses, many=True).data

        return Response({
            'xp': total_xp,
            'level': level,
            'streak': streak,
            'completed_lessons': completed_lessons,
            'activity': activity_data,
            'recent_courses': recent_courses_data
        })

class LeaderboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Top 10 users by XP
        top_users = User.objects.order_by('-xp')[:10]
        serializer = LeaderboardUserSerializer(top_users, many=True)
        return Response(serializer.data)

class ChallengeListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        challenges = Challenge.objects.all()
        # annotated with user progress
        data = []
        for challenge in challenges:
            progress = UserChallengeProgress.objects.filter(user=request.user, challenge=challenge).first()
            data.append({
                'id': challenge.id,
                'title': challenge.title,
                'description': challenge.description,
                'xp_reward': challenge.xp_reward,
                'goal_count': challenge.goal_count,
                'current_count': progress.current_count if progress else 0,
                'completed': progress.completed_at is not None if progress else False
            })
        return Response(data)

        return Response(data)

class ChallengeViewSet(viewsets.ModelViewSet):
    queryset = Challenge.objects.all()
    serializer_class = ChallengeSerializer
    permission_classes = [permissions.IsAuthenticated]



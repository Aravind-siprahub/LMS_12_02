from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import permissions
from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum, Count
import csv
from django.http import HttpResponse

from apps.tracking.models import VideoProgress
from apps.gamification.models import DailyStudyLog
from apps.users.models import User
from .services import AnalyticsService


class DashboardAnalyticsView(APIView):
    """Learner's personal analytics dashboard — uses PostgreSQL data."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        seven_days_ago = timezone.now() - timedelta(days=7)

        # 1. Weekly Activity (video watches per day for last 7 days)
        daily_logs = (
            DailyStudyLog.objects
            .filter(user=user, date__gte=seven_days_ago.date())
            .values('date')
            .annotate(xp=Sum('xp_earned'), count=Count('id'))
            .order_by('date')
        )
        weekly_activity = [
            {"_id": str(log['date']), "xp": log['xp'] or 0, "count": log['count']}
            for log in daily_logs
        ]

        # 2. Topic Distribution (top 5 videos by watch count)
        topics = (
            VideoProgress.objects
            .filter(user=user)
            .values('video__title')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
        )
        topic_data = [
            {"_id": t['video__title'], "count": t['count']}
            for t in topics
        ]

        return Response({
            "weekly_activity": weekly_activity,
            "topics": topic_data
        })


class GlobalLeaderboardView(APIView):
    """Top learners by XP — uses PostgreSQL User model."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        top_users = (
            User.objects
            .filter(role=User.Role.LEARNER)
            .order_by('-xp')[:10]
        )
        leaderboard = [
            {
                "_id": u.id,
                "username": u.username,
                "total_xp": u.xp,
                "level": u.level,
                "lessons_completed": VideoProgress.objects.filter(user=u, is_completed=True).count()
            }
            for u in top_users
        ]
        return Response(leaderboard)


# --- Admin-only views (already PostgreSQL-based via AnalyticsService) ---

class AdminOverviewView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        data = AnalyticsService.get_overview_stats()
        return Response(data)


class AdminLearnerActivityView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        data = AnalyticsService.get_learner_activity_data()
        return Response(data)


class AdminLearnerProgressView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        user_id = request.query_params.get('user_id')
        course_id = request.query_params.get('course_id')
        if user_id: user_id = int(user_id)
        if course_id: course_id = int(course_id)
        data = AnalyticsService.get_learner_progress_detail(user_id, course_id)
        return Response(data)


class AdminDashboardProgressView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        user_id = request.query_params.get('user_id')
        course_id = request.query_params.get('course_id')
        if user_id: user_id = int(user_id)
        if course_id: course_id = int(course_id)
        data = AnalyticsService.get_learner_progress_detail(user_id, course_id)
        return Response(data)


class AdminExportCSVView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        data = AnalyticsService.get_learner_progress_detail()

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="dashboard_export.csv"'

        writer = csv.writer(response)
        writer.writerow(['Learner', 'Email', 'Course', 'Progress (%)', 'Status', 'Last Active'])

        for row in data:
            writer.writerow([
                row['user'],
                row['email'],
                row['course'],
                f"{row['progress']}%",
                row['status'],
                row['last_active'].strftime("%Y-%m-%d %H:%M:%S") if row['last_active'] else "Never"
            ])

        return response

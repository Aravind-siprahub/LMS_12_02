from django.urls import path
from .views import DashboardStatsView, LeaderboardView, ChallengeListView

urlpatterns = [
    path('dashboard/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
    path('challenges/', ChallengeListView.as_view(), name='challenge-list'),
]

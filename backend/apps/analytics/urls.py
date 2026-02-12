from django.urls import path
from .views import (
    DashboardAnalyticsView,
    GlobalLeaderboardView,
    AdminLearnerActivityView,
    AdminLearnerProgressView,
    AdminDashboardProgressView,
    AdminExportCSVView,
    AdminOverviewView
)

urlpatterns = [
    path('dashboard/', DashboardAnalyticsView.as_view(), name='dashboard-analytics'),
    path('leaderboard/', GlobalLeaderboardView.as_view(), name='global-leaderboard'),
    
    # NEW Admin Dashboard Endpoints
    path('admin/overview/', AdminOverviewView.as_view(), name='admin-overview'),
    path('admin/dashboard/learner-activity/', AdminLearnerActivityView.as_view(), name='admin-learner-activity'),
    path('admin/dashboard/learner-progress/', AdminLearnerProgressView.as_view(), name='admin-learner-progress'),
    path('admin/dashboard/progress/', AdminDashboardProgressView.as_view(), name='admin-dashboard-progress'),
    path('admin/dashboard/export-csv/', AdminExportCSVView.as_view(), name='admin-export-csv'),
]

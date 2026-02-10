from django.urls import path
from .views import DashboardAnalyticsView, GlobalLeaderboardView, AdminProgressView, AdminLearnerListView, AdminLearnerDetailView

urlpatterns = [
    path('dashboard/', DashboardAnalyticsView.as_view(), name='dashboard-analytics'),
    path('leaderboard/', GlobalLeaderboardView.as_view(), name='global-leaderboard'),
    
    # Admin Analytics
    path('admin/progress/', AdminProgressView.as_view(), name='admin-progress'),
    path('admin/learner-progress/', AdminLearnerListView.as_view(), name='admin-learner-progress'), # Matches requirement
    path('admin/learner-progress/export/', AdminLearnerListView.as_view(), name='admin-learner-export'), # Handled by ?export=true check
    path('admin/learner-progress/<int:pk>/', AdminLearnerDetailView.as_view(), name='admin-learner-detail'),
]

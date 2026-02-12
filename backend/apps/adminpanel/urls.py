from django.urls import path
from .views import DashboardView, UserListView, UserUpdateView, UserDeleteView, ReportsView

app_name = 'adminpanel'

urlpatterns = [
    path('', DashboardView.as_view(), name='dashboard'),
    path('users/', UserListView.as_view(), name='users'),
    path('users/<int:pk>/edit/', UserUpdateView.as_view(), name='user_update'),
    path('users/<int:pk>/delete/', UserDeleteView.as_view(), name='user_delete'),
    path('reports/', ReportsView.as_view(), name='reports'),
]

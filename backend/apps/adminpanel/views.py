from django.views.generic import TemplateView
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.shortcuts import redirect
from .services import AdminDashboardService

class AdminRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    def test_func(self):
        return self.request.user.is_staff or self.request.user.is_superuser

    def handle_no_permission(self):
        if self.request.user.is_authenticated:
            return redirect('/')  # Redirect non-staff to home
        return super().handle_no_permission()

class DashboardView(AdminRequiredMixin, TemplateView):
    template_name = 'adminpanel/dashboard.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['metrics'] = AdminDashboardService.get_overview_metrics()
        context['recent_users'] = AdminDashboardService.get_recent_activity()
        context['page_title'] = 'Dashboard'
        return context

from django.views.generic import ListView
from apps.users.models import User
from django.db.models import Q

class UserListView(AdminRequiredMixin, ListView):
    model = User
    template_name = 'adminpanel/users.html'
    context_object_name = 'users'
    paginate_by = 10

    def get_queryset(self):
        queryset = User.objects.all().order_by('-date_joined')
        search_query = self.request.GET.get('q')
        role_filter = self.request.GET.get('role')

        if search_query:
            queryset = queryset.filter(
                Q(username__icontains=search_query) |
                Q(email__icontains=search_query)
            )
        
        if role_filter:
            queryset = queryset.filter(role=role_filter)
            
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = 'User Management'
        context['search_query'] = self.request.GET.get('q', '')
        context['role_filter'] = self.request.GET.get('role', '')
        return context

from django.views.generic.edit import UpdateView, DeleteView
from django.urls import reverse_lazy
from django.contrib.messages.views import SuccessMessageMixin

class UserUpdateView(AdminRequiredMixin, SuccessMessageMixin, UpdateView):
    model = User
    fields = ['first_name', 'last_name', 'email', 'role', 'is_active']
    template_name = 'adminpanel/user_form.html'
    success_message = "User '%(username)s' was updated successfully."
    success_url = reverse_lazy('adminpanel:users')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f'Edit User: {self.object.username}'
        return context

class UserDeleteView(AdminRequiredMixin, DeleteView):
    model = User
    template_name = 'adminpanel/user_confirm_delete.html'
    success_url = reverse_lazy('adminpanel:users')
    context_object_name = 'user'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f'Delete User: {self.object.username}'
        return context

class ReportsView(AdminRequiredMixin, TemplateView):
    template_name = 'adminpanel/reports.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = 'Reports & Analytics'
        
        # Calculate course completion stats
        # Enrolled = Count distinct users who have any video progress in the course
        # Completed = Count entries in CourseCompletion
        from django.db.models import Count, Q
        courses = Course.objects.annotate(
            completed_count=Count('progress', filter=Q(progress__is_completed=True), distinct=True),
            enrolled_count=Count('modules__videos__progress__user', distinct=True)
        ).order_by('-enrolled_count')
        
        context['courses'] = courses
        context['metrics'] = AdminDashboardService.get_overview_metrics()
        return context

from rest_framework.views import APIView
from rest_framework.response import Response
from apps.users.permissions import IsManagerOrAdmin

class LearnerProgressView(APIView):
    permission_classes = [IsManagerOrAdmin]

    def get(self, request):
        data = AdminDashboardService.get_learner_progress_report()
        return Response(data)

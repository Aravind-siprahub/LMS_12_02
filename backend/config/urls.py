from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from .views import api_root
from apps.adminpanel.views import LearnerProgressView

urlpatterns = [
    path('', api_root, name='api-root'),
    path('api/', api_root, name='api-root-redirect'),
    path('nested_admin/', include('nested_admin.urls')),
    path('adminpanel/', include('apps.adminpanel.urls')),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/courses/', include('apps.courses.urls')),
    path('api/tracking/', include('apps.tracking.urls')),
    path('api/quizzes/', include('apps.quiz.urls')),
    path('api/gamification/', include('apps.gamification.urls')),
    path('api/ai/', include('apps.ai_tutor.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
    path('api/admin/learner-progress/', LearnerProgressView.as_view(), name='learner-progress'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Catch-all for React frontend — MUST be last.
# Excludes /api/ so mistyped API URLs return proper 404 errors.
urlpatterns += [
    re_path(r'^(?!api/).*$', TemplateView.as_view(template_name='index.html')),
]


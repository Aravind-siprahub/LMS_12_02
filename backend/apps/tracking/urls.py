from django.urls import path
from .views import HeartbeatView, UserProgressListView, NoteListCreateView
from .views_cert import generate_certificate_pdf, DownloadCertificateView

urlpatterns = [
    path('update/', HeartbeatView.as_view(), name='progress-update'),
    path('list/', UserProgressListView.as_view(), name='progress-list'),
    path('notes/', NoteListCreateView.as_view(), name='note-list-create'),
    # New PDF Certificate Download
    path('certificate/download/<int:course_id>/', DownloadCertificateView.as_view(), name='download-certificate'),
]

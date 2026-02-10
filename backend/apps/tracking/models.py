from django.db import models
from django.conf import settings
from apps.courses.models import Video

class VideoProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='video_progress', on_delete=models.CASCADE)
    video = models.ForeignKey(Video, related_name='progress', on_delete=models.CASCADE)
    last_watched_timestamp = models.PositiveIntegerField(default=0, help_text="Timestamp in seconds")
    max_watched_timestamp = models.PositiveIntegerField(default=0, help_text="Furthest point reached in seconds")
    last_heartbeat_at = models.DateTimeField(auto_now=True, null=True, blank=True) # For server-side validation
    is_completed = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'video']

    def __str__(self):
        return f"{self.user.username} - {self.video.title} ({'Done' if self.is_completed else 'In Progress'})"

class Note(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='notes', on_delete=models.CASCADE)
    video = models.ForeignKey(Video, related_name='notes', on_delete=models.CASCADE)
    content = models.TextField()
    timestamp = models.PositiveIntegerField(help_text="Timestamp in video where note was taken")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"Note by {self.user.username} on {self.video.title} at {self.timestamp}s"

from apps.courses.models import Course

class CourseCompletion(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='course_completions', on_delete=models.CASCADE)
    course = models.ForeignKey(Course, related_name='completions', on_delete=models.CASCADE)
    completed_at = models.DateTimeField(auto_now_add=True)
    certificate_file = models.FileField(upload_to='certificates/', blank=True, null=True)

    class Meta:
        unique_together = ['user', 'course']

    def __str__(self):
        return f"Certificate: {self.user.username} - {self.course.title}"

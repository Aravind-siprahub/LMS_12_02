from django.db import models
from django.conf import settings
from django.db import models
from django.conf import settings
# from apps.courses.models import Video, Module, Course <--- Circular Import Source

class VideoProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='video_progress', on_delete=models.CASCADE)
    video = models.ForeignKey('courses.Video', related_name='progress', on_delete=models.CASCADE)
    
    # Progress Data
    last_watched_timestamp = models.PositiveIntegerField(default=0)
    max_watched_timestamp = models.PositiveIntegerField(default=0)
    watch_percentage = models.FloatField(default=0.0) # Calculated from max_watched / duration
    
    is_completed = models.BooleanField(default=False) # STRICT 80% Rule
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'video']

    def __str__(self):
        return f"{self.user.username} - {self.video_id}: {self.watch_percentage:.1f}%"

class ModuleProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='module_progress', on_delete=models.CASCADE)
    module = models.ForeignKey('courses.Module', related_name='progress', on_delete=models.CASCADE)
    
    is_completed = models.BooleanField(default=False) # All videos completed
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'module']

    def __str__(self):
        return f"{self.user.username} - {self.module_id} ({'Done' if self.is_completed else 'Pending'})"

class CourseProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='course_progress', on_delete=models.CASCADE)
    course = models.ForeignKey('courses.Course', related_name='progress', on_delete=models.CASCADE)
    
    progress_percentage = models.FloatField(default=0.0) # Global Course %
    is_completed = models.BooleanField(default=False) # All modules + Quiz
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'course']

    def __str__(self):
        return f"{self.user.username} - {self.course_id}: {self.progress_percentage:.1f}%"

class Note(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='notes', on_delete=models.CASCADE)
    video = models.ForeignKey('courses.Video', related_name='notes', on_delete=models.CASCADE)
    content = models.TextField()
    timestamp = models.PositiveIntegerField(help_text="Timestamp in video where note was taken")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"Note by {self.user.username} on {self.video.title} at {self.timestamp}s"

from django.db import models
from django.conf import settings

class DailyStudyLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='study_logs', on_delete=models.CASCADE)
    date = models.DateField()
    study_seconds = models.PositiveIntegerField(default=0)
    xp_earned = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ['user', 'date']

    def __str__(self):
        return f"{self.user.username} - {self.date} ({self.study_seconds}s)"

class Challenge(models.Model):
    class Type(models.TextChoices):
        VIDEO = 'VIDEO', 'Watch Videos'
        QUIZ = 'QUIZ', 'Pass Quizzes'
        LOGIN = 'LOGIN', 'Login Streak'

    title = models.CharField(max_length=200)
    description = models.TextField()
    xp_reward = models.PositiveIntegerField()
    goal_count = models.PositiveIntegerField()
    type = models.CharField(max_length=50, choices=Type.choices)
    
    def __str__(self):
        return self.title

class UserChallengeProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='challenges', on_delete=models.CASCADE)
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE)
    current_count = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ['user', 'challenge']

    def __str__(self):
        return f"{self.user.username} - {self.challenge.title}"

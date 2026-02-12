from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        MANAGER = 'MANAGER', 'Manager'
        LEARNER = 'LEARNER', 'Learner'

    role = models.CharField(max_length=50, choices=Role.choices, default=Role.LEARNER)
    
    # Gamification & Stats
    xp = models.PositiveIntegerField(default=0)
    level = models.PositiveIntegerField(default=1)
    streak_days = models.PositiveIntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    storage_used_mb = models.FloatField(default=0.0)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    bio = models.TextField(blank=True)
    is_premium = models.BooleanField(default=False)

    def __str__(self):
        return self.username

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import Course, Module, Video
from apps.gamification.models import Challenge, DailyStudyLog
from datetime import date, timedelta
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Populates the database with dummy data for testing'

    def handle(self, *args, **options):
        self.stdout.write('Populating data...')

        # 1. Create Users for Leaderboard
        usernames = ['Alex_Pro', 'CodeMaster', 'DevGirl', 'Pythonista', 'ReactKing']
        for name in usernames:
            user, created = User.objects.get_or_create(username=name, email=f'{name.lower()}@example.com')
            if created:
                user.set_password('password123')
                user.xp = random.randint(1000, 20000)
                user.level = int(user.xp / 1000) + 1
                user.streak_days = random.randint(1, 50)
                user.save()
                self.stdout.write(f'Created user: {name}')

        # 2. Create Challenges
        challenges = [
            {'title': 'Week Warrior', 'desc': 'Study for 7 days in a row', 'xp': 500, 'goal': 7, 'type': 'LOGIN'},
            {'title': 'Quiz Master', 'desc': 'Pass 5 quizzes with 100% score', 'xp': 1000, 'goal': 5, 'type': 'QUIZ'},
            {'title': 'Video Binger', 'desc': 'Watch 10 videos completely', 'xp': 300, 'goal': 10, 'type': 'VIDEO'},
        ]
        
        for ch in challenges:
            Challenge.objects.get_or_create(
                title=ch['title'],
                defaults={
                    'description': ch['desc'], 
                    'xp_reward': ch['xp'], 
                    'goal_count': ch['goal'], 
                    'type': ch['type']
                }
            )
            self.stdout.write(f"Created challenge: {ch['title']}")

        # 3. Create Demo Course content if empty
        if Course.objects.count() == 0:
            course = Course.objects.create(title="Full Stack React & Django", description="Master web dev", created_by=User.objects.first())
            module = Module.objects.create(course=course, title="Intro to Backend")
            Video.objects.create(module=module, title="Django Setup", video_file="videos/demo.mp4", duration=timedelta(minutes=10))
            self.stdout.write("Created demo course")

        self.stdout.write(self.style.SUCCESS('Successfully populated database!'))

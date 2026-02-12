import os
import django
import sys
import random
from datetime import timedelta
from django.utils import timezone

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from apps.users.models import User
from apps.courses.models import Course, Module, Video
from apps.quiz.models import Quiz, QuizAttempt
from apps.tracking.models import VideoProgress, CourseCompletion

def seed():
    print("🌱 Seeding Learner Progress Data...")

    # 1. Ensure Learners
    learners = []
    for i in range(1, 6):
        u, _ = User.objects.get_or_create(
            username=f"learner{i}",
            email=f"learner{i}@test.com",
            defaults={'role': 'LEARNER', 'first_name': f"Learner {i}", 'last_name': "Test"}
        )
        u.set_password("pass1234")
        u.save()
        learners.append(u)
    print(f"✅ Users: {len(learners)} learners ready.")

    # 2. Ensure Courses
    courses = []
    for i in range(1, 4):
        c, _ = Course.objects.get_or_create(
            title=f"Course {i}: Advanced Topics",
            defaults={'description': "Test course", 'created_by': learners[0]} # Assign to anyone
        )
        
        # Ensure modules/videos
        if not c.modules.exists():
            m = Module.objects.create(course=c, title="Module 1")
            Video.objects.create(module=m, title="Intro Video", order_index=1)
            Video.objects.create(module=m, title="Deep Dive", order_index=2)
            quiz = Quiz.objects.create(module=m, title="Quick Check")
            
        courses.append(c)
    print(f"✅ Courses: {len(courses)} courses ready.")

    # 3. Simulate Progress
    
    # Learner 1: 100% complete Course 1
    l1 = learners[0]
    c1 = courses[0]
    for m in c1.modules.all():
        for v in m.videos.all():
            VideoProgress.objects.update_or_create(
                user=l1, video=v,
                defaults={'is_completed': True, 'valid_watch_percentage': 100}
            )
        for q in m.quizzes.all():
            QuizAttempt.objects.create(user=l1, quiz=q, score=100, passed=True)
    print(f"✅ Learner 1 completed Course 1")

    # Learner 2: 50% complete Course 2
    l2 = learners[1]
    c2 = courses[1]
    videos = list(Video.objects.filter(module__course=c2))
    if videos:
        VideoProgress.objects.update_or_create(
            user=l2, video=videos[0],
            defaults={'is_completed': True}
        )
    print(f"✅ Learner 2 started Course 2")
    
    # Learner 3: Enrolled in all, finished none
    l3 = learners[2]
    for c in courses:
         videos = list(Video.objects.filter(module__course=c))
         if videos:
            VideoProgress.objects.update_or_create(
                user=l3, video=videos[0],
                defaults={'is_completed': False, 'last_watched_timestamp': 10}
            )
    print(f"✅ Learner 3 enrolled in all (started but 0% done)")

    print("🎉 Seeding Complete! Check the Admin Panel.")

if __name__ == "__main__":
    seed()

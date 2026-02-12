import os
import sys
import django

# Add the project root to the python path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from apps.quiz.models import Quiz
from django.db.models import Count

def clean_duplicates():
    print("Checking for duplicate quizzes...")
    duplicates = Quiz.objects.values('video').annotate(cnt=Count('id')).filter(cnt__gt=1)
    
    dup_list = list(duplicates)
    if not dup_list:
        print("No duplicates found.")
        return

    print(f"Found {len(dup_list)} videos with duplicate quizzes.")

    for dup in dup_list:
        video_id = dup['video']
        if video_id:
            quizzes = Quiz.objects.filter(video_id=video_id).order_by('-created_at')
            # Keep the latest, delete others
            print(f"Video {video_id} has {len(quizzes)} quizzes.")
            for q in quizzes[1:]:
                print(f"Deleting duplicate quiz {q.id} (Created: {q.created_at})")
                q.delete()

if __name__ == '__main__':
    clean_duplicates()

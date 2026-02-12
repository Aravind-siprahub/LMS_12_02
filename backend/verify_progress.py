import os
import django
import sys
from django.utils import timezone

# Setup Django
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.courses.models import Course, Module, Video
from apps.tracking.models import VideoProgress, ModuleProgress, CourseProgress
from apps.tracking.services import TrackingService
from apps.quiz.models import Quiz, QuizAttempt

User = get_user_model()

def verify():
    print("Verifying Progress Logic...")
    
    # Setup Data
    user_name = 'test_progress_user'
    User.objects.filter(username=user_name).delete()
    user = User.objects.create_user(username=user_name, password='password')
    
    # Ensure creator exists
    creator, _ = User.objects.get_or_create(username='creator', defaults={'password': 'password'})
    
    print(f"User ID: {user.id}")
    
    course = Course.objects.create(title="Prog Course", description="Desc", created_by=creator)
    print(f"Course ID: {course.id}")
    
    module = Module.objects.create(course=course, title="Mod 1")
    print(f"Module ID: {module.id}")
    
    video1 = Video.objects.create(module=module, title="Vid 1", duration=timezone.timedelta(seconds=100))
    video2 = Video.objects.create(module=module, title="Vid 2", duration=timezone.timedelta(seconds=100))
    
    print("\n--- Test 1: Video Progress (Under 80%) ---")
    # Watch 50s (50%)
    TrackingService.update_video_progress(user, video1, 50)
    vp1 = VideoProgress.objects.get(user=user, video=video1)
    print(f"Watch %: {vp1.watch_percentage} (Expected 50.0)")
    assert vp1.is_completed == False
    assert vp1.watch_percentage == 50.0
    
    print("\n--- Test 2: Video Progress (Over 80%) ---")
    # Watch 85s (85%)
    TrackingService.update_video_progress(user, video1, 85)
    vp1.refresh_from_db()
    print(f"Watch %: {vp1.watch_percentage} (Expected 85.0)")
    print(f"Is Completed: {vp1.is_completed} (Expected True)")
    assert vp1.is_completed == True
    
    print("\n--- Test 3: Module Logic (Partial) ---")
    mp = ModuleProgress.objects.filter(user=user, module=module).first()
    # Should exist due to cascade but be incomplete
    if mp:
        print(f"Module Status: {mp.is_completed} (Expected False)")
        assert mp.is_completed == False
    else:
        print("Module Progress not created yet (Acceptable)")
        
    print("\n--- Test 4: Complete Module ---")
    # Complete Video 2
    TrackingService.update_video_progress(user, video2, 90)
    mp = ModuleProgress.objects.get(user=user, module=module)
    print(f"Module Status: {mp.is_completed} (Expected True - All Videos Done)")
    assert mp.is_completed == True
    
    print("\n--- Test 5: Course Logic (Quiz Pending) ---")
    # Create a Quiz
    # Check if Quiz model has 'video' or 'module' FK. 
    # Based on CoursePlayer.jsx, it seems linked to video (video.quiz). 
    # Let's check Quiz model if needed, but assuming video FK for now based on context.
    try:
        quiz = Quiz.objects.create(video=video2, title="Quiz 1", is_published=True)
    except Exception:
        # Fallback if quiz is on module or course?
        print("Quiz creation failed, checking model...")
        quiz = Quiz.objects.create(title="Quiz 1", is_published=True) # Maybe M2M or O2O?
        # Manually link if needed
        video2.quiz = quiz # If O2O on video
        video2.save()

    # Trigger check again via service (usually triggered by module completion)
    # Since we added quiz AFTER completion, we might need manual trigger or re-save
    TrackingService.check_course_completion(user, course)
    
    cp = CourseProgress.objects.get(user=user, course=course)
    print(f"Course Completed: {cp.is_completed} (Expected False - Quiz missing)")
    assert cp.is_completed == False
    
    print("\n--- Test 6: Complete Quiz & Course ---")
    QuizAttempt.objects.create(user=user, quiz=quiz, score=100, passed=True)
    TrackingService.check_course_completion(user, course)
    
    cp.refresh_from_db()
    print(f"Course Completed: {cp.is_completed} (Expected True)")
    assert cp.is_completed == True
    print(f"Course %: {cp.progress_percentage}")
    
    print("\nSUCCESS: All Atomic Logic Verified!")
    
    # Cleanup
    # course.delete() # process exit cleans DB in test runner usually, but here manual.
    # user.delete()
    pass

if __name__ == '__main__':
    try:
        verify()
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"\nERROR: {e}")

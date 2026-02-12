import os
import sys
import django
from django.test import RequestFactory
from rest_framework.request import Request

# Add the project root to the python path
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.courses.models import Video, Course, Module
from apps.quiz.models import Quiz
from apps.courses.serializers import VideoSerializer

def verify():
    print("Verifying Quiz Logic...")
    
    # Setup Data
    from django.contrib.auth import get_user_model
    User = get_user_model()
    user = User.objects.create_user(username='testuser_verify', password='password')
    course = Course.objects.create(title="Test Course", description="Test Desc", created_by=user)
    module = Module.objects.create(course=course, title="Test Module")
    video = Video.objects.create(module=module, title="Test Video", video_url="http://test.com")
    
    # Case 1: No Quiz
    print("\nCase 1: No Quiz")
    serializer = VideoSerializer(video)
    data = serializer.data
    print(f"has_quiz: {data['has_quiz']}")
    print(f"quiz: {data['quiz']}")
    assert data['has_quiz'] == False
    assert data['quiz'] == None
    
    # Case 2: Quiz Draft (Unpublished)
    print("\nCase 2: Quiz Draft")
    quiz = Quiz.objects.create(video=video, module=module, title="Test Quiz", description="")
    # Refresh video to clear cached prefetches if any (though we are creating fresh)
    serializer = VideoSerializer(video)
    data = serializer.data
    print(f"has_quiz: {data['has_quiz']}")
    print(f"quiz: {data['quiz']}")
    assert data['has_quiz'] == False
    assert data['quiz'] == None
    
    # Case 3: Quiz Published
    print("\nCase 3: Quiz Published")
    quiz.is_published = True
    quiz.save()
    serializer = VideoSerializer(video)
    data = serializer.data
    print(f"has_quiz: {data['has_quiz']}")
    print(f"quiz: {data['quiz']}")
    assert data['has_quiz'] == True
    assert data['quiz'] is not None
    assert data['quiz']['title'] == "Test Quiz"
    
    print("\nSUCCESS: Logic Verified!")
    
    # Cleanup
    course.delete()

if __name__ == '__main__':
    try:
        verify()
    except Exception as e:
        import traceback
        with open('error_log.txt', 'w') as f:
            traceback.print_exc(file=f)
            f.write(f"\nERROR DETAIL: {e}")
        print("Error details written to error_log.txt")

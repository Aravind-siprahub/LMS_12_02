from rest_framework import views, permissions, response
from apps.tracking.models import CourseCompletion, VideoProgress
from apps.courses.models import Course

class UserProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Stats
        courses_completed = CourseCompletion.objects.filter(user=user).count()
        videos_watched = VideoProgress.objects.filter(user=user, is_completed=True).count()
        total_courses = Course.objects.count()
        
        # Completions with Certificate Links
        completions = CourseCompletion.objects.filter(user=user).select_related('course')
        certificates = [{
            'course': c.course.title,
            'completed_at': c.completed_at,
            'download_url': request.build_absolute_uri(c.certificate_file.url) if c.certificate_file else None
        } for c in completions]

        return response.Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'bio': user.bio,
            'avatar': request.build_absolute_uri(user.avatar.url) if user.avatar else None,
            'xp': user.xp,
            'level': user.level,
            'streak': user.streak_days,
            'is_premium': user.is_premium,
            'certificates': certificates
        })

from rest_framework import status
from apps.users.models import User

class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        full_name = request.data.get('full_name', '')
        
        if not username or not email or not password:
            return response.Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)
            
        if User.objects.filter(username=username).exists():
             return response.Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=email).exists():
             return response.Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)

        # Split full name
        first_name, last_name = '', ''
        if full_name:
            parts = full_name.split(' ', 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ''

        try:
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role=User.Role.LEARNER
            )
            return response.Response({'message': 'Registration successful'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return response.Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

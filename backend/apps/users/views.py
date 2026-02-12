from rest_framework import views, permissions, response, status
from rest_framework import viewsets
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate

# Imports moved to local scope
from apps.courses.models import Course
from apps.users.models import User
from .serializers import UserSerializer


class UserProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from apps.tracking.models import CourseProgress, VideoProgress
        user = request.user

        courses_completed = CourseProgress.objects.filter(user=user, is_completed=True).count()
        videos_watched = VideoProgress.objects.filter(user=user, is_completed=True).count()
        total_courses = Course.objects.count()

        # Removed Certificate Logic as per requirements
        certificates = [] 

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
            'certificates': certificates,
            'stats': {
                'courses_completed': courses_completed,
                'videos_watched': videos_watched,
                'total_courses': total_courses
            }
        })


class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    ALLOWED_SIGNUP_ROLES = {User.Role.LEARNER, User.Role.MANAGER}

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        full_name = request.data.get('full_name', '')
        role = request.data.get('role', 'LEARNER').upper()

        if not username or not email or not password:
            return response.Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return response.Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=email).exists():
            return response.Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate password strength
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError as DjangoValidationError
        try:
            validate_password(password)
        except DjangoValidationError as e:
            return response.Response({'error': e.messages}, status=status.HTTP_400_BAD_REQUEST)

        if role not in self.ALLOWED_SIGNUP_ROLES:
            role = User.Role.LEARNER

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
                role=role
            )
            return response.Response({'message': 'Registration successful'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return response.Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class LoginView(views.APIView):
    """
    Secure login endpoint.
    - Accepts ONLY { username, password } in the body. Any 'role' field is IGNORED.
    - Checks the X-Login-Type header (optional):
        * If "Learner" → user.role must be LEARNER, else 403
        * If "Manager" → user.role must be MANAGER, else 403
        * If absent    → any role is accepted (e.g. admin login)
    - Returns JWT tokens with role baked into the payload.
    """
    permission_classes = [permissions.AllowAny]

    # Map header value → required DB role
    LOGIN_TYPE_MAP = {
        'LEARNER': User.Role.LEARNER,
        'MANAGER': User.Role.MANAGER,
    }

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return response.Response(
                {'detail': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(request, username=username, password=password)

        if user is None:
            return response.Response(
                {'detail': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # --- X-Login-Type enforcement ---
        login_type = request.headers.get('X-Login-Type', '').upper()
        if login_type and login_type in self.LOGIN_TYPE_MAP:
            required_role = self.LOGIN_TYPE_MAP[login_type]
            if user.role != required_role:
                label = login_type.title()
                return response.Response(
                    {'detail': f'Access denied: This login page is only for {label}s.'},
                    status=status.HTTP_403_FORBIDDEN
                )

        # Generate JWT with role in payload
        token = TokenObtainPairSerializer.get_token(user)
        token['role'] = user.role
        token['username'] = user.username

        return response.Response({
            'access': str(token.access_token),
            'refresh': str(token),
            'role': user.role,
        }, status=status.HTTP_200_OK)


class AdminUserViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer

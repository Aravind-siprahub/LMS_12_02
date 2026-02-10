from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from django.db.models import Q
import logging

logger = logging.getLogger(__name__)

User = get_user_model()

class EmailOrUsernameModelBackend(ModelBackend):
    """
    Authentication backend which allows users to authenticate using either their
    username or email address.
    """
    def authenticate(self, request, username=None, password=None, **kwargs):
        print(f"DEBUG: Authenticating... username={username}, password={password[:3]}***") # Print to console
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        
        try:
            # Check if the username identifier is an email or username
            user = User.objects.get(Q(username__iexact=username) | Q(email__iexact=username))
            print(f"DEBUG: User found: {user}")
        except User.DoesNotExist:
            print("DEBUG: User NOT found")
            return None
        except User.MultipleObjectsReturned:
            print("DEBUG: Multiple users found")
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            print("DEBUG: Password correct")
            return user
        
        print("DEBUG: Password incorrect")
        return None

import os
import django
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User

def create_admin():
    username = 'admin'
    password = 'password123'
    email = 'admin@example.com'
    
    try:
        if User.objects.filter(username=username).exists():
            user = User.objects.get(username=username)
            user.set_password(password)
            user.is_superuser = True
            user.is_staff = True
            user.save()
            print(f"Updated existing user '{username}' with password '{password}'")
        else:
            User.objects.create_superuser(username=username, email=email, password=password)
            print(f"Created new superuser '{username}' with password '{password}'")
    except Exception as e:
        print(f"Failed to create/update admin: {e}")

if __name__ == "__main__":
    create_admin()

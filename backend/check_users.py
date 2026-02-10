import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User

users = User.objects.all()
print(f"Total Users: {users.count()}")
for user in users:
    print(f"Username: {user.username} | Role: {user.role} | Active: {user.is_active}")

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

def reset_passwords():
    # Admin
    try:
        admin = User.objects.get(username='admin')
        admin.set_password('admin123')
        admin.save()
        print("Admin password reset to: admin123")
    except User.DoesNotExist:
        print("Admin user does not exist. Creating...")
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("Admin user created with: admin123")

    # Learner
    try:
        learner = User.objects.get(username='learner')
        learner.set_password('learner123')
        learner.save()
        print("Learner password reset to: learner123")
    except User.DoesNotExist:
        print("Learner user does not exist. Creating...")
        user = User.objects.create_user('learner', 'learner@example.com', 'learner123')
        user.role = 'LEARNER'
        user.save()
        print("Learner user created with: learner123")

if __name__ == '__main__':
    reset_passwords()

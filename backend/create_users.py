import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

def create_users():
    # Create or Get Admin
    if not User.objects.filter(username='admin').exists():
        print("Creating admin user...")
        user = User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("Admin user created.")
    else:
        print("Admin user exists. Resetting password...")
        user = User.objects.get(username='admin')
        user.set_password('admin123')
        user.save()
        print("Admin password reset to 'admin123'.")

    # Create or Get Learner
    if not User.objects.filter(username='learner').exists():
        print("Creating learner user...")
        learner = User.objects.create_user('learner', 'learner@example.com', 'learner123')
        learner.role = 'LEARNER'
        learner.save()
        print("Learner user created.")
    else:
        print("Learner user exists. Resetting password...")
        learner = User.objects.get(username='learner')
        learner.set_password('learner123')
        learner.role = 'LEARNER' 
        learner.save()
        print("Learner password reset to 'learner123'.")

if __name__ == '__main__':
    create_users()

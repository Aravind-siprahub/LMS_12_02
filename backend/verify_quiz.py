import os
import django

# Setup Django environment if running standalone (though shell implies it's ready)
# os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
# django.setup()

from apps.courses.models import Module, Course, Video, CourseCategory
from apps.quiz.services.ai_quiz_generator import generate_quiz_from_transcript
from apps.quiz.models import Quiz, Question
from django.contrib.auth import get_user_model

print("Starting Verification...")

User = get_user_model()
# Handle custom user model if needed, or fallback
try:
    u, _ = User.objects.get_or_create(username='testadmin', email='test@example.com')
except:
    # If custom user model has required fields
    u = User.objects.first()
    if not u:
        print("No user found, using dummy user for FKs")
        # Creating might fail if strict validation, but try:
        u = User.objects.create(username='testadmin', email='test@example.com', password='password')

print(f"User: {u}")

# Ensure category exists
cat, _ = CourseCategory.objects.get_or_create(name='Test Cat', defaults={'slug': 'test-cat'})

# Ensure course exists
c, _ = Course.objects.get_or_create(title='Test Course', defaults={'category': cat, 'created_by': u})

# Ensure module exists
m, _ = Module.objects.get_or_create(course=c, title='Test Module')

# Create video with transcript
v, created = Video.objects.get_or_create(
    module=m,
    title='Test AI Video',
    defaults={'transcript': 'Python is a high-level programming language. It is known for its readability.'}
)

if not created:
    v.transcript = 'Python is a high-level programming language. It is known for its readability.'
    v.save()

print(f"Video: {v.title}, Transcript: {v.transcript}")

# Generate quiz logic (mimicking admin action)
print("Generating quiz from transcript...")
data = generate_quiz_from_transcript(v.transcript)
print(f"Generated {len(data)} questions data.")

# Clear existing quizzes for this video to avoid duplicates for test
Quiz.objects.filter(video=v).delete()

# Save
quiz = Quiz.objects.create(video=v, module=v.module, title=f"Quiz: {v.title}")
qs = [
    Question(
        quiz=quiz,
        text=q['question'],
        option_a=q['option_a'],
        option_b=q['option_b'],
        option_c=q['option_c'],
        option_d=q['option_d'],
        correct_answer=q['correct_answer'],
        difficulty=q['difficulty'],
        order_index=i
    ) for i, q in enumerate(data)
]
Question.objects.bulk_create(qs)

print(f"Quiz created: {quiz}")
print(f"Questions in DB: {quiz.questions.count()}")
for q in quiz.questions.all():
    print(f"- {q.text} (Ans: {q.correct_answer})")

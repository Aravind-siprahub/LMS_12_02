from django.contrib import admin, messages
from nested_admin import NestedModelAdmin, NestedStackedInline
from .models import Course, Module, Video, Bookmark, CourseCategory
from apps.quiz.models import Quiz, Question
from apps.quiz.services.ai_quiz_generator import generate_quiz_from_transcript

class VideoInline(NestedStackedInline):
    model = Video
    extra = 1
    fk_name = 'module'
    fieldsets = (
        (None, {
            'fields': ('title', 'order_index')
        }),
        ('Video Source', {
            'fields': ('video_url', 'video_file', 'duration', 'transcript', 'description'),
            'description': "<strong>Option 1:</strong> Paste a YouTube URL.<br><strong>Option 2:</strong> Upload a video file."
        }),
    )

class QuizInline(NestedStackedInline):
    model = Quiz
    extra = 0
    fk_name = 'module'

class ModuleInline(NestedStackedInline):
    model = Module
    extra = 1
    inlines = [VideoInline, QuizInline]

@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Course)
class CourseAdmin(NestedModelAdmin):
    inlines = [ModuleInline]
    list_display = ['title', 'category', 'has_certificate', 'created_by', 'created_at']
    list_filter = ['category', 'has_certificate']
    fieldsets = (
        ('General', {
            'fields': ('title', 'category', 'description', 'created_by')
        }),
        ('Media', {
            'fields': ('thumbnail', 'video_url', 'promo_video'),
            'description': "Upload a thumbnail and add an intro video (URL or File)."
        }),
        ('Certificate Settings', {
            'fields': ('has_certificate', 'certificate_type', 'certificate_template'),
            'description': "Configure certificate generation. 'Auto Generate' creates a standard PDF. 'Upload Template' allows a custom background."
        }),
    )

@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    # Keep standard admin for Module too, just in case
    inlines = [VideoInline]
    list_display = ['title', 'course', 'order_index']
    list_filter = ['course']

@admin.register(Video)
class VideoAdmin(admin.ModelAdmin):
    list_display = ['title', 'module', 'video_url', 'order_index']
    list_filter = ['module__course']
    actions = ['generate_quiz_action']

    @admin.action(description='Generate Quiz with AI')
    def generate_quiz_action(self, request, queryset):
        count = 0
        for video in queryset:
            if not video.transcript:
                self.message_user(request, f"Skipped '{video.title}': No transcript available.", level=messages.WARNING)
                continue
            
            # Check if quiz already exists
            if video.quizzes.exists():
                 self.message_user(request, f"Skipped '{video.title}': Quiz already exists.", level=messages.WARNING)
                 continue

            try:
                questions_data = generate_quiz_from_transcript(video.transcript)
                
                if not questions_data:
                     self.message_user(request, f"Failed to generate questions for '{video.title}'.", level=messages.ERROR)
                     continue

                # Create Quiz
                quiz = Quiz.objects.create(
                    video=video,
                    module=video.module, # distinct from module quiz?
                    title=f"Quiz: {video.title}",
                    description="AI Generated Quiz"
                )

                # Create Questions
                questions = [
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
                    ) for i, q in enumerate(questions_data)
                ]
                Question.objects.bulk_create(questions)
                count += 1
            except Exception as e:
                self.message_user(request, f"Error generating quiz for '{video.title}': {str(e)}", level=messages.ERROR)

        self.message_user(request, f"Successfully created quizzes for {count} videos.", level=messages.SUCCESS)

@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'created_at']

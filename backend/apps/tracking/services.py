from django.utils import timezone
from .models import VideoProgress, ModuleProgress, CourseProgress

class TrackingService:
    @staticmethod
    def update_video_progress(user, video, timestamp):
        """
        Updates video progress using 80% rule.
        Triggers Module check if video is completed.
        """
        progress, created = VideoProgress.objects.get_or_create(user=user, video=video)
        
        # 1. Monotonic Update for Max Watched
        if timestamp > progress.max_watched_timestamp:
             progress.max_watched_timestamp = timestamp

        # 2. Always update last watched (for resume)
        progress.last_watched_timestamp = timestamp

        # 3. Calculate Percentage
        duration = video.duration.total_seconds() if video.duration else 0
        if duration > 0:
            progress.watch_percentage = (progress.max_watched_timestamp / duration) * 100
        
        # 4. Strict 80% Completion Rule
        if not progress.is_completed and progress.watch_percentage >= 80.0:
            progress.is_completed = True
            progress.save()
            # Trigger Cascade
            TrackingService.check_module_completion(user, video.module)
        else:
            progress.save()
            
        return progress

    @staticmethod
    def check_module_completion(user, module):
        """
        Checks if ALL videos in module are completed.
        Triggers Course check if module is completed.
        """
        # 1. Get all video IDs in module
        video_ids = module.videos.values_list('id', flat=True)
        total_videos = len(video_ids)
        
        # 2. Count completed videos
        completed_count = VideoProgress.objects.filter(
            user=user, 
            video__id__in=video_ids, 
            is_completed=True
        ).count()
        
        is_complete = (completed_count == total_videos) and (total_videos > 0)
        
        # 3. Update/Create ModuleProgress
        mod_progress, _ = ModuleProgress.objects.get_or_create(user=user, module=module)
        if is_complete and not mod_progress.is_completed:
            mod_progress.is_completed = True
            mod_progress.completed_at = timezone.now()
            mod_progress.save()
            # Trigger Cascade
            TrackingService.check_course_completion(user, module.course)
        elif not is_complete and mod_progress.is_completed:
             # Regression (optional, but good for consistency)
             mod_progress.is_completed = False
             mod_progress.save()
             # We might need to un-complete course too, but let's keep it simple for now
        
        return mod_progress

    @staticmethod
    def check_course_completion(user, course):
        """
        Checks if ALL modules are completed AND Quiz is passed.
        Updates CourseProgress.
        """
        # 1. Modules Check
        module_ids = course.modules.values_list('id', flat=True)
        total_modules = len(module_ids)
        
        completed_modules = ModuleProgress.objects.filter(
            user=user, 
            module__id__in=module_ids, 
            is_completed=True
        ).count()
        
        modules_done = (completed_modules == total_modules) and (total_modules > 0)
        
        # 2. Quiz Check (Mandatory)
        # We need to find the quiz for the course. 
        # Quizzes are linked to Videos.
        # We need to check if *all* published quizzes in the course are passed.
        
        from apps.quiz.models import Quiz, QuizAttempt
        
        # Get all published quizzes in this course
        # Quiz -> Video -> Module -> Course
        course_quizzes = Quiz.objects.filter(video__module__course=course, is_published=True)
        total_quizzes = course_quizzes.count()
        
        passed_quizzes = 0
        if total_quizzes > 0:
            # Count how many distinct quizzes the user has passed
            passed_quizzes = QuizAttempt.objects.filter(
                user=user,
                quiz__in=course_quizzes,
                passed=True
            ).values('quiz').distinct().count()
            
        quizzes_done = (passed_quizzes == total_quizzes)
        
        # 3. Calculate Global Course Percentage
        # Simple Logic: (Modules Done + Quizzes Done) / (Total Modules + Total Quizzes)
        # Or just use Modules % for visual if Quizzes are small part.
        # Let's use Component based %
        
        total_components = total_modules + total_quizzes
        completed_components = completed_modules + passed_quizzes
        
        progress_pct = 0.0
        if total_components > 0:
            progress_pct = (completed_components / total_components) * 100
            
        is_course_complete = modules_done and quizzes_done
        
        # 4. Update CourseProgress
        course_progress, _ = CourseProgress.objects.get_or_create(user=user, course=course)
        course_progress.progress_percentage = min(progress_pct, 100.0)
        
        if is_course_complete and not course_progress.is_completed:
            course_progress.is_completed = True
            course_progress.completed_at = timezone.now()
            course_progress.save()
        elif not is_course_complete:
            course_progress.is_completed = False
            course_progress.save()
            
        return course_progress

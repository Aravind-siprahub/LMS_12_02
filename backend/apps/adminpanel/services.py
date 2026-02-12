from django.utils import timezone
from datetime import timedelta
from django.db.models import Count, Q
from apps.users.models import User
from apps.courses.models import Course
# Imports moved to local scope

class AdminDashboardService:
    @staticmethod
    def get_overview_metrics():
        now = timezone.now()
        last_7_days = now - timedelta(days=7)

        # Basic counts
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        total_courses = Course.objects.count()
        
        # New signups in last 7 days
        new_signups = User.objects.filter(date_joined__gte=last_7_days).count()

        # Completion Rate Calculation
        from apps.tracking.models import CourseProgress
        total_enrollments = User.objects.filter(role='LEARNER').count() * total_courses
        total_completions = CourseProgress.objects.filter(is_completed=True).count()
        
        completion_rate = 0
        if total_enrollments > 0:
            completion_rate = round((total_completions / total_enrollments) * 100, 1)

        return {
            'total_users': total_users,
            'active_users': active_users,
            'total_courses': total_courses,
            'new_signups': new_signups,
            'completion_rate': completion_rate,
        }

    @staticmethod
    def get_recent_activity(limit=5):
        # For now, just return recent signups. Can be expanded to include enrollments/completions.
        return User.objects.order_by('-date_joined')[:limit]

    @staticmethod
    def get_learner_progress_report():
        """
        Generates a comprehensive progress report for all learners.
        Optimized to avoid N+1 queries by fetching data in bulk and processing in Python.
        """
        # 1. Map Courses: {id: {title, total_items, video_ids: set, quiz_ids: set}}
        courses = Course.objects.prefetch_related('modules__videos', 'modules__quizzes').all()
        course_map = {}
        for c in courses:
            v_ids = set()
            q_ids = set()
            for m in c.modules.all():
                for v in m.videos.all(): v_ids.add(v.id)
                for q in m.quizzes.all(): q_ids.add(q.id)
            course_map[c.id] = {
                'title': c.title,
                'video_ids': v_ids,
                'quiz_ids': q_ids,
                'total_items': len(v_ids) + len(q_ids)
            }

        # 2. Fetch Learners with all relevant progress data prefetched
        from apps.tracking.models import CourseProgress
        learners = User.objects.filter(role='LEARNER').prefetch_related(
            'video_progress', 
            'quiz_attempts',
            'course_progress'
        )

        report = []
        
        for user in learners:
            # Create efficient lookup sets for this user
            user_videos = {vp.video_id: vp.is_completed for vp in user.video_progress.all()}
            
            # Quiz Attempts: passed quizzes
            user_passed_quizzes_memory = set(
                q.quiz_id for q in user.quiz_attempts.all() if q.passed
            )
            
            # Course Completions (DB record)
            existing_completions = set(
                c.course_id for c in user.course_progress.all() if c.is_completed
            )
            
            user_courses_data = []
            enrolled_count = 0
            completed_count = 0
            total_progress_sum = 0
            
            for c_id, c_data in course_map.items():
                c_v_ids = c_data['video_ids']
                c_q_ids = c_data['quiz_ids']
                
                touched_videos = c_v_ids.intersection(user_videos.keys())
                touched_quizzes = c_q_ids.intersection(user_passed_quizzes_memory)
                
                has_interaction = bool(touched_videos or touched_quizzes)
                
                if has_interaction:
                    enrolled_count += 1
                    
                    # Calculate Progress
                    completed_videos = [vid for vid in touched_videos if user_videos[vid]]
                    num_completed_videos = len(completed_videos)
                    num_passed_quizzes = len(touched_quizzes)
                    
                    items_done = num_completed_videos + num_passed_quizzes
                    total_items = c_data['total_items']
                    
                    progress_pct = 0
                    if total_items > 0:
                        progress_pct = int((items_done / total_items) * 100)
                    
                    is_completed = (progress_pct == 100)
                    
                    # Auto-update DB if 100% but not in table
                    if is_completed and c_id not in existing_completions:
                        CourseProgress.objects.update_or_create(
                            user=user, course_id=c_id,
                            defaults={'is_completed': True, 'progress_percentage': 100.0, 'completed_at': timezone.now()}
                        )
                        existing_completions.add(c_id)
                        
                    # Sync state if DB says completed
                    if c_id in existing_completions:
                        is_completed = True
                        progress_pct = 100
                        completed_count += 1
                        
                    total_progress_sum += progress_pct
                    
                    user_courses_data.append({
                        "course_id": c_id,
                        "title": c_data['title'],
                        "progress": progress_pct,
                        "is_completed": is_completed
                    })
            
            avg_progress = 0
            if enrolled_count > 0:
                avg_progress = int(total_progress_sum / enrolled_count)
                
            report.append({
                "id": user.id,
                "name": f"{user.first_name} {user.last_name}".strip() or user.username,
                "email": user.email,
                "enrolled": enrolled_count,
                "completed": completed_count,
                "progress": avg_progress,
                "courses": user_courses_data
            })
            
        return report

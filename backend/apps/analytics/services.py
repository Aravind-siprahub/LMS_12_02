from django.db.models import Count, Max, F, Q, Case, When, Value, CharField, FloatField, IntegerField
from django.utils import timezone
from datetime import timedelta
import csv
from django.http import HttpResponse

from apps.users.models import User
from apps.courses.models import Course, Video
from apps.tracking.models import VideoProgress, CourseCompletion

class AnalyticsService:
    @staticmethod
    def get_overview_stats():
        """
        Computes high-level overview stats for the Admin Dashboard.
        1. Active Learners (count of users with status='Active' or 'Idle' in last 7 days)
        2. Completion Rate (%)
        3. Total Courses
        4. New Signups (Last 7 Days)
        5. Recent Student Activity
        """
        now = timezone.now()
        seven_days_ago = now - timedelta(days=7)
        
        # 1. New Signups
        new_signups = User.objects.filter(role=User.Role.LEARNER, date_joined__gte=seven_days_ago).count()
        
        # 2. Total Courses
        total_courses = Course.objects.count()
        
        # 3. Active Learners (Users who have logged in or watched a video in last 7 days)
        # We can reuse the logic: last_video_activity or last_login >= 7 days ago
        active_learners_count = User.objects.filter(
            role=User.Role.LEARNER
        ).annotate(
            last_vid=Max('video_progress__updated_at')
        ).filter(
            Q(last_login__gte=seven_days_ago) | Q(last_vid__gte=seven_days_ago)
        ).count()

        # 4. Completion Rate
        # Formula: (Total Course Completions / Total Course Enrollments) * 100
        # Accessing 'enrollments' table would be ideal, but for now we define enrollment as having >=1 VideoProgress
        total_completions = CourseCompletion.objects.count()
        
        # Count distinct user-course pairs in VideoProgress as "Enrollments"
        total_enrollments = VideoProgress.objects.values('user', 'video__module__course').distinct().count()
        
        completion_rate = 0.0
        if total_enrollments > 0:
            completion_rate = (total_completions / total_enrollments) * 100
            
        # 5. Recent Student Activity
        recent_users = User.objects.filter(role=User.Role.LEARNER).order_by('-date_joined')[:5]
        recent_activity_data = []
        for u in recent_users:
            recent_activity_data.append({
                "name": u.username,
                "email": u.email,
                "joined_at": u.date_joined,
                "status": "New" # Simple status for now
            })
            
        return {
            "active_learners": active_learners_count,
            "completion_rate": round(min(completion_rate, 100.0), 1),
            "total_courses": total_courses,
            "new_signups": new_signups,
            "recent_activity": recent_activity_data
        }

    @staticmethod
    def get_learner_activity_data():
        """
        Computes high-level activity status for all learners.
        Returns a list of dicts.
        """
        # 1. Pre-calculate Course Video Counts to avoid N+1 queries
        # Map: {course_id: total_videos}
        course_video_counts = dict(
            Video.objects.values('module__course_id')
            .annotate(count=Count('id'))
            .values_list('module__course_id', 'count')
        )

        # 2. Fetch Learners with annotations
        # We need:
        # - Enrolled count (Distinct courses in VideoProgress)
        # - Completed courses count (CourseCompletion objects)
        # - Last activity (Max of VideoProgress.updated_at)
        
        learners = User.objects.all().annotate(
            completed_courses_count=Count('course_completions', distinct=True),
            last_video_activity=Max('video_progress__updated_at')
        ).prefetch_related('video_progress', 'video_progress__video', 'video_progress__video__module__course')

        data = []
        now = timezone.now()
        
        for user in learners:
            # Determine Last Active Timestamp
            # Prioritize granular video activity, fallback to user.last_activity_date or date_joined
            last_active = user.last_video_activity or user.last_activity_date
             # Ensure last_active is timezone-aware if it's a naive datetime (unlikely with Django defaults but safe)
            
            # Status Calculation
            status = "Inactive"
            if last_active:
                # If last_active is date only, convert to datetime for comparison
                if not isinstance(last_active, timezone.datetime):
                     # fallback if it's just date
                     pass 
                
                delta_days = (now - last_active).days
                if delta_days < 7:
                    status = "Active"
                elif 7 <= delta_days <= 14:
                    status = "Idle"
                else:
                    status = "Inactive"
            else:
                status = "Inactive"

            # Enrolled Courses & Overall Progress
            # We derive "Enrolled" from having ANY progress in a course
            # This is slightly expensive in Python but safe for aggregation complexity
            user_progress_qs = user.video_progress.all()
            enrolled_course_ids = set()
            total_progress_sum = 0
            
            # Group progress by course in memory
            course_map = {} # {course_id: {completed: 0}}
            
            for vp in user_progress_qs:
                cid = vp.video.module.course_id
                enrolled_course_ids.add(cid)
                if cid not in course_map:
                    course_map[cid] = {'completed_videos': 0}
                if vp.is_completed:
                    course_map[cid]['completed_videos'] += 1
            
            for cid, stats in course_map.items():
                total_videos = course_video_counts.get(cid, 0)
                if total_videos > 0:
                    p = (stats['completed_videos'] / total_videos) * 100
                    total_progress_sum += min(p, 100.0)
            
            enrolled_count = len(enrolled_course_ids)
            avg_progress = (total_progress_sum / enrolled_count) if enrolled_count > 0 else 0.0

            data.append({
                "id": user.id,
                "name": user.username,
                "email": user.email,
                "role": user.role, # Added Role
                "status": status,
                "enrolled": enrolled_count,
                "completed": user.completed_courses_count,
                "overall_progress": round(avg_progress, 1),
                "last_active": last_active
            })
            
        return data

    @staticmethod
    def get_learner_progress_detail(user_id=None, course_id=None):
        """
        Returns granular progress per User per Course.
        """
        # Get all distinct User-Course pairs that have progress
        # Since VideoProgress is the source of truth for "Started"
        
        # We need to list: User | Course | Progress % | Status | Last Active
        
        queryset = VideoProgress.objects.all().select_related('user', 'video__module__course')
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if course_id:
            queryset = queryset.filter(video__module__course_id=course_id)
            
        # Group by User + Course
        # We can't strictly use .values().annotate() easily for "Progress %" because
        # we need (Count(is_completed=True) / Total_Videos_In_Course) * 100
        
        # Strategy:
        # 1. Fetch total video counts per course
        course_video_counts = dict(
            Video.objects.values('module__course_id')
            .annotate(count=Count('id'))
            .values_list('module__course_id', 'count')
        )
        
        # 2. Aggregate User-Course stats
        # We need to iterate carefully. 
        # Let's fetch the raw progress rows and aggregate in Python 
        # (Assuming dataset < 10k rows for now. If larger, we need SQL View).
        
        grouped_data = {} # Key: (user_id, course_id)
        
        for vp in queryset:
            key = (vp.user, vp.video.module.course)
            if key not in grouped_data:
                grouped_data[key] = {
                    'completed_videos': 0,
                    'last_updated': vp.updated_at
                }
            
            if vp.is_completed:
                grouped_data[key]['completed_videos'] += 1
            
            if vp.updated_at > grouped_data[key]['last_updated']:
                grouped_data[key]['last_updated'] = vp.updated_at
                
        # 3. Format result
        results = []
        now = timezone.now()
        
        for (user, course), stats in grouped_data.items():
            total_videos = course_video_counts.get(course.id, 0)
            progress_pct = 0.0
            if total_videos > 0:
                progress_pct = (stats['completed_videos'] / total_videos) * 100
            
            # Determine Status per course
            # If last activity on this course was < 7 days ago -> Active
            last_active = stats['last_updated']
            delta_days = (now - last_active).days
            status = "Inactive"
            if delta_days < 7: status = "Active"
            elif delta_days <= 14: status = "Idle"
            
            results.append({
                "user": user.username,
                "email": user.email, # Keeping email for usefulness
                "course": course.title,
                "progress": round(min(progress_pct, 100.0), 1),
                "completed": stats['completed_videos'],
                "enrolled": total_videos, # "Enrolled" contextually meaning Total Videos in Course here
                "status": status,
                "last_active": last_active
            })
            
        return results

    @staticmethod
    def generate_csv_export():
        """
        Generates CSV of the Detailed Progress view.
        """
        data = AnalyticsService.get_learner_progress_detail()
        
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="dashboard_export.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['Learner', 'Email', 'Course', 'Progress (%)', 'Status', 'Last Active'])
        
        for row in data:
            writer.writerow([
                row['user_name'],
                row['email'],
                row['course_title'],
                f"{row['progress']}%",
                row['status'],
                row['last_active'].strftime("%Y-%m-%d %H:%M:%S") if row['last_active'] else "Never"
            ])
            
        return response

from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import VideoProgress, Note, CourseCompletion
from apps.gamification.models import DailyStudyLog
from django.conf import settings
from utils.mongo import get_learning_collection, get_daily_stats_collection
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

from .utils import check_and_award_certificate

@receiver(post_save, sender=VideoProgress)
def sync_video_progress_to_mongo(sender, instance, created, **kwargs):
    # Check for course completion whenever a video is updated
    if instance.is_completed:
        course = instance.video.module.course
        check_and_award_certificate(instance.user, course)

    try:
        if not settings.MONGO_URI: return
        collection = get_learning_collection()
        if collection is None:
            return

        activity = {
            "user_id": instance.user.id,
            "course_id": instance.video.module.course.id,
            "module_id": instance.video.module.id,
            "activity_type": "video_watch",
            "metadata": {
                "video_id": instance.video.id,
                "video_title": instance.video.title,
                "duration_watched": instance.last_watched_timestamp,
                "is_completed": instance.is_completed
            },
            "xp_earned": 10 if instance.is_completed else 0,
            "created_at": datetime.utcnow()
        }
        
        collection.insert_one(activity)
        logger.info(f"Synced video progress for user {instance.user.username} to MongoDB")

    except Exception as e:
        logger.error(f"Failed to sync to MongoDB: {e}")

@receiver(post_save, sender=DailyStudyLog)
def sync_daily_stats_to_mongo(sender, instance, **kwargs):
    try:
        if not settings.MONGO_URI: return
        collection = get_daily_stats_collection()
        if collection is None:
            return

        stats = {
            "user_id": instance.user.id,
            "date": instance.date.strftime("%Y-%m-%d"),
            "total_xp": instance.xp_earned,
            "study_time_seconds": instance.study_seconds,
            "last_activity_time": datetime.utcnow()
        }

        # Upsert
        collection.update_one(
            {"user_id": instance.user.id, "date": stats["date"]},
            {"$set": stats},
            upsert=True
        )
    except Exception as e:
        logger.error(f"Failed to sync daily stats to MongoDB: {e}")

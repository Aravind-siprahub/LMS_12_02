from .mongo import get_db
from datetime import datetime

def log_learning_event(user_id, event_type, resource_id=None, course_id=None, metadata=None):
    """
    Logs a high-volume learning event to MongoDB.
    
    Args:
        user_id (int): ID of the user.
        event_type (str): Type of event (e.g., 'video_heartbeat', 'quiz_submit').
        resource_id (str/int): ID of the resource (video_id, quiz_id).
        course_id (int): ID of the course.
        metadata (dict): Additional context (playback_rate, position, browser).
    """
    try:
        db = get_db()
        if db is None:
            return

        collection = db['learning_events']
        
        event = {
            "user_id": user_id,
            "event_type": event_type,
            "resource_id": resource_id,
            "course_id": course_id,
            "timestamp": datetime.utcnow(),
            "metadata": metadata or {}
        }
        
        # Fire and forget (in a real app, use Celery)
        # For this MVP, direct insert is fine as Mongo is fast
        collection.insert_one(event)
    except Exception as e:
        print(f"Failed to log event: {e}")

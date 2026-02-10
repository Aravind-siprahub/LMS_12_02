from pymongo import MongoClient
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

class MongoDBClient:
    _instance = None

    @classmethod
    def get_db(cls):
        if cls._instance is None:
            try:
                client = MongoClient(settings.MONGO_URI, serverSelectionTimeoutMS=5000)
                # Verify connection
                client.server_info()
                cls._instance = client[settings.MONGO_DB_NAME]
                logger.info("✅ Connected to MongoDB")
            except Exception as e:
                logger.error(f"❌ Could not connect to MongoDB: {e}")
                return None
        return cls._instance

def get_learning_collection():
    db = MongoDBClient.get_db()
    return db.learning_activities if db is not None else None

def get_daily_stats_collection():
    db = MongoDBClient.get_db()
    return db.daily_stats if db is not None else None

def get_db():
    return MongoDBClient.get_db()

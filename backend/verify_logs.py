import os
import django
import sys
from datetime import datetime

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from utils.mongo import get_learning_collection, get_db

def verify_logs():
    db = get_db()
    if db is None:
        print("❌ MongoDB not connected")
        return

    collection = db['learning_events']
    count = collection.count_documents({})
    print(f"📊 Total Learning Events: {count}")

    # Fetch latest
    latest = collection.find_one(sort=[('timestamp', -1)])
    if latest:
        print(f"✅ Latest Event: {latest}")
    else:
        print("⚠️ No events found. Try playing a video!")

if __name__ == "__main__":
    verify_logs()

import requests
import time
import json

# Configuration
BASE_URL = "http://127.0.0.1:8000/api"
LOGIN_URL = f"{BASE_URL}/auth/login/"
HEARTBEAT_URL = f"{BASE_URL}/tracking/update/"

# User Credentials (Ensure this user exists)
USERNAME = "admin"
PASSWORD = "password123"

def simulate_watch():
    # 1. Login
    print(f"Logging in as {USERNAME}...")
    try:
        resp = requests.post(LOGIN_URL, json={"username": USERNAME, "password": PASSWORD})
        if resp.status_code != 200:
            print(f"Login failed: {resp.text}")
            return
        token = resp.json()['access']
        headers = {"Authorization": f"Bearer {token}"}
        print("Login successful")
    except Exception as e:
        print(f"Connection failed: {e}")
        return

    # 2. Simulate Heartbeats
    # Assumption: Video ID 1 exists (from previous setup)
    video_id = 1 
    print(f"Simulating watch for Video {video_id}...")

    for i in range(4): # 0s, 10s, 20s, 30s
        timestamp = i * 10
        print(f"Sending heartbeat: {timestamp}s...")
        
        payload = {
            "video": video_id,
            "last_watched_timestamp": timestamp
        }
        
        resp = requests.post(HEARTBEAT_URL, json=payload, headers=headers)
        if resp.status_code == 200:
            print(f"   Heartbeat accepted. Status: {resp.json().get('status')}")
        else:
            print(f"   Heartbeat failed: {resp.status_code} - {resp.text}")
        
        if i < 3:
            time.sleep(2) # Speed up simulation (don't wait full 10s for test)

if __name__ == "__main__":
    simulate_watch()

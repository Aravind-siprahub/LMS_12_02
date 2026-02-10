# 🚀 InsightEd Deployment Guide

Ready to take your Learning Tracker from `localhost` to the world? Follow this guide to deploy your polished application.

---

## 🏗️ 1. Prepare for Production

### Backend Settings (`backend/config/settings.py`)
Ensure these settings are configured via Environment Variables in production:
*   `DEBUG`: set to `False`
*   `ALLOWED_HOSTS`: Add your domain (e.g., `['insighted.railway.app']`)
*   `CORS_ALLOWED_ORIGINS`: Add your frontend domain.

### Frontend Build (`frontend/`)
To create a production build of your React app:
```bash
cd frontend
npm run build
```
This generates a `dist/` folder with static files.

---

## 🐳 2. Docker Deployment (Recommended)

Create a `Dockerfile` in the root directory:

```dockerfile
# Build Frontend
FROM node:18-alpine as frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Build Backend
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install gunicorn

COPY backend/ ./backend
COPY --from=frontend-build /app/frontend/dist ./backend/static

WORKDIR /app/backend
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
```

---

## ☁️ 3. Deploy to Railway / Render

### Option A: Railway (Easiest)
1.  Push your code to GitHub.
2.  Login to [Railway.app](https://railway.app/).
3.  Click "New Project" -> "Deploy from GitHub repo".
4.  Add a **PostgreSQL Database** plugin.
5.  Set Environment Variables:
    *   `SECRET_KEY`: (Generate a long random string)
    *   `DATABASE_URL`: (Railway provides this automatically)
    *   `DEBUG`: `False`

### Option B: Render (Free Tier)
1.  Create a **Web Service** on [Render.com](https://render.com/).
2.  Connect your repo.
3.  Build Command: `pip install -r backend/requirements.txt && cd frontend && npm install && npm run build`
4.  Start Command: `cd backend && gunicorn config.wsgi:application`

---

## 🛡️ 4. Post-Deployment Checklist
1.  **Run Migrations:**
    *   Railway: Open the localized shell and run `python manage.py migrate`.
2.  **Create Superuser:**
    *   Run `python manage.py createsuperuser` to access your new Admin Panel.
3.  **Collect Static:**
    *   Run `python manage.py collectstatic` if styles are missing.

---

## 🍃 5. MongoDB Integration (Future)
When you're ready for analytics:
1.  Create a free cluster on **MongoDB Atlas**.
2.  Add `MONGO_URI` to your deployment environment variables.
3.  Uncomment your MongoDB connection code in `backend/settings.py`.

Good luck! 🚀

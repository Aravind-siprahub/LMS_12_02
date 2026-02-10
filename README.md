# Lightweight Learning Tracker (LLT)

A comprehensive internal training platform for managing courses, tracking progress, and certifying employees.

## 🚀 Quick Start

### 1. Prerequisites
-   Python 3.10+
-   Node.js 16+

### 2. Backend Setup (Django)
Open a terminal in the `backend` folder:
```bash
cd backend
# Activate virtual environment (Windows)
venv\Scripts\activate
# Install dependencies
pip install -r requirements.txt
# Run migrations
python manage.py migrate
# Start Server
python manage.py runserver
```
> The backend will run at **http://127.0.0.1:8000/**.
> - **Admin**: [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) (User: `admin`, Pass: `admin`)
> - **API**: [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/)

### 3. Frontend Setup (React)
Open a **new** terminal in the `frontend` folder:
```bash
cd frontend
# Install dependencies
npm install
# Start Dev Server
npm run dev
```
> The frontend will run at **http://localhost:5173/**.

## ✨ Features
-   **User Dashboard**: View enrolled courses and progress.
-   **Course Player**: Watch videos, take notes, and complete quizzes.
-   **Certificates**: Auto-generated PDF certificates.
-   **Profile**: Track your learning stats.

## 🛠️ Troubleshooting
-   **Backend 404**: Ensure you are accessing `http://127.0.0.1:8000/` (Root) or `/admin`.
-   **Frontend Error**: Ensure the backend is running *at the same time*.
-   **Database**: If missing data, run `python manage.py migrate`.

For a detailed walkthrough, see [walkthrough.md](./walkthrough.md).

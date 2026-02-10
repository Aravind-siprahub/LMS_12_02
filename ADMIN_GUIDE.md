# 🛡️ InsightEd Admin Guide

## 1. Accessing the Admin Portal
The **Admin Panel** is the control center for InsightEd. Use it to create users, manage courses, and view system data.

- **URL:** [http://localhost:8000/admin/](http://localhost:8000/admin/)
- **Default Admin User:** `admin`
- **Default Password:** `admin123`

---

## 2. Managing Users (Adding Accounts)
Since InsightEd is an internal tool, users cannot sign up themselves. You must create accounts for them.

### How to Create a New User:
1.  Log in to the [Admin Portal](http://localhost:8000/admin/).
2.  Under the **Users** section, click **+ Add** next to "Users".
3.  **Step 1:** Enter the **Username** and **Password**. Click **Save and continue editing**.
    > *Note: Share this credential with the employee securely.*
4.  **Step 2 (Important):** Configure the user details:
    - **Personal Info:** Add First Name, Last Name, and Email.
    - **Role:** Scroll to the "Role" section and select:
        - `Learner`: For regular employees taking courses.
        - `Admin`: For system managers.
    - **Permissions:**
        - If making an **Admin**, check the **"Staff status"** and **"Superuser status"** boxes.
        - For **Learners**, leave these unchecked.
5.  Click **Save**.

The user can now log in to the main application using the username and password you created.

---

## 3. Resetting Passwords
If a user forgets their password:
1.  Find the user in the **Users** list.
2.  Click their **Username**.
3.  In the "Password" field, click the link that says **"this form"** (e.g., "Raw passwords are not stored... change the password using **this form**").
4.  Enter the new password twice and click **Change Password**.

---

## 4. Managing Content
You can also manage courses from here:
- **Courses:** Create new courses, set titles, thumbnails, and descriptions.
- **Modules:** Add modules to courses.
- **Videos/Quizzes:** Add content to modules.

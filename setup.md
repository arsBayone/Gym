# 🏋️ GYM Management System - Complete Setup Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Firebase Configuration](#firebase-configuration)
4. [Local Development Setup](#local-development-setup)
5. [Environment Configuration](#environment-configuration)
6. [Database Setup](#database-setup)
7. [Running the Application](#running-the-application)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

Before starting, ensure you have the following installed:

### Required Software
- **Web Browser** (Chrome, Firefox, or Edge - latest version)
- **Text Editor/IDE** 
  - VS Code (Recommended) - [Download](https://code.visualstudio.com/)
  - OR Sublime Text / Atom / WebStorm
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)

### Required Accounts
- **GitHub Account** - [Sign up](https://github.com/)
- **Firebase Account** (Google Account) - [Sign up](https://firebase.google.com/)

### Verify Installations
```bash
# Check Node.js version
node --version
# Output: v14.x.x or higher

# Check npm version
npm --version
# Output: 6.x.x or higher

# Check Git version
git --version
# Output: git version 2.x.x
```

---

## 📁 Project Setup

### Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com/)
2. Click on **"New Repository"**
3. Fill in details:
   - **Repository name:** `gym-management-system`
   - **Description:** "A web-based gym management system for digitizing receipts and managing members"
   - **Visibility:** ✅ Public (Required for internship)
   - **Initialize with:** ✅ Add a README file
   - **Add .gitignore:** None (we'll create custom)
4. Click **"Create Repository"**

### Step 2: Clone Repository to Local Machine

```bash
# Open terminal/command prompt
# Navigate to your desired location
cd Desktop

# Clone the repository (replace YOUR_USERNAME)
git clone https://github.com/YOUR_USERNAME/gym-management-system.git

# Navigate into project folder
cd gym-management-system
```

### Step 3: Create Project Structure

```bash
# Create folder structure
mkdir -p admin member css js assets/images

# Create HTML files
touch index.html
touch admin/dashboard.html admin/members.html admin/bills.html
touch member/dashboard.html member/receipts.html

# Create CSS files
touch css/style.css css/admin.css css/member.css

# Create JavaScript files
touch js/firebase-config.js js/auth.js js/admin.js js/member.js js/logger.js

# Create configuration files
touch .gitignore README.md
```

**Your structure should look like:**
```
gym-management-system/
├── admin/
│   ├── dashboard.html
│   ├── members.html
│   └── bills.html
├── member/
│   ├── dashboard.html
│   └── receipts.html
├── css/
│   ├── style.css
│   ├── admin.css
│   └── member.css
├── js/
│   ├── firebase-config.js
│   ├── auth.js
│   ├── admin.js
│   ├── member.js
│   └── logger.js
├── assets/
│   └── images/
├── .gitignore
├── index.html
└── README.md
```

### Step 4: Create .gitignore File

Create `.gitignore` file with the following content:

```gitignore
# Firebase
.firebase/
firebase-debug.log
firestore-debug.log

# Environment variables
.env
.env.local

# Node modules (if using any build tools)
node_modules/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Build files
dist/
build/

# Temporary files
*.tmp
temp/
```

---

## 🔥 Firebase Configuration

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add Project"** or **"Create a Project"**
3. Enter project name: `gym-management-system`
4. Click **Continue**
5. Disable Google Analytics (not needed for this project)
6. Click **Create Project**
7. Wait for setup to complete
8. Click **Continue**

### Step 2: Register Web App

1. In Firebase Console, click on **Web icon (</>) **
2. Register app:
   - **App nickname:** `GYM Management Web App`
   - ❌ Don't check "Also set up Firebase Hosting"
3. Click **Register App**
4. **IMPORTANT:** Copy the Firebase configuration code
5. Click **Continue to Console**

**Your Firebase Config will look like:**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "gym-management-xxxx.firebaseapp.com",
  projectId: "gym-management-xxxx",
  storageBucket: "gym-management-xxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:xxxxxxxxxxxxx"
};
```

### Step 3: Enable Authentication

1. In Firebase Console sidebar, click **"Authentication"**
2. Click **"Get Started"**
3. Go to **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Enable **Email/Password** (toggle ON)
6. Click **Save**

### Step 4: Setup Firestore Database

1. In Firebase Console sidebar, click **"Firestore Database"**
2. Click **"Create Database"**
3. Select **"Start in production mode"** (we'll add rules later)
4. Click **Next**
5. Choose location (closest to your region):
   - For India: `asia-south1`
   - Click **Enable**

### Step 5: Configure Firestore Security Rules

1. In Firestore Database, go to **"Rules"** tab
2. Replace default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Members collection
    match /members/{memberId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Bills collection
    match /bills/{billId} {
      allow read: if isSignedIn() && 
                    (isAdmin() || resource.data.memberId == request.auth.uid);
      allow write: if isAdmin();
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isSignedIn() && 
                    (isAdmin() || resource.data.memberId == request.auth.uid || 
                     resource.data.memberId == 'all');
      allow write: if isAdmin();
    }
    
    // Logs collection
    match /logs/{logId} {
      allow read: if isAdmin();
      allow write: if isSignedIn();
    }
  }
}
```

3. Click **Publish**

### Step 6: Setup Firebase Storage (Optional - for receipts)

1. In Firebase Console sidebar, click **"Storage"**
2. Click **"Get Started"**
3. Click **Next** (accept default rules)
4. Choose location (same as Firestore)
5. Click **Done**

---

## 💻 Local Development Setup

### Step 1: Add Firebase to Your Project

Open `js/firebase-config.js` and add:

```javascript
// Firebase Configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Export for use in other files
export { auth, db, storage };
```

**⚠️ IMPORTANT:** Replace `YOUR_API_KEY`, etc. with your actual Firebase config values from Step 2 of Firebase Configuration.

### Step 2: Include Firebase SDK in HTML

Add these scripts in the `<head>` section of **all HTML files**:

```html
<!-- Firebase App (Core) -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>

<!-- Firebase Auth -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js"></script>

<!-- Firebase Firestore -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js"></script>

<!-- Firebase Storage (Optional) -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-storage-compat.js"></script>

<!-- jsPDF for PDF generation -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
```

---

## 🗄️ Database Setup

### Step 1: Create Admin User Manually

Since we need an admin to add members, create the first admin manually:

1. Go to Firebase Console → **Authentication**
2. Click **"Add User"**
3. Enter:
   - **Email:** `admin@gym.com`
   - **Password:** `Admin@123`
4. Click **Add User**
5. Copy the **User UID**

### Step 2: Add Admin to Firestore

1. Go to Firebase Console → **Firestore Database**
2. Click **"Start Collection"**
3. Collection ID: `users`
4. Click **Next**
5. Document ID: **Paste the User UID you copied**
6. Add fields:
   ```
   Field: email         Type: string    Value: admin@gym.com
   Field: name          Type: string    Value: Admin User
   Field: phone         Type: string    Value: 1234567890
   Field: role          Type: string    Value: admin
   Field: createdAt     Type: timestamp Value: (current timestamp)
   ```
7. Click **Save**

### Step 3: Create Database Indexes (Optional - for better performance)

1. Go to Firestore Database → **Indexes** tab
2. Click **"Create Index"**
3. Create index for bills:
   - Collection: `bills`
   - Fields: 
     - `memberId` (Ascending)
     - `createdAt` (Descending)
4. Click **Create**

---

## 🚀 Running the Application

### Method 1: Using Live Server (Recommended)

1. **Install VS Code Live Server Extension:**
   - Open VS Code
   - Go to Extensions (Ctrl+Shift+X)
   - Search "Live Server"
   - Install by Ritwick Dey

2. **Run the application:**
   - Right-click on `index.html`
   - Select **"Open with Live Server"**
   - Browser will open automatically at `http://127.0.0.1:5500`

### Method 2: Using Python HTTP Server

```bash
# Navigate to project folder
cd gym-management-system

# Python 3
python -m http.server 8000

# Open browser and go to:
# http://localhost:8000
```

### Method 3: Using Node.js HTTP Server

```bash
# Install http-server globally
npm install -g http-server

# Navigate to project folder
cd gym-management-system

# Run server
http-server -p 8000

# Open browser and go to:
# http://localhost:8000
```

### Step 4: Test Login

1. Go to `http://localhost:8000` (or your Live Server URL)
2. Login with:
   - **Email:** `admin@gym.com`
   - **Password:** `Admin@123`
3. Should redirect to Admin Dashboard

---

## 🌐 Deployment

### Deploy to Firebase Hosting

#### Step 1: Install Firebase CLI

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Verify installation
firebase --version
```

#### Step 2: Login to Firebase

```bash
# Login to Firebase
firebase login

# Follow browser prompts to authenticate
```

#### Step 3: Initialize Firebase Hosting

```bash
# Navigate to project folder
cd gym-management-system

# Initialize Firebase
firebase init

# Select options:
# ? Which Firebase features do you want to set up?
#   ◉ Hosting: Configure files for Firebase Hosting
# 
# ? Please select an option:
#   ◉ Use an existing project
#
# ? Select your project: gym-management-system
#
# ? What do you want to use as your public directory? 
#   (just press Enter for current directory or type '.')
#
# ? Configure as a single-page app? 
#   No
#
# ? Set up automatic builds and deploys with GitHub? 
#   No
```

#### Step 4: Configure firebase.json

Edit `firebase.json`:

```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

#### Step 5: Deploy

```bash
# Deploy to Firebase Hosting
firebase deploy

# After successful deployment, you'll get:
# ✔ Deploy complete!
# Hosting URL: https://gym-management-xxxx.web.app
```

#### Step 6: Update README with Live URL

Add the live URL to your README.md:

```markdown
## 🌐 Live Demo
[View Live Application](https://gym-management-xxxx.web.app)

**Demo Credentials:**
- Admin: admin@gym.com / Admin@123
```

---

## 🐛 Troubleshooting

### Issue 1: Firebase Not Defined Error

**Error:** `Firebase is not defined`

**Solution:**
- Ensure Firebase CDN scripts are loaded before your custom scripts
- Check that `firebase-config.js` is loaded after Firebase CDN scripts

### Issue 2: CORS Error

**Error:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution:**
- Don't open HTML files directly (file://)
- Use a local server (Live Server, Python HTTP server, etc.)

### Issue 3: Authentication Error

**Error:** `auth/wrong-password` or `auth/user-not-found`

**Solution:**
- Verify email/password are correct
- Check Firebase Console → Authentication to see if user exists
- Ensure Email/Password authentication is enabled

### Issue 4: Permission Denied (Firestore)

**Error:** `FirebaseError: Missing or insufficient permissions`

**Solution:**
- Check Firestore Security Rules
- Verify user is authenticated
- Ensure user role is set correctly in Firestore

### Issue 5: Firebase Hosting Deploy Failed

**Error:** `Error: HTTP Error: 403, The caller does not have permission`

**Solution:**
```bash
# Logout and login again
firebase logout
firebase login

# Try deploying again
firebase deploy
```

### Issue 6: Page Not Loading After Deploy

**Solution:**
- Clear browser cache (Ctrl+Shift+Delete)
- Check Firebase Console → Hosting for deployment status
- Verify all files are in public directory

---

## 📞 Support

If you encounter any issues:

1. **Check Firebase Console:** 
   - Authentication → Users
   - Firestore Database → Data
   - Hosting → Dashboard

2. **Browser Console:**
   - Open DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Firebase Documentation:**
   - [Firebase Auth Docs](https://firebase.google.com/docs/auth)
   - [Firestore Docs](https://firebase.google.com/docs/firestore)
   - [Hosting Docs](https://firebase.google.com/docs/hosting)

---

## ✅ Setup Checklist

Use this checklist to ensure everything is set up correctly:

- [ ] GitHub repository created and cloned
- [ ] Project structure created
- [ ] Firebase project created
- [ ] Firebase Authentication enabled
- [ ] Firestore Database created
- [ ] Security rules configured
- [ ] Firebase config added to project
- [ ] Admin user created in Authentication
- [ ] Admin user added to Firestore
- [ ] Local server running successfully
- [ ] Can login with admin credentials
- [ ] Firebase CLI installed
- [ ] Project deployed to Firebase Hosting
- [ ] Live URL working

---

## 🎉 Next Steps

After completing setup:

1. ✅ Start with **Phase 1** from `plan.md`
2. ✅ Begin coding the landing page and authentication
3. ✅ Commit your progress regularly to GitHub
4. ✅ Test each feature before moving to next phase

**You're all set! Happy coding! 🚀**
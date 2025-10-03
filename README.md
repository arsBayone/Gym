# 🏋️ GYM Management System

A modern web-based gym management system for digitizing receipts, managing members, and automating billing with a beautiful, responsive UI.

## 🌐 Live Demo
**[View Live Application](#)** *(Add your deployed URL here)*

### Demo Credentials
**Admin Access:**
- Email: `admin@gym.com`
- Password: `Admin@123`

**Member Access:**
- Email: `member@gym.com`
- Password: `Member@123`

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Firebase Setup](#firebase-setup)
- [Usage Guide](#usage-guide)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)

---

## ✨ Features

### Admin Features
- 📊 **Dashboard** - Overview with key metrics (members, revenue, pending payments)
- 👥 **Member Management** - Add, edit, delete members with complete CRUD operations
- 💰 **Billing System** - Create bills, mark as paid, auto-generate receipts
- 📄 **PDF Receipts** - Download professional PDF receipts for all payments
- 🔔 **Notifications** - Send payment reminders to members
- 📝 **Activity Logging** - Complete audit trail of all actions
- 🔍 **Search & Filter** - Quick search and filter for members and bills

### Member Features
- 🏠 **Personal Dashboard** - View profile and membership details
- 💳 **View Receipts** - Access all payment receipts and bills
- 📥 **Download PDFs** - Download receipts in PDF format
- 🔔 **Notifications** - Receive payment reminders and updates
- 📊 **Payment History** - Track all payments and pending bills

### Common Features
- 🔐 **Secure Authentication** - Firebase Authentication with role-based access
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- 🎨 **Modern UI** - Clean, dark theme with smooth animations
- ⚡ **Real-time Updates** - Firestore real-time database
- 🚀 **Fast & Optimized** - Lightweight with excellent performance

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Structure and semantic markup |
| **CSS3** | Styling with modern features (Grid, Flexbox) |
| **JavaScript (ES6+)** | Client-side logic and interactivity |
| **Firebase Auth** | User authentication and authorization |
| **Firebase Firestore** | NoSQL real-time database |
| **Firebase Hosting** | Web hosting and deployment |
| **jsPDF** | PDF generation for receipts |

---

## 📁 Project Structure

```
gym-management-system/
│
├── index.html                    # Landing & Login page
│
├── admin/                        # Admin module
│   ├── dashboard.html           # Admin dashboard
│   ├── members.html             # Member management
│   └── bills.html               # Billing management
│
├── member/                       # Member module
│   ├── dashboard.html           # Member dashboard
│   └── receipts.html            # View all receipts
│
├── css/                          # Stylesheets
│   ├── style.css                # Base styles & design system
│   ├── admin.css                # Admin-specific styles
│   └── member.css               # Member-specific styles
│
├── js/                           # JavaScript files
│   ├── firebase-config.js       # Firebase configuration
│   ├── auth.js                  # Authentication logic (integrated)
│   ├── logger.js                # Logging system
│   ├── admin.js                 # Admin functionality
│   ├── members.js               # Member CRUD operations
│   ├── bills.js                 # Billing & PDF generation
│   └── member.js                # Member dashboard logic
│
├── assets/                       # Static assets
│   └── images/                  # Images and logos
│
├── .gitignore                    # Git ignore rules
├── README.md                     # Project documentation
├── plan.md                       # Development plan
└── setup.md                      # Setup instructions

```

---

## 🚀 Installation

### Prerequisites
- Web browser (Chrome, Firefox, Safari, Edge)
- Text editor (VS Code recommended)
- Node.js (v14+) for Firebase CLI
- Git
- Firebase account (free tier)

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/gym-management-system.git
cd gym-management-system
```

### Step 2: Firebase Setup

See [setup.md](setup.md) for detailed Firebase configuration steps.

**Quick Firebase Setup:**

1. Create Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication (Email/Password)
3. Create Firestore Database (production mode)
4. Copy Firebase config to `js/firebase-config.js`
5. Set up Firestore Security Rules (see setup.md)

### Step 3: Configure Firebase

Edit `js/firebase-config.js` and replace with your Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 4: Create Admin User

1. Go to Firebase Console → Authentication
2. Add user manually:
   - Email: `admin@gym.com`
   - Password: `Admin@123`
3. Copy the User UID
4. Go to Firestore Database
5. Create collection `users`
6. Add document with UID as document ID:
```json
{
  "email": "admin@gym.com",
  "name": "Admin User",
  "phone": "1234567890",
  "role": "admin",
  "createdAt": (timestamp)
}
```

### Step 5: Run Locally

**Option 1: VS Code Live Server**
- Install Live Server extension
- Right-click `index.html` → Open with Live Server

**Option 2: Python HTTP Server**
```bash
python -m http.server 8000
# Visit http://localhost:8000
```

**Option 3: Node.js HTTP Server**
```bash
npm install -g http-server
http-server -p 8000
```

---

## 🔥 Firebase Setup

### Firestore Collections

The app uses 5 main collections:

1. **users** - User authentication data
2. **members** - Member profiles
3. **bills** - Payment bills and receipts
4. **notifications** - Member notifications
5. **logs** - Activity audit trail

### Security Rules

Apply these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /users/{userId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /members/{memberId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /bills/{billId} {
      allow read: if isSignedIn() && 
                    (isAdmin() || resource.data.memberId == request.auth.uid);
      allow write: if isAdmin();
    }
    
    match /notifications/{notificationId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /logs/{logId} {
      allow read: if isAdmin();
      allow write: if isSignedIn();
    }
  }
}
```

---

## 📖 Usage Guide

### Admin Workflow

1. **Login** as admin (`admin@gym.com`)
2. **View Dashboard** - See overview of gym statistics
3. **Add Members:**
   - Click "Add Member"
   - Fill in member details
   - System auto-generates login credentials
4. **Create Bills:**
   - Go to Billing
   - Select member
   - Set amount and month
   - Create bill
5. **Mark as Paid:**
   - Find bill in table
   - Click checkmark to mark as paid
6. **Download Receipts:**
   - Click PDF icon to download receipt

### Member Workflow

1. **Login** with provided credentials
2. **View Dashboard** - See profile and membership info
3. **View Receipts** - Access all payment bills
4. **Download PDFs** - Download receipt for any payment
5. **Check Notifications** - View payment reminders

---

## 🖼️ Screenshots

### Landing Page
Beautiful login page with gradient background and modern UI.

### Admin Dashboard
Clean dashboard with stats cards and recent activity tables.

### Member Management
Complete CRUD interface with search and filter capabilities.

### Billing System
Easy bill creation with automatic receipt generation.

### Member Dashboard
Personal dashboard with profile and payment history.

### PDF Receipt
Professional receipt with gym branding and payment details.

---

## 🧪 Testing

### Test Cases

**Authentication:**
- ✅ Valid login redirects to correct dashboard
- ✅ Invalid credentials show error
- ✅ Role-based routing works correctly
- ✅ Logout clears session

**Admin - Member Management:**
- ✅ Add member with valid data
- ✅ Edit member updates Firestore
- ✅ Delete member marks as inactive
- ✅ Search filters members correctly

**Admin - Billing:**
- ✅ Create bill saves to database
- ✅ Mark as paid updates status
- ✅ PDF generation works correctly
- ✅ Filter by status/month works

**Member - Dashboard:**
- ✅ Profile displays correct data
- ✅ Recent receipts show last 3 bills
- ✅ Stats calculate correctly

**Member - Receipts:**
- ✅ All receipts display
- ✅ Filters work correctly
- ✅ PDF download generates receipt

### Manual Testing Checklist

- [ ] Test on Chrome, Firefox, Safari
- [ ] Test on mobile devices
- [ ] Test all CRUD operations
- [ ] Verify PDF generation
- [ ] Check real-time updates
- [ ] Test authentication flow
- [ ] Verify logging system

---

## 🌐 Deployment

### Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase Hosting
firebase init hosting

# Deploy
firebase deploy
```

### Post-Deployment

1. Visit your deployed URL
2. Test all features
3. Update README with live URL
4. Share demo credentials

---

## 📊 Logging System

Every action is logged to Firestore with:
- User ID and email
- Action type (CREATE, UPDATE, DELETE, etc.)
- Module name
- Timestamp
- Additional details

**Logged Actions:**
- User login/logout
- Member CRUD operations
- Bill creation/updates
- Notifications sent
- Receipt downloads

---

## 🔮 Future Enhancements

- [ ] Email notifications for bills
- [ ] WhatsApp integration
- [ ] Attendance tracking
- [ ] Workout plan management
- [ ] Progress photos upload
- [ ] Analytics dashboard with charts
- [ ] Export reports (Excel/PDF)
- [ ] Multi-gym support
- [ ] Payment gateway integration
- [ ] Automated monthly billing

---

## 👨‍💻 Developer

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 📄 License

This project is created for educational purposes as part of an internship project.

---

## 🙏 Acknowledgments

- Firebase for backend infrastructure
- jsPDF for PDF generation
- Google Fonts for typography
- Internship program for the opportunity

---

## 📞 Support

For issues or questions:
1. Check [setup.md](setup.md) for setup help
2. Check [plan.md](plan.md) for project structure
3. Review Firebase Console for data issues
4. Open an issue on GitHub

---

**Built with ❤️ for Gym Management**
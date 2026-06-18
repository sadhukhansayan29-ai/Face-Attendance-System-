# 🏗️ Face Attendance System - Architecture Overview

## 🔧 Fixed Configuration

```
┌─────────────────────────────────────────────────────────────────┐
│                    YOUR COMPUTER (localhost)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────┐         ┌──────────────────────┐      │
│  │   FRONTEND LAYER     │         │   BACKEND LAYER      │      │
│  │   (Live Server)      │         │   (Node.js)          │      │
│  ├──────────────────────┤         ├──────────────────────┤      │
│  │ http://localhost:    │         │ http://localhost:    │      │
│  │        5500          │◄───────►│      3000            │      │
│  │                      │   API   │                      │      │
│  │ • login.html         │Requests │ • Express Server     │      │
│  │ • index.html         │         │ • Authentication     │      │
│  │ • script.js          │         │ • Attendance Mgmt    │      │
│  │ • Face Detection UI  │         │ • Face Validation    │      │
│  │ • Style (CSS)        │         │ • Data Storage       │      │
│  └──────────────────────┘         │ • Model Serving      │      │
│                                   │ (/weights)           │      │
│  VS Code Live Server              └──────────────────────┘      │
│  • Hot reload on change           Node.js + Express             │
│  • Static file serving            • Port 3000 only              │
│  • No server needed               • Can run separately          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📡 Communication Flow

### 1. USER REGISTRATION
```
┌─────────────┐
│   Browser   │  POST /api/auth/register
│  (Port 5500)├─────────────────────────────►┌─────────────┐
└─────────────┘  {name, email, pwd}          │ Node Server │
     ▲           ◄─────────────────────────────│ (Port 3000) │
     │           {success, userId, token}     └─────────────┘
     │                                               │
     └───────────────────────────────────────────────┘
                Save to users[]
```

### 2. USER LOGIN
```
┌─────────────┐
│   Browser   │  POST /api/auth/login
│  (Port 5500)├─────────────────────────────►┌─────────────┐
└─────────────┘  {email, password}           │ Node Server │
     ▲           ◄─────────────────────────────│ (Port 3000) │
     │           {token, userId, userName}    └─────────────┘
     │                                               │
     └───────────────────────────────────────────────┘
             Validate user, Generate token
```

### 3. FACE REGISTRATION (First Time)
```
┌─────────────┐
│   Browser   │  POST /api/attendance/register-face
│  (Port 5500)├─────────────────────────────►┌─────────────┐
└─────────────┘  {face_image}                │ Node Server │
     ▲           ◄─────────────────────────────│ (Port 3000) │
     │           {success, studentId}         └─────────────┘
     │                                               │
     └───────────────────────────────────────────────┘
         Store face encoding in students[]
```

### 4. MARK ATTENDANCE
```
┌─────────────┐
│   Browser   │  POST /api/attendance/mark
│  (Port 5500)├─────────────────────────────►┌─────────────┐
└─────────────┘  {face_image}                │ Node Server │
     ▲           ◄─────────────────────────────│ (Port 3000) │
     │           {success, confidence}        └─────────────┘
     │                                               │
     └───────────────────────────────────────────────┘
     Validate face, create attendance record
```

### 5. GET TODAY'S ATTENDANCE
```
┌─────────────┐
│   Browser   │  GET /api/attendance/today
│  (Port 5500)├─────────────────────────────►┌─────────────┐
└─────────────┘  (with token)                │ Node Server │
     ▲           ◄─────────────────────────────│ (Port 3000) │
     │           {attendance_list, total}    └─────────────┘
     │                                               │
     └───────────────────────────────────────────────┘
        Filter attendanceRecords by date
```

---

## 🔄 Data Flow During Login

```
1. User enters email/password
                    ▼
2. Frontend validates input
                    ▼
3. POST to localhost:3000/api/auth/login
                    ▼
4. Backend finds user in users[]
                    ▼
5. Password matches? YES
                    ▼
6. Generate token: "token_<userId>_<timestamp>"
                    ▼
7. Return {token, userId, userName}
                    ▼
8. Frontend stores in localStorage
                    ▼
9. Redirect to index.html (main page)
                    ▼
10. ✅ Login Successful!
```

---

## 📦 Data Storage (In-Memory)

**Important:** Data is stored in RAM and lost when server restarts.

### users Array
```javascript
{
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  username: "john123",
  password: "hashed_password",  // Currently stored as-is (unsafe)
  createdAt: "2025-05-10T..."
}
```

### students Array
```javascript
{
  userId: 1,
  studentId: "STU0001",
  name: "John Doe",
  email: "john@example.com",
  createdAt: "2025-05-10T...",
  faceEncoded: false,
  faceEncoding: "face_encoding_vector"
}
```

### attendanceRecords Array
```javascript
{
  id: 1,
  userId: 1,
  studentId: "STU0001",
  studentName: "John Doe",
  checkInTime: "2025-05-10T08:30:00Z",
  attendanceDate: "2025-05-10",
  confidence: 0.95
}
```

---

## 🔐 Authentication Flow

### Without Token (Rejected)
```
Browser Request → Backend
      ▼
No Authorization Header
      ▼
401 Unauthorized
      ▼
User redirected to login.html
```

### With Token (Accepted)
```
Browser Request → Backend
      ▼
Authorization: Bearer token_1_12345678
      ▼
Extract userId from token
      ▼
✅ Request allowed
      ▼
Return protected data
```

---

## 🎯 Port Explanation

| Port | Service | Purpose | Access |
|------|---------|---------|--------|
| **5500** | Live Server (Frontend) | Serves HTML, CSS, JS | http://localhost:5500 |
| **3000** | Node.js Express (Backend) | API Endpoints | http://localhost:3000 |

### Why Different Ports?

✅ **Before (BROKEN):** Both on 5500 → Port conflict
❌ Error: "Already in use"

✅ **After (FIXED):** Frontend 5500, Backend 3000
✅ No conflicts, can run both simultaneously

---

## 🌐 API Routes Summary

```
├── Authentication
│   ├── POST /api/auth/register
│   └── POST /api/auth/login
│
├── Student Management
│   ├── GET /api/user/profile
│   ├── GET /api/student/check-registered
│   └── GET /api/attendance/students
│
├── Face Recognition
│   └── POST /api/attendance/register-face
│
├── Attendance
│   ├── POST /api/attendance/mark
│   └── GET /api/attendance/today
│
└── Static Files
    ├── GET / (redirects to login.html)
    └── GET /weights/* (serves face models)
```

---

## 🚀 Startup Sequence

```
1. Open Command Prompt
                ▼
2. Navigate to project folder
                ▼
3. Run: node server.js
                ▼
4. Backend starts on localhost:3000
                ▼
5. In VS Code: Right-click login.html
                ▼
6. Select "Open with Live Server"
                ▼
7. Frontend starts on localhost:5500
                ▼
8. Browser opens automatically
                ▼
9. ✅ Both servers running!
                ▼
10. Register → Login → Use app!
```

---

## 📊 File Locations & Purposes

```
Root Directory
├── server.js          ← Backend (Node.js/Express) ⭐ IMPORTANT
├── login.html         ← Login/Register page
├── index.html         ← Main app with face detection
├── script.js          ← Frontend logic (face.js.api calls)
├── style.css          ← Styling
├── package.json       ← Dependencies (express, cors, multer)
├── weights/           ← Face detection ML models
│   ├── *_model-shard1
│   ├── *_model-shard2
│   └── *_weights_manifest.json
├── node_modules/      ← Installed packages (generated)
├── START_BACKEND.bat  ← Quick start script for Windows
├── STARTUP_GUIDE.md   ← Getting started guide
└── COMPLETION_CHECKLIST.md ← Project checklist
```

---

## ⚠️ Important Reminders

1. **Keep Backend Running**
   - Don't close the terminal running `node server.js`
   - Backend serves API + model weights

2. **Both Servers Needed**
   - Live Server (Frontend) + Node Server (Backend)
   - They communicate via HTTP/API

3. **CORS is Enabled**
   - Frontend (port 5500) can call Backend (port 3000)
   - Cross-origin requests allowed

4. **Data Resets on Restart**
   - All user data stored in-memory
   - Lost when server stops
   - Use database for persistence

5. **Models Downloaded at Runtime**
   - First load downloads face detection models
   - Stored in /weights folder
   - Subsequent loads use cached models

---

## 🔍 Debugging Tips

### Check Backend Status
```bash
# In terminal running server
Press Ctrl+C to stop
node server.js to restart
```

### Check Frontend Network
```
F12 (Developer Tools)
→ Network tab
→ Refresh (Ctrl+R)
→ Look for failed requests to localhost:3000
```

### Check Console Errors
```
F12 (Developer Tools)
→ Console tab
→ Look for red error messages
→ Check backend terminal for errors
```

### Test API Directly
```
Open browser: http://localhost:3000/
Should show login.html

API is working if you see the page!
```


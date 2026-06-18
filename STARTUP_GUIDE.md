# 🚀 Face Attendance System - Startup Guide

## Fixed Issue ✅
**Problem:** Connection error on port 5500 - "Failed to fetch"  
**Solution:** Backend now runs on **port 3000** instead of 5500 to avoid conflicts with Live Server

---

## 📋 Prerequisites
- **Node.js** installed (v14 or higher)
- **VS Code** with Live Server extension

---

## 🔧 Setup & Running the Application

### Step 1: Install Dependencies
Open terminal in the project folder and run:
```bash
npm install
```

### Step 2: Start the Backend Server
In the same terminal, run:
```bash
node server.js
```

You should see:
```
🚀 Server is running on http://localhost:3000
```

✅ **Keep this terminal open** (do NOT close it)

---

### Step 3: Start the Frontend (Live Server)
1. In VS Code, right-click on `login.html`
2. Select **"Open with Live Server"**
3. Your browser will open to `http://localhost:5500` (or similar)

---

## 🎯 How It Works

| Component | Port | Purpose |
|-----------|------|---------|
| **Frontend (Live Server)** | 5500 | Serves HTML, CSS, JavaScript files |
| **Backend (Node.js)** | 3000 | Handles API requests (auth, attendance, etc.) |

The frontend sends requests to `http://localhost:3000/api/*`

---

## ✅ Test the Login

1. Go to login page (should load automatically)
2. **Register** a new account with:
   - Name: Test User
   - Email: test@example.com
   - Username: testuser
   - Password: 123456

3. **Login** with the credentials you just created
4. If successful, you'll see the face detection page

---

## 🐛 Troubleshooting

### ❌ "Connection error" still appears?
- ✅ Make sure backend is running (Step 2)
- ✅ Check if terminal shows "Server running on port 3000"
- ✅ Refresh the browser (Ctrl+F5 or Cmd+Shift+R)
- ✅ Check browser console (F12) for error details

### ❌ Port 3000 already in use?
```bash
# Find what's using port 3000 (Windows):
netstat -ano | findstr :3000

# Kill it (replace PID with the number shown):
taskkill /PID <PID> /F
```

### ❌ Models not loading?
- ✅ Ensure `/weights` folder exists in project
- ✅ Ensure backend is running (models served from `/weights`)
- ✅ Check console for specific path errors

---

## 📁 Project Structure
```
Face-attendance-system/
├── login.html          ← Start here
├── index.html          ← Main app
├── script.js           ← Frontend logic
├── server.js           ← Backend (Node.js)
├── weights/            ← Face detection models
├── package.json        ← Node.js dependencies
└── ...
```

---

## 🎓 API Endpoints (Backend)

All requests go to `http://localhost:3000/api/`

- **POST** `/auth/login` - Login user
- **POST** `/auth/register` - Register new user
- **POST** `/student/register-face` - Save face encoding
- **GET** `/student/check-registered` - Check if face registered
- **POST** `/attendance/mark` - Mark attendance
- **GET** `/attendance/today` - Get today's attendance
- **GET** `/student/stats` - Get student statistics

---

## 🔑 Notes
- Data is stored **in-memory** (lost on server restart)
- To persist data, implement database (MongoDB, PostgreSQL, etc.)
- For production, add proper authentication (JWT tokens)
- Use HTTPS in production

---

## 💡 Next Steps
1. ✅ Complete face registration after login
2. ✅ Test attendance marking with face detection
3. ✅ Export attendance records
4. ✅ Deploy to cloud (Azure, AWS, etc.)


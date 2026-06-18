# 🎓 Face Attendance System - Quick Start Guide

## 📋 Complete Workflow Setup (Port 5500)

This guide will help you run the complete Face Attendance System with proper authentication and face registration flow.

---

## 🚀 Step 1: Start the Server

Open a terminal in the project folder and run:

```bash
npm install
npm start
```

You should see this output:
```
============================================================
🚀 Face Attendance System Running!
============================================================
🌐 Frontend URL: http://localhost:5500
📱 Open in your browser to start
```

---

## 📱 Step 2: Open the Application

Open your browser and go to:
```
http://localhost:5500
```

You will see the **Login/Register Page**.

---

## 👤 Step 3: Student Registration (First Time)

1. **Click "Register here"** to go to the registration form
2. Fill in your details:
   - **Full Name**: Your complete name
   - **Email**: Your email address
   - **Username**: Choose a username
   - **Password**: Create a password (min 6 characters)
   - **Confirm Password**: Re-enter your password
3. Click **"Create Account"** button
4. You'll be redirected to the login form

---

## 🔐 Step 4: Student Login

1. Enter your **Email or Username**
2. Enter your **Password**
3. Click **"Sign In"** button
4. You'll be redirected to the **Attendance Dashboard**

---

## 📸 Step 5: Register Your Face (First Time Only)

When you first login, you'll see:
```
⚠️ Face not registered - Please register first
```

**To register your face:**

1. Click **"📹 Start Camera"** button
2. Allow camera permission when prompted
3. Position your face in front of the camera
4. Once your face is detected, click **"✅ Mark Attendance"**
5. The system will ask to register your face (Click OK)
6. Your face will be captured and registered
7. You'll see: **"✅ Face registered - Ready for attendance"**

---

## ✅ Step 6: Mark Attendance (Every Day)

After your face is registered:

1. Click **"📹 Start Camera"** button
2. Position your face in front of the camera
3. Wait for face detection (status will show "👤 Face detected")
4. Click **"✅ Mark Attendance"** button
5. Your attendance will be marked with today's date and time
6. See your attendance in the **"📊 Today's Attendance"** list

---

## 📊 Dashboard Features

### Status Indicators:
- **🔗 Connecting to backend** → Server starting
- **✅ Backend Connected** → Server is running
- **❌ Backend Offline** → Server is not running

### Statistics:
- **Registered Students**: Total students who registered their faces
- **Present Today**: Students who marked attendance today
- **Attendance Rate**: Percentage of attendance for today

### Controls:
- **📹 Start Camera**: Activate camera for face detection
- **✅ Mark Attendance**: Submit face for attendance (or register if not registered)
- **⏹️ Stop**: Stop the camera
- **🔄 Refresh**: Reload attendance data
- **🚪 Logout**: Logout from the system

---

## 🎥 Camera Settings

### For Firefox (Recommended):
✅ Camera access works directly on localhost

### For Chrome/Edge:
1. Type in address bar: `chrome://flags/#unsafely-treat-insecure-origin-as-secure`
2. Add: `http://localhost:5500`
3. Enable the flag
4. Restart browser

---

## 🐛 Troubleshooting

### "Failed to load face detection models"
- ✅ Make sure server is running (`npm start`)
- ✅ Check if you're accessing `http://localhost:5500`
- ✅ Verify `weights/` folder exists in the project

### "Camera access failed"
- ✅ Use Firefox (easier setup)
- ✅ For Chrome/Edge, follow the secure origin instructions above
- ✅ Check if another app is using the camera
- ✅ Check browser permissions for camera access

### "Connection error - backend not running"
- ✅ Open terminal in project folder
- ✅ Run: `npm start`
- ✅ Wait 2-3 seconds for server to start
- ✅ Refresh the browser page

### "Face not registered yet"
- ✅ This is normal for new students
- ✅ Click "✅ Mark Attendance" to register your face first
- ✅ A prompt will ask to register - click OK
- ✅ After registration, you can mark attendance

---

## 📝 Complete User Flow

```
┌─────────────────────┐
│   Visit Port 5500   │
└──────────┬──────────┘
           ↓
┌─────────────────────┐
│  Login/Register     │
└──────────┬──────────┘
           ↓
┌─────────────────────┐
│  First Time Login?  │
└──────────┬──────────┘
           ↓
       ┌───┴───┐
       ↓       ↓
    YES       NO
     ↓         ↓
  Reg Face  Mark Attendance
     ↓         ↓
   ✅ Done    ✅ Done
```

---

## 🔄 Every Day Workflow (After Registration)

1. Open browser → `http://localhost:5500`
2. Login with your credentials
3. Click "📹 Start Camera"
4. Show your face to camera
5. Click "✅ Mark Attendance" when face is detected
6. ✅ Attendance marked! See results in the list below

---

## 📞 Support

If you face any issues:
1. Check the status indicators on the dashboard
2. Check browser console (F12 → Console tab)
3. Make sure server is running on port 5500
4. Ensure weights/ folder is present
5. Try using Firefox browser

---

**Happy attendance tracking! 🎓📸✅**

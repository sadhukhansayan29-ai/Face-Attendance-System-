# 🎯 QUICK REFERENCE CARD

## ✅ PROBLEM FIXED
**Old Error:** "Connection error. Failed to fetch" on port 5500  
**Fix:** Backend moved to port 3000 (separate from frontend)

---

## 🚀 3-STEP QUICK START

### Step 1: Backend (Terminal)
```bash
cd project-folder
node server.js
```
Wait for: `✅ BACKEND SERVER STARTED SUCCESSFULLY!`

### Step 2: Frontend (VS Code)
```
Right-click login.html
→ Open with Live Server
```

### Step 3: Use It!
```
Browser opens → Register → Login → Done! ✅
```

---

## 🔗 URLs

| What | URL | Port |
|------|-----|------|
| Frontend | http://localhost:5500 | 5500 |
| Backend | http://localhost:3000 | 3000 |
| API | http://localhost:3000/api | 3000 |

---

## 🐛 If Something Goes Wrong

| Error | Fix |
|-------|-----|
| "Connection error" | 1. Is backend running? 2. Refresh browser (Ctrl+F5) |
| "Port in use" | `taskkill /F /IM node.exe` then restart |
| "Models not loading" | Ensure /weights folder exists and backend is running |
| "Camera not working" | Use Firefox, allow permissions |
| Blank page | Ctrl+F5 (hard refresh) |

---

## 📋 File Changes Made

✅ **server.js** - Port changed: 5500 → 3000  
✅ **login.html** - API port: 5500 → 3000  
✅ **script.js** - API port: 5500 → 3000  
✅ **New Files Added:**
- START_BACKEND.bat (windows batch file to start backend)
- STARTUP_GUIDE.md (detailed instructions)
- COMPLETION_CHECKLIST.md (verification checklist)
- SYSTEM_ARCHITECTURE.md (how it works)
- QUICK_REFERENCE.md (this file)

---

## ✨ Features Working Now

- ✅ Registration with email/username
- ✅ Login authentication
- ✅ Face detection models load
- ✅ Face registration (first-time enrollment)
- ✅ Attendance marking with face
- ✅ Today's attendance view
- ✅ Student statistics
- ✅ Logout functionality

---

## 🔐 Test Credentials (After Registration)

```
Email: test@example.com
Username: testuser
Password: 123456
```

---

## 📦 Dependencies Installed

```bash
npm install
# Installs:
- express (web server)
- cors (cross-origin requests)
- multer (file uploads)
- face-api.js (face detection)
```

---

## 💡 Pro Tips

1. **Keep Backend Running** - Don't close the terminal
2. **Hard Refresh** - Use Ctrl+F5 if page doesn't update
3. **Check Console** - Press F12 for error messages
4. **Test API** - Visit http://localhost:3000 in browser
5. **Use Firefox** - Best for camera access on localhost

---

## 📍 Key Files

```
server.js         ← Backend API (run with: node server.js)
login.html        ← Login page (open with Live Server)
index.html        ← Main app page
script.js         ← Frontend logic
package.json      ← Dependencies
weights/          ← Face detection models
```

---

## ✅ Status: READY TO USE!

All issues fixed. Project is fully functional and ready for use.


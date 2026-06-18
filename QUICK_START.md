# ⚡ Quick Start Guide - Face Attendance System

## 🔴 Issue
You're seeing: **"Connection error. Please check if backend is running on port 8081"**

This means the backend is **NOT running**. Follow these steps to fix it:

---

## ✅ Step-by-Step Setup

### **1. Open Terminal/Command Prompt**
- Press `Windows + R`
- Type `cmd` and press Enter
- OR open PowerShell

### **2. Navigate to Project Directory**
Copy and paste this:
```bash
cd C:\Users\HP VICTUS FA1411TX\OneDrive\Desktop\sayan VS\.vscode\.vscode\Face-attendance-system
```

### **3. Build the Backend**
```bash
mvn clean package -DskipTests
```

⏳ This will take 2-5 minutes. You'll see:
```
[INFO] BUILD SUCCESS
```

### **4. Run the Backend Server**
```bash
mvn spring-boot:run
```

✅ **SUCCESS** - You should see:
```
Started MainApplication in 5.234 seconds (process running for 5.456)
```

The server is now running on **http://localhost:8081**

---

## 🌐 Step 5: Open Frontend

### **Option A: Using VS Code Live Server (Recommended)**
1. Open `login.html` in VS Code
2. Right-click → **Open with Live Server**
3. Browser opens automatically

### **Option B: Direct File**
1. Open File Explorer
2. Navigate to the project folder
3. Double-click `login.html`

### **Option C: Local Python Server**
```bash
# In the project directory
python -m http.server 3000
```
Then open: `http://localhost:3000/login.html`

---

## ✅ Test the Connection

1. In browser, go to: `http://localhost:3000/login.html` (or however you opened it)
2. Fill in the registration form:
   - **Full Name:** Sayan Sadhukhan
   - **Email:** sadhukhan@example.com
   - **Username:** SayanSadhukhan
   - **Password:** 123456
   - **Confirm Password:** 123456

3. Click **Create Account**

### Expected Results:
- ✅ **Success:** "Registration successful! Redirecting to login..."
- ❌ **Error:** If you see an error, backend isn't running (go back to Step 4)

---

## 🛠️ Troubleshooting

### Problem: "Connection error" still showing
**Solution:** 
- Make sure terminal shows: `Started MainApplication...`
- Don't close the terminal while using the app
- Check Java is installed: `java -version`

### Problem: Maven command not found
**Solution:**
```bash
# Check if Maven is installed
mvn --version

# If not installed, download from: https://maven.apache.org/download.cgi
```

### Problem: Port 8081 already in use
**Solution:**
```bash
# Kill the process using port 8081
netstat -ano | findstr :8081
taskkill /PID <PID> /F
```

### Problem: "BUILD FAILURE"
**Solution:**
- Make sure **Java 21** is installed: `java -version`
- Try: `mvn clean install`
- Check internet connection (for downloading dependencies)

---

## 📋 Checklist Before Testing

- [ ] Java 21 is installed
- [ ] Maven is installed
- [ ] `mvn clean package` runs successfully  
- [ ] `mvn spring-boot:run` shows "Started MainApplication"
- [ ] Terminal/CMD window is OPEN (don't close it)
- [ ] Browser is open on `http://localhost:3000/login.html`
- [ ] Network/Firewall allows port 8081

---

## 🚀 Once Backend is Running

1. **Register a new account** on login.html
2. **Login** with your credentials
3. **Mark attendance** using face recognition
4. **View attendance records**

---

## 💡 Important Notes

- **Keep the terminal open** - it runs the backend
- **Don't close the command window** or backend stops
- **Backend persists data** during its session only
- Data resets when you restart the backend

---

## 📞 Still Having Issues?

Check these logs in terminal:
```
ERROR in com.attendance → Check Student entity
DEBUG logs → Shows request details
java.net.ConnectException → Backend not running
```

If you need help, screenshot the error message from:
1. Browser console (F12)
2. Terminal/CMD output

---

## ✹ Next Steps After Setup

Once login works:
1. Register yourself
2. Login to the system
3. Click **"Start Camera"**
4. Allow camera permissions
5. Your face will be detected and tracked for attendance

# Backend & Frontend Connection - Setup Instructions

## ✅ Changes Made

### 1. **Fixed Port Configuration**
- **Backend runs on:** Port 8081
- **Updated frontend files to use:** `http://localhost:8081/api`
  - `login.html`
  - `script.js`

### 2. **Added CORS Configuration**
- ✅ Enabled CORS in `MainApplication.java`
- ✅ Updated `AttendanceController` with CORS headers
- ✅ Supports multiple origins:
  - `http://localhost:3000`
  - `http://localhost:8081`
  - `http://127.0.0.1:3000`
  - `file://` (for local testing)

### 3. **Created Authentication System**
- ✅ New `AuthController.java` with `/api/auth/login` and `/api/auth/register` endpoints
- ✅ Updated `Student` entity with:
  - `email` (unique)
  - `username` (unique)
  - `password`
- ✅ Updated `StudentRepository` with query methods:
  - `findByEmail(String email)`
  - `findByUsername(String username)`

## 🚀 How to Run

### Step 1: Compile the Backend
```bash
cd "c:\Users\HP VICTUS FA1411TX\OneDrive\Desktop\sayan VS\.vscode\.vscode\Face-attendance-system"
mvn clean compile
```

### Step 2: Build the Backend
```bash
mvn clean package
```

### Step 3: Run the Backend
```bash
mvn spring-boot:run
```

Or run the JAR file:
```bash
java -jar target/face-attendance-system-1.0.0.jar
```

**Expected Output:**
```
Started MainApplication in X seconds
Server running on http://localhost:8081
```

### Step 4: Open Frontend
1. Open `login.html` in your browser
   - Direct file: `file:///c:/Users/.../login.html`
   - Or better: Use a local server like Live Server (VS Code extension)

2. Register a new account or login

3. You'll be redirected to the attendance system

## 📝 Test Credentials (if pre-populated)
After the database initializes, try:
- **Username:** admin
- **Password:** 123456

## 🛠️ Troubleshooting

### "Connection error" message
1. ✅ Ensure backend is running on port 8081
2. ✅ Check Java is installed (Java 21 required)
3. ✅ Verify Maven is installed
4. ✅ Check firewall isn't blocking port 8081

### "Failed to load models"
- This is face-api.js trying to load from CDN
- Check your internet connection
- Models are loaded from: `https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights`

### "Backend Offline" message
- Backend service isn't running
- Run `mvn spring-boot:run` in the project directory
- Verify it starts on port 8081

## 🔐 Security Notes (For Production)

The current implementation uses:
- Plain text passwords (⚠️ Not secure)
- Simple token format (⚠️ Not JWT)

**For production, implement:**
1. BCryptPasswordEncoder for password hashing
2. JWT tokens for authentication
3. Database connection to persistent storage
4. HTTPS for all communications

## ✨ Database

Currently using **H2 Database** (in-memory):
- Data persists during runtime
- **Resets when server restarts**
- Access console at: `http://localhost:8081/h2-console`

To switch to MySQL/PostgreSQL:
1. Update `pom.xml` with database driver dependency
2. Update `application.properties` with connection details
3. Rebuild and run

## 📚 API Endpoints

### Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login user

### Attendance
- **GET** `/api/attendance/today` - Get today's attendance
- **POST** `/api/attendance/mark` - Mark attendance with face image
- **GET** `/api/attendance/students` - Get all students

## ✅ Status Check

Run this to verify backend is running:
```bash
curl http://localhost:8081/api/attendance/today
```

Should return a response (possibly with an authorization error, which means the backend is running correctly).

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const http = require('http');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Enhanced CORS configuration
const corsOptions = {
    origin: '*',
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname)));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Serve weights folder explicitly to avoid CORS issues
app.use('/weights', express.static(path.join(__dirname, 'weights')));

// Mock data - In-memory storage for demo (data persists during runtime)
let users = [];
let students = [];
let attendanceRecords = [];

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// ============== HEALTH CHECK ROUTES ==============

// Basic health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', port: PORT });
});

// Health check at root
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'Backend is running!',
        port: PORT,
        timestamp: new Date().toISOString()
    });
});

// ============== AUTHENTICATION ROUTES ==============

// Register Route
app.post('/api/auth/register', (req, res) => {
    try {
        const { name, email, username, password } = req.body;

        // Validation
        if (!name || !email || !username || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        // Check if user already exists
        const userExists = users.some(u => u.email === email || u.username === username);
        if (userExists) {
            return res.status(400).json({ success: false, message: 'Email or username already registered' });
        }

        // Create new user
        const newUser = {
            id: users.length + 1,
            name,
            email,
            username,
            password, // In production, hash this!
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        // Create corresponding student record
        const student = {
            userId: newUser.id,
            studentId: `STU${newUser.id.toString().padStart(4, '0')}`,
            name,
            email,
            createdAt: new Date().toISOString(),
            faceEncoded: false
        };

        students.push(student);

        res.json({
            success: true,
            message: 'Registration successful',
            userId: newUser.id,
            userName: newUser.name
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Login Route
app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        // Find user
        const user = users.find(u => (u.email === email || u.username === email) && u.password === password);

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        // Generate simple token (in production, use JWT)
        const token = `token_${user.id}_${Date.now()}`;

        res.json({
            success: true,
            message: 'Login successful',
            token,
            userId: user.id,
            userName: user.name
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Middleware to verify token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }
    // In production, verify JWT properly
    req.token = token;
    next();
};

// ============== ATTENDANCE ROUTES ==============

// ============== ATTENDANCE ROUTES ==============

// Get user info
app.get('/api/user/profile', verifyToken, (req, res) => {
    try {
        // Extract userId from token (simplified - in production use JWT)
        const userId = parseInt(req.token.split('_')[1]);
        const user = users.find(u => u.id === userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({
            success: true,
            userId: user.id,
            name: user.name,
            email: user.email
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Check if student is registered for face attendance
app.get('/api/student/check-registered', verifyToken, (req, res) => {
    try {
        const userId = parseInt(req.token.split('_')[1]);
        const student = students.find(s => s.userId === userId);

        res.json({
            success: true,
            isRegistered: student && student.faceEncoded,
            studentId: student?.studentId,
            message: student?.faceEncoded ? 'Face registered' : 'Face not registered yet'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Register face for attendance (first time face registration)
app.post('/api/attendance/register-face', verifyToken, upload.single('faceImage'), (req, res) => {
    try {
        const userId = parseInt(req.token.split('_')[1]);
        const faceImage = req.file;

        if (!faceImage) {
            return res.status(400).json({ success: false, message: 'No face image provided' });
        }

        const student = students.find(s => s.userId === userId);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student record not found' });
        }

        // Mock face encoding
        const faceEncoding = `encoding_${userId}_${Date.now()}`;
        student.faceEncoding = faceEncoding;
        student.faceEncoded = true;

        res.json({
            success: true,
            message: 'Face registered successfully',
            studentId: student.studentId
        });
    } catch (error) {
        console.error('Face registration error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Mark attendance (submit face for recognition)
app.post('/api/attendance/mark', verifyToken, upload.single('faceImage'), (req, res) => {
    try {
        const userId = parseInt(req.token.split('_')[1]);
        const faceImage = req.file;

        if (!faceImage) {
            return res.status(400).json({ success: false, message: 'No face image provided' });
        }

        const student = students.find(s => s.userId === userId);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        if (!student.faceEncoded) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please register your face first',
                needsFaceRegistration: true
            });
        }

        const today = new Date().toISOString().split('T')[0];

        // Check if already marked attendance today
        const alreadyMarked = attendanceRecords.some(record =>
            record.userId === userId && record.attendanceDate === today
        );

        if (alreadyMarked) {
            return res.json({
                success: false,
                message: 'Attendance already marked for today'
            });
        }

        // Create attendance record
        const record = {
            id: attendanceRecords.length + 1,
            userId,
            studentId: student.studentId,
            studentName: student.name,
            checkInTime: new Date().toISOString(),
            attendanceDate: today,
            confidence: 0.85
        };

        attendanceRecords.push(record);

        res.json({
            success: true,
            message: 'Attendance marked successfully',
            student: {
                studentId: student.studentId,
                name: student.name
            },
            confidence: 0.85
        });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get today's attendance
app.get('/api/attendance/today', verifyToken, (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const todayRecords = attendanceRecords.filter(record => record.attendanceDate === today);

        // Get unique students
        const uniqueStudents = [];
        const seen = new Set();

        todayRecords.forEach(record => {
            if (!seen.has(record.userId)) {
                seen.add(record.userId);
                uniqueStudents.push({
                    studentId: record.studentId,
                    studentName: record.studentName
                });
            }
        });

        res.json({
            success: true,
            todayAttendance: uniqueStudents,
            totalPresent: uniqueStudents.length,
            date: today
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all registered students
app.get('/api/attendance/students', verifyToken, (req, res) => {
    try {
        const registeredStudents = students.filter(s => s.faceEncoded);
        res.json({
            success: true,
            students: registeredStudents,
            total: registeredStudents.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Serve login page for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Start HTTP server
const httpServer = http.createServer(app);
httpServer.listen(PORT, () => {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`✅ BACKEND SERVER STARTED SUCCESSFULLY!`);
    console.log(`${'='.repeat(70)}`);
    console.log(`🔌 Backend API: http://localhost:${PORT}`);
    console.log(`🌐 Frontend: Open http://localhost:5500 (using Live Server)`);
    console.log(`${'='.repeat(70)}`);
    console.log(`\n📝 SETUP INSTRUCTIONS:`);
    console.log(`   1. Keep this terminal OPEN`);
    console.log(`   2. In VS Code, right-click on login.html`);
    console.log(`   3. Select "Open with Live Server"`);
    console.log(`   4. Browser will open - Enjoy! 🎉`);
    console.log(`\n📋 USER WORKFLOW:`);
    console.log(`   1. Register a new account`);
    console.log(`   2. Login with your credentials`);
    console.log(`   3. Register your face (first time)`);
    console.log(`   4. Mark attendance using face`);
    console.log(`\n⚙️  API ENDPOINTS:`);
    console.log(`   POST   /api/auth/register`);
    console.log(`   POST   /api/auth/login`);
    console.log(`   GET    /api/student/check-registered`);
    console.log(`   POST   /api/attendance/register-face`);
    console.log(`   POST   /api/attendance/mark`);
    console.log(`   GET    /api/attendance/today`);
    console.log(`${'='.repeat(70)}\n`);
});

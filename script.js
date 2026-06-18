class BackendFaceAttendance {
    constructor() {
        this.checkAuth();
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.BACKEND_URL = this.getBackendUrl();
        this.authToken = localStorage.getItem('authToken');
        this.userName = localStorage.getItem('userName');
        this.isRecording = false;
        this.faceRegistered = false;
        this.registerFaceBtn = document.getElementById('registerFaceBtn');
        this.registrationModal = document.getElementById('registrationModal');
        this.closeModalBtn = document.querySelector('.close-modal');
        this.closeRegistrationModalBtn = document.getElementById('closeRegistrationModal');
        this.showRegistrationGuideBtn = document.getElementById('showRegistrationGuide');
        this.registrationWarning = document.getElementById('registrationWarning');
        this.init();
    }

    getBackendUrl() {
        const hostname = window.location.hostname;
        const port = 3000;
        const apiPath = '/api';
        if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '') {
            return `http://localhost:${port}${apiPath}`;
        }
        return `http://${hostname}:${port}${apiPath}`;
    }

    checkAuth() {
        const token = localStorage.getItem('authToken');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }
        const userName = localStorage.getItem('userName');
        if (userName) {
            document.getElementById('userGreeting').textContent = `Welcome, ${userName}!`;
        }
        document.getElementById('logoutBtn').onclick = () => this.logout();
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            if (this.video.srcObject) {
                this.video.srcObject.getTracks().forEach(track => track.stop());
            }
            localStorage.removeItem('authToken');
            localStorage.removeItem('userId');
            localStorage.removeItem('userName');
            window.location.href = 'login.html';
        }
    }

    async init() {
        try {
            await this.loadModels();
            this.bindEvents();
            this.checkBackendConnection();
            await this.checkFaceRegistration();
            this.loadTodayAttendance();
            this.loadStudentStats(0);
        } catch (error) {
            console.error('Initialization error:', error);
        }
    }

    async checkFaceRegistration() {
        try {
            const response = await fetch(`${this.BACKEND_URL}/student/check-registered`, {
                headers: { 'Authorization': `Bearer ${this.authToken}` }
            });
            const data = await response.json();
            if (data.success && data.isRegistered) {
                this.faceRegistered = true;
                document.getElementById('recognitionStatus').textContent = 'Face registered - Ready for attendance';
                document.getElementById('markAttendanceBtn').disabled = false;
                if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
                this.registrationWarning.style.display = 'none';
            } else {
                this.faceRegistered = false;
                document.getElementById('recognitionStatus').textContent = 'Face not registered - Please register first';
                document.getElementById('markAttendanceBtn').disabled = true;
                if (this.registerFaceBtn) this.registerFaceBtn.disabled = false;
                this.registrationWarning.style.display = 'block';
            }
        } catch (error) {
            console.warn('Could not check face registration:', error);
        }
    }

    async loadModels() {
        const detectionStatus = document.getElementById('detectionStatus');
        detectionStatus.textContent = 'Loading face detection models...';
        const pathsToTry = ['/weights', './weights', '../weights'];
        let modelLoaded = false;
        let lastError = null;

        for (const path of pathsToTry) {
            try {
                detectionStatus.textContent = `Loading models from ${path}...`;
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(path),
                    faceapi.nets.faceLandmark68Net.loadFromUri(path),
                    faceapi.nets.faceRecognitionNet.loadFromUri(path)
                ]);
                modelLoaded = true;
                detectionStatus.textContent = 'Models loaded successfully';
                break;
            } catch (error) {
                lastError = error;
            }
        }

        if (!modelLoaded) {
            detectionStatus.textContent = 'Failed to load face detection models';
            alert(`Failed to load face detection models.\n\nPlease ensure:\n1. Server is running on port 5500\n2. weights/ folder exists\n3. You are accessing via http://localhost:5500`);
            throw lastError;
        }
    }

    bindEvents() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const markAttendanceBtn = document.getElementById('markAttendanceBtn');
        const refreshAttendanceBtn = document.getElementById('refreshAttendanceBtn');
        
        if (startBtn) startBtn.onclick = () => this.startCamera();
        if (stopBtn) stopBtn.onclick = () => this.stopCamera();
        if (markAttendanceBtn) markAttendanceBtn.onclick = () => this.markAttendance();
        if (refreshAttendanceBtn) refreshAttendanceBtn.onclick = () => this.loadTodayAttendance();
        if (this.registerFaceBtn) this.registerFaceBtn.onclick = () => this.registerFace();

        if (this.closeModalBtn) this.closeModalBtn.onclick = () => this.closeModal();
        if (this.closeRegistrationModalBtn) this.closeRegistrationModalBtn.onclick = () => this.closeModal();
        if (this.showRegistrationGuideBtn) this.showRegistrationGuideBtn.onclick = () => this.openRegistrationModal();

        window.onclick = (event) => {
            if (event.target === this.registrationModal) this.closeModal();
        };
    }

    async checkBackendConnection() {
        const connectionStatusElem = document.getElementById('connectionStatus');
        try {
            const response = await fetch(`${this.BACKEND_URL}/attendance/today`, {
                headers: { 'Authorization': `Bearer ${this.authToken}` }
            });

            if (!response.ok) {
                if (connectionStatusElem) {
                    connectionStatusElem.textContent = `Backend error: ${response.status}`;
                    connectionStatusElem.className = 'status disconnected';
                }
                return;
            }

            if (connectionStatusElem) {
                connectionStatusElem.textContent = 'Backend Connected';
                connectionStatusElem.className = 'status connected';
            }
        } catch (e) {
            if (connectionStatusElem) {
                connectionStatusElem.textContent = 'Backend Offline - start server on http://localhost:3000';
                connectionStatusElem.className = 'status disconnected';
            }
        }
    }

    async startCamera() {
        try {
            const isSecure = location.protocol === 'https:' || location.protocol === 'file:' ||
                           (location.hostname === 'localhost' && location.protocol === 'http:') ||
                           (location.hostname === '127.0.0.1' && location.protocol === 'http:');

            if (!isSecure && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
                alert('Camera access requires HTTPS or special browser configuration.\n\nTo enable camera on HTTP localhost:\n1. Open Chrome/Edge\n2. Go to: chrome://flags/#unsafely-treat-insecure-origin-as-secure\n3. Add: http://localhost:5500\n4. Enable the flag and restart browser');
                document.getElementById('detectionStatus').textContent = 'Camera requires HTTPS configuration';
                throw new Error('Insecure context for camera');
            }

            document.getElementById('detectionStatus').textContent = 'Requesting camera permission...';

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' }
            });

            this.video.srcObject = stream;

            return new Promise((resolve, reject) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.canvas.width = this.video.videoWidth;
                    this.canvas.height = this.video.videoHeight;
                    this.isRecording = true;
                    document.getElementById('startBtn').disabled = true;
                    document.getElementById('stopBtn').disabled = false;
                    this.startDetection();
                    document.getElementById('detectionStatus').textContent = 'Camera started successfully';
                    resolve();
                };

                this.video.onerror = (err) => {
                    reject(err || new Error('Video element error'));
                };
            });
        } catch (err) {
            let errorMessage = 'Camera access failed: ';
            if (err.name === 'NotAllowedError') errorMessage += 'Permission denied. Please allow camera access.';
            else if (err.name === 'NotFoundError') errorMessage += 'No camera found on this device.';
            else if (err.name === 'NotReadableError') errorMessage += 'Camera is already in use.';
            else errorMessage += err.message;
            
            alert(errorMessage);
            document.getElementById('detectionStatus').textContent = errorMessage;
            throw err;
        }
    }

    stopCamera() {
        try {
            if (this.video.srcObject) {
                this.video.srcObject.getTracks().forEach(track => track.stop());
            }
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.isRecording = false;
            document.getElementById('startBtn').disabled = false;
            document.getElementById('stopBtn').disabled = true;
            document.getElementById('detectionStatus').textContent = 'Camera stopped';
            document.getElementById('markAttendanceBtn').disabled = true;
            if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
        } catch (error) {
            console.error('Error stopping camera:', error);
            document.getElementById('detectionStatus').textContent = 'Error stopping camera';
        }
    }

    async startDetection() {
        const detectFrame = async () => {
            if (this.video.srcObject === null || !this.isRecording) return;

            try {
                const detections = await faceapi
                    .detectSingleFace(this.video)
                    .withFaceLandmarks()
                    .withFaceDescriptor();

                if (detections) {
                    const resized = faceapi.resizeResults(detections, { width: this.canvas.width, height: this.canvas.height });
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                    faceapi.draw.drawDetections(this.canvas, resized);
                    faceapi.draw.drawFaceLandmarks(this.canvas, resized);
                    
                    if (this.faceRegistered) {
                        document.getElementById('markAttendanceBtn').disabled = false;
                        document.getElementById('detectionStatus').textContent = 'Face detected - Ready to mark attendance';
                    } else {
                        document.getElementById('markAttendanceBtn').disabled = true;
                        if (this.registerFaceBtn) this.registerFaceBtn.disabled = false;
                        document.getElementById('detectionStatus').textContent = 'Face detected - Please register your face first';
                    }
                } else {
                    document.getElementById('detectionStatus').textContent = 'Looking for face...';
                    document.getElementById('markAttendanceBtn').disabled = true;
                    if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
                }
            } catch (error) {
                console.error('Detection error:', error);
            }

            if (this.video.srcObject !== null && this.isRecording) {
                requestAnimationFrame(detectFrame);
            }
        };

        detectFrame();
    }

    async markAttendance() {
        try {
            if (!this.faceRegistered) {
                const shouldRegister = confirm('Your face is not registered yet.\n\nWould you like to register your face now?\n(You need to register before marking attendance)');
                if (shouldRegister) await this.registerFace();
                return;
            }

            if (!this.video.srcObject) {
                await this.startCamera();
            }

            document.getElementById('detectionStatus').textContent = 'Capturing face image...';
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);

            this.canvas.toBlob((blob) => {
                if (!blob) {
                    document.getElementById('detectionStatus').textContent = 'Failed to capture image';
                    return;
                }

                const formData = new FormData();
                formData.append('faceImage', blob, 'face.jpg');
                document.getElementById('detectionStatus').textContent = 'Processing attendance...';

                fetch(`${this.BACKEND_URL}/attendance/mark`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${this.authToken}` },
                    body: formData
                })
                .then(response => response.json())
                .then(result => {
                    if (result.success) {
                        document.getElementById('detectionStatus').textContent = 'Attendance marked successfully!';
                        this.loadTodayAttendance();
                    } else {
                        document.getElementById('detectionStatus').textContent = result.message;
                    }
                })
                .catch(error => {
                    document.getElementById('detectionStatus').textContent = 'Failed to mark attendance: ' + error.message;
                });
            }, 'image/jpeg', 0.9);

        } catch (error) {
            console.error('Mark attendance error:', error);
            document.getElementById('detectionStatus').textContent = 'Error: ' + error.message;
        }
    }

    async registerFace() {
        try {
            if (!this.video.srcObject) {
                await this.startCamera();
            }

            document.getElementById('detectionStatus').textContent = 'Capturing face for registration...';
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);

            this.canvas.toBlob((blob) => {
                if (!blob) {
                    document.getElementById('detectionStatus').textContent = 'Failed to capture image';
                    return;
                }

                const formData = new FormData();
                formData.append('faceImage', blob, 'face.jpg');
                document.getElementById('detectionStatus').textContent = 'Registering face...';

                fetch(`${this.BACKEND_URL}/attendance/register-face`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${this.authToken}` },
                    body: formData
                })
                .then(response => response.json())
                .then(result => {
                    if (result.success) {
                        this.faceRegistered = true;
                        document.getElementById('detectionStatus').textContent = 'Face registered successfully!';
                        document.getElementById('recognitionStatus').textContent = 'Face registered - Ready for attendance';
                        document.getElementById('markAttendanceBtn').disabled = false;
                        if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
                        this.registrationWarning.style.display = 'none';
                    } else {
                        document.getElementById('detectionStatus').textContent = result.message;
                    }
                })
                .catch(error => {
                    document.getElementById('detectionStatus').textContent = 'Failed to register face: ' + error.message;
                });
            }, 'image/jpeg', 0.9);

        } catch (error) {
            console.error('Register face error:', error);
            document.getElementById('detectionStatus').textContent = 'Error: ' + error.message;
        }
    }

    openRegistrationModal() {
        this.registrationModal.style.display = 'block';
    }

    closeModal() {
        this.registrationModal.style.display = 'none';
    }

    async loadTodayAttendance() {
        try {
            const response = await fetch(`${this.BACKEND_URL}/attendance/today`, {
                headers: { 'Authorization': `Bearer ${this.authToken}` }
            });
            const data = await response.json();

            const attendanceList = document.getElementById('attendanceList');
            attendanceList.innerHTML = '';

            if (data.todayAttendance && data.todayAttendance.length > 0) {
                let html = '<h3>Today\'s Attendance</h3><ul>';
                data.todayAttendance.forEach(student => {
                    html += `<li>${student.studentName} (${student.studentId})</li>`;
                });
                html += '</ul>';
                attendanceList.innerHTML = html;
            } else {
                attendanceList.innerHTML = '<p>No attendance records for today yet.</p>';
            }

            const presentCount = data.todayAttendance ? data.todayAttendance.length : 0;
            document.getElementById('presentToday').textContent = presentCount;
            await this.loadStudentStats(presentCount);

        } catch (error) {
            console.error('Load attendance error:', error);
            document.getElementById('attendanceList').innerHTML = '<p>Failed to load attendance data.</p>';
        }
    }

    async loadStudentStats(presentCount) {
        try {
            const response = await fetch(`${this.BACKEND_URL}/attendance/students`, {
                headers: { 'Authorization': `Bearer ${this.authToken}` }
            });
            const data = await response.json();
            const totalStudents = data.total || 0;
            document.getElementById('totalStudents').textContent = totalStudents;
            const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;
            document.getElementById('attendanceRate').textContent = attendanceRate + '%';
        } catch (error) {
            console.error('Load student stats error:', error);
            document.getElementById('totalStudents').textContent = '0';
            document.getElementById('attendanceRate').textContent = '0%';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BackendFaceAttendance();
});

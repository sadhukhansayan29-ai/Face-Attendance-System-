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
        this.isDetecting = false;
        this.latestFaceDescriptor = null;
        this.ssdDetectorAvailable = false;
        this.registrationInProgress = false;
        this.attendanceInProgress = false;
        this.faceRegistered = false;
        this.registerFaceBtn = document.getElementById('registerFaceBtn');
        this.registrationModal = document.getElementById('registrationModal');
        this.closeModalBtn = document.querySelector('.close-modal');
        this.closeRegistrationModalBtn = document.getElementById('closeRegistrationModal');
        this.showRegistrationGuideBtn = document.getElementById('showRegistrationGuide');
        this.registrationWarning = document.getElementById('registrationWarning');
        this.openBackendBtn = document.getElementById('openBackendBtn');
        this.retryBackendBtn = document.getElementById('retryBackendBtn');
        this._backendRetryTimer = null;
        this.init();
    }

    getBackendUrl() {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '') {
            return `${window.location.protocol}//${hostname || 'localhost'}:8081/api`;
        }
        return `${window.location.origin}/api`;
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
            document.getElementById('detectionStatus').textContent =
                'Face recognition could not initialize. Check the internet connection and refresh this page.';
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
                try {
                    await faceapi.nets.ssdMobilenetv1.loadFromUri(path);
                    this.ssdDetectorAvailable = true;
                } catch (error) {
                    console.warn('SSD fallback detector could not load; continuing with TinyFaceDetector.', error);
                }
                modelLoaded = true;
                detectionStatus.textContent = 'Models loaded successfully';
                break;
            } catch (error) {
                lastError = error;
            }
        }

        if (!modelLoaded) {
            detectionStatus.textContent = 'Failed to load face detection models';
            alert(`Failed to load face detection models.\n\nPlease ensure the frontend is served from this project folder and the weights/ folder is available.`);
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
        if (this.openBackendBtn) {
            this.openBackendBtn.onclick = () => window.open(this.BACKEND_URL.replace(/\/api$/, ''), '_blank');
        }
        if (this.retryBackendBtn) this.retryBackendBtn.onclick = () => this.checkBackendConnection();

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
            return true;
        } catch (e) {
            if (connectionStatusElem) {
                connectionStatusElem.textContent = 'Backend offline - start the Spring Boot server on port 8081';
                connectionStatusElem.className = 'status disconnected';
            }

            // Retry after 5 seconds automatically
            this._backendRetryTimer = setTimeout(() => {
                this.checkBackendConnection();
            }, 5000);

            return false;
        }
    }

    openBackend() {
        window.open(this.BACKEND_URL.replace(/\/api$/, ''), '_blank');
    }

    async startCamera() {
        try {
            const isSecure = location.protocol === 'https:' || location.protocol === 'file:' ||
                           (location.hostname === 'localhost' && location.protocol === 'http:') ||
                           (location.hostname === '127.0.0.1' && location.protocol === 'http:');

            if (!isSecure && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
                alert('Camera access requires HTTPS. Open this site using HTTPS to enable the camera.');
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
            if (this.isDetecting) {
                setTimeout(detectFrame, 250);
                return;
            }

            this.isDetecting = true;
            try {
                let detections = null;
                if (this.ssdDetectorAvailable) {
                    detections = await faceapi
                        .detectSingleFace(this.video, new faceapi.SsdMobilenetv1Options({
                            minConfidence: 0.25
                        }))
                        .withFaceLandmarks()
                        .withFaceDescriptor();
                }

                if (!detections) {
                    detections = await faceapi
                        .detectSingleFace(this.video, new faceapi.TinyFaceDetectorOptions({
                            inputSize: 512,
                            scoreThreshold: 0.2
                        }))
                        .withFaceLandmarks()
                        .withFaceDescriptor();
                }

                if (detections) {
                    this.latestFaceDescriptor = {
                        descriptor: Array.from(detections.descriptor),
                        capturedAt: Date.now()
                    };
                    const resized = faceapi.resizeResults(detections, { width: this.canvas.width, height: this.canvas.height });
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                    faceapi.draw.drawDetections(this.canvas, resized);
                    faceapi.draw.drawFaceLandmarks(this.canvas, resized);
                    
                    if (!this.registrationInProgress && !this.attendanceInProgress) {
                        if (this.faceRegistered) {
                            document.getElementById('markAttendanceBtn').disabled = false;
                            document.getElementById('detectionStatus').textContent = 'Face detected - Ready to mark attendance';
                        } else {
                            document.getElementById('markAttendanceBtn').disabled = true;
                            if (this.registerFaceBtn) this.registerFaceBtn.disabled = false;
                            document.getElementById('detectionStatus').textContent = 'Face detected - Please register your face first';
                        }
                    }
                } else {
                    if (this.latestFaceDescriptor
                            && Date.now() - this.latestFaceDescriptor.capturedAt > 1500) {
                        this.latestFaceDescriptor = null;
                    }
                    if (!this.registrationInProgress && !this.attendanceInProgress) {
                        document.getElementById('detectionStatus').textContent = 'Looking for face...';
                    }
                    document.getElementById('markAttendanceBtn').disabled = true;
                    if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
                }
            } catch (error) {
                console.error('Detection error:', error);
                if (!this.registrationInProgress && !this.attendanceInProgress) {
                    document.getElementById('detectionStatus').textContent =
                        'Face detection failed. Refresh the page and check that the face models loaded.';
                }
            } finally {
                this.isDetecting = false;
            }

            if (this.video.srcObject !== null && this.isRecording) {
                setTimeout(detectFrame, 250);
            }
        };

        detectFrame();
    }

    async markAttendance() {
        if (this.attendanceInProgress) return;
        this.attendanceInProgress = true;
        const button = document.getElementById('markAttendanceBtn');
        button.disabled = true;
        try {
            if (!this.faceRegistered) {
                const shouldRegister = confirm('Your face is not registered yet.\n\nWould you like to register your face now?\n(You need to register before marking attendance)');
                if (shouldRegister) await this.registerFace();
                return;
            }

            if (!this.video.srcObject) {
                await this.startCamera();
            }

            document.getElementById('detectionStatus').textContent = 'Processing attendance...';
            const descriptor = await this.waitForFaceDescriptor();
            const response = await fetch(`${this.BACKEND_URL}/attendance/mark`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ faceDescriptor: descriptor })
            });
            const result = await this.readApiResponse(response);
            if (!response.ok) {
                throw new Error(result.message || `Attendance request failed (${response.status})`);
            }
            if (result.success) {
                document.getElementById('detectionStatus').textContent = 'Attendance marked successfully!';
                this.loadTodayAttendance();
            } else {
                document.getElementById('detectionStatus').textContent = result.message;
            }

        } catch (error) {
            console.error('Mark attendance error:', error);
            document.getElementById('detectionStatus').textContent = 'Error: ' + error.message;
        } finally {
            this.attendanceInProgress = false;
            if (this.faceRegistered && this.isRecording) button.disabled = false;
        }
    }

    async registerFace() {
        if (this.registrationInProgress) return;
        this.registrationInProgress = true;
        if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
        try {
            if (!this.video.srcObject) {
                await this.startCamera();
            }

            document.getElementById('detectionStatus').textContent = 'Hold still while your face is captured...';
            const descriptor = await this.waitForFaceDescriptor();
            document.getElementById('detectionStatus').textContent = 'Saving face registration...';
            const response = await fetch(`${this.BACKEND_URL}/attendance/register-face`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ faceDescriptor: descriptor })
            });
            const result = await this.readApiResponse(response);
            if (!response.ok) {
                throw new Error(result.message || `Face registration failed (${response.status})`);
            }
            if (result.success) {
                this.faceRegistered = true;
                this.latestFaceDescriptor = null;
                document.getElementById('detectionStatus').textContent = 'Face registered successfully!';
                document.getElementById('recognitionStatus').textContent = 'Face registered - Ready for attendance';
                document.getElementById('markAttendanceBtn').disabled = false;
                if (this.registerFaceBtn) this.registerFaceBtn.disabled = true;
                this.registrationWarning.style.display = 'none';
            } else {
                document.getElementById('detectionStatus').textContent = result.message;
            }

        } catch (error) {
            console.error('Register face error:', error);
            document.getElementById('detectionStatus').textContent = 'Error: ' + error.message;
        } finally {
            this.registrationInProgress = false;
            if (!this.faceRegistered && this.isRecording && this.latestFaceDescriptor) {
                this.registerFaceBtn.disabled = false;
            }
        }
    }

    async readApiResponse(response) {
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            throw new Error(`Server returned an unexpected response (${response.status})`);
        }
        return response.json();
    }

    async waitForFaceDescriptor() {
        const deadline = Date.now() + 15000;
        while (Date.now() < deadline) {
            if (!this.isRecording || !this.video.srcObject) {
                throw new Error('Camera stopped. Start the camera and try again.');
            }
            const latest = this.latestFaceDescriptor;
            if (latest && Date.now() - latest.capturedAt <= 1500) {
                return latest.descriptor;
            }
            document.getElementById('detectionStatus').textContent =
                'Looking for a clear face. Center your face and hold still...';
            await new Promise(resolve => setTimeout(resolve, 150));
        }
        throw new Error('No face detected. Face the camera, move a little closer, and reduce glare or backlighting.');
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
            const totalStudents = Number.isFinite(data.total) ? data.total : 0;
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

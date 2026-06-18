# Face Attendance System - API Reference

**API Version**: 1.0.0  
**Base URL**: `http://localhost:8080/api`  
**Default Port**: 8080

---

## 📋 Table of Contents

1. [Quick Reference](#-quick-reference)
2. [Authentication](#-authentication)
3. [Response Format](#-response-format)
4. [Attendance Endpoints](#-attendance-endpoints)
5. [Error Handling](#-error-handling)
6. [Examples](#-examples)

---

## 🚀 Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/api/attendance/register` | Register new student with face image |
| **POST** | `/api/attendance/mark` | Mark attendance using face recognition |
| **GET** | `/api/attendance/today` | Get today's attendance records |
| **GET** | `/api/attendance/students` | Get all registered students |
| **GET** | `/api/attendance/records` | Get all attendance records |

---

## 🔐 Authentication

### Current Status
Currently, **no authentication is required** for API endpoints.

### Future Enhancement
When Spring Security is implemented, you'll need to include JWT token:
```bash
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

---

## 📝 Response Format

### Success Response (HTTP 200)
```json
{
  "status": "success",
  "message": "Operation completed successfully",
  "data": {
    // Endpoint-specific data
  }
}
```

### Error Response (HTTP 4xx/5xx)
```json
{
  "status": "error",
  "message": "Detailed error message",
  "timestamp": "2026-04-15T10:30:00Z",
  "path": "/api/attendance/record"
}
```

### List Response
```json
{
  "status": "success",
  "data": [
    { "id": 1, "name": "Item 1" },
    { "id": 2, "name": "Item 2" }
  ],
  "total": 2
}
```

---

## 📅 Attendance Endpoints

### 1. Register Student (with Face Image)

**Endpoint**: `POST /api/attendance/register`

**Purpose**: Register a new student with their face image for recognition

**Headers**:
```
Content-Type: multipart/form-data
```

**Request Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `studentId` | String | Yes | Unique student ID |
| `name` | String | Yes | Student full name |
| `faceImage` | File | Yes | Image file containing student's face (JPEG/PNG) |

**Request Example** (cURL):
```bash
curl -X POST http://localhost:8080/api/attendance/register \
  -F "studentId=STU001" \
  -F "name=John Doe" \
  -F "faceImage=@face.jpg"
```

**Success Response (HTTP 200)**:
```json
{
  "success": true,
  "message": "Student registered successfully"
}
```

**Error Responses**:

- **400 Bad Request** - Missing required fields or invalid image
```json
{
  "success": false,
  "error": "Missing required fields"
}
```

---

### 2. Mark Attendance (with Face Recognition)

**Endpoint**: `POST /api/attendance/mark`

**Purpose**: Mark attendance by recognizing the student's face

**Headers**:
```
Content-Type: multipart/form-data
```

**Request Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `faceImage` | File | Yes | Image file containing the face to recognize |

**Request Example** (cURL):
```bash
curl -X POST http://localhost:8080/api/attendance/mark \
  -F "faceImage=@face.jpg"
```

**Success Response (HTTP 200)**:
```json
{
  "success": true,
  "message": "Attendance marked successfully",
  "student": {
    "studentId": "STU001",
    "name": "John Doe"
  },
  "confidence": 0.85
}
```

**Error Responses**:

- **400 Bad Request** - Invalid image or recognition failed
```json
{
  "success": false,
  "error": "Student not recognized"
}
```

- **200 OK** - Student not recognized (handled gracefully)
```json
{
  "success": false,
  "message": "Student not recognized"
}
```

---

### 3. Get Today's Attendance

**Endpoint**: `GET /api/attendance/today`

**Purpose**: Retrieve attendance records for today

**Request Example** (cURL):
```bash
curl "http://localhost:8080/api/attendance/today"
```

**Success Response (HTTP 200)**:
```json
{
  "todayAttendance": [
    {
      "studentId": "STU001",
      "studentName": "John Doe"
    },
    {
      "studentId": "STU002",
      "studentName": "Jane Smith"
    }
  ],
  "date": "2026-04-15"
}
```

---

### 4. Get All Students

**Endpoint**: `GET /api/attendance/students`

**Purpose**: Retrieve all registered students

**Request Example** (cURL):
```bash
curl "http://localhost:8080/api/attendance/students"
```

**Success Response (HTTP 200)**:
```json
[
  {
    "id": 1,
    "studentId": "STU001",
    "name": "John Doe",
    "faceEncoding": "base64-encoded-face-descriptor",
    "createdAt": "2026-04-15T10:00:00"
  }
]
```

---

### 5. Get All Attendance Records

**Endpoint**: `GET /api/attendance/records`

**Purpose**: Retrieve all attendance records

**Request Example** (cURL):
```bash
curl "http://localhost:8080/api/attendance/records"
```

**Success Response (HTTP 200)**:
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "studentId": "STU001",
      "studentName": "John Doe",
      "checkInTime": "2026-04-15T09:30:00",
      "attendanceDate": "2026-04-15",
      "confidence": 0.85
    }
  ],
  "total": 1
}
```

---

## ❌ Error Handling

### Standard Error Codes

| Code | Status | Meaning |
|------|--------|---------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request parameters |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

### Common Error Responses

**Missing Required Parameter**:
```json
{
  "status": "error",
  "message": "Parameter 'studentId' is required",
  "timestamp": "2026-04-15T10:30:00Z"
}
```

**Face Not Recognized**:
```json
{
  "success": false,
  "message": "Student not recognized"
}
```

---

## 💡 Examples

### Complete Attendance Flow

**1. Register a Student:**
```bash
curl -X POST http://localhost:8080/api/attendance/register \
  -F "studentId=STU001" \
  -F "name=John Doe" \
  -F "faceImage=@student_face.jpg"
```

**2. Mark Attendance:**
```bash
curl -X POST http://localhost:8080/api/attendance/mark \
  -F "faceImage=@captured_face.jpg"
```

**3. Get Today's Attendance:**
```bash
curl "http://localhost:8080/api/attendance/today"
```

**4. Get All Students:**
```bash
curl "http://localhost:8080/api/attendance/students"
```

**5. Get All Records:**
```bash
curl "http://localhost:8080/api/attendance/records"
```
import requests
from datetime import date

BASE_URL = "http://localhost:8080/api"

def record_attendance(image_path, student_id):
    """Record attendance for a student"""
    with open(image_path, 'rb') as f:
        files = {'image': f}
        data = {'studentId': student_id}
        response = requests.post(
            f"{BASE_URL}/attendance/record",
            files=files,
            data=data
        )
        return response.json()

def get_attendance_report(student_id, start_date, end_date):
    """Get attendance report"""
    params = {
        'studentId': student_id,
        'startDate': start_date,
        'endDate': end_date
    }
    response = requests.get(
        f"{BASE_URL}/attendance/report",
        params=params
    )
    return response.json()

# Usage
result = record_attendance('face.jpg', 1)
print(result)
```

---

## 📊 Data Models

### Student Object
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2026-04-01T10:00:00Z"
}
```

### AttendanceRecord Object
```json
{
  "id": 123,
  "studentId": 1,
  "studentName": "John Doe",
  "timestamp": "2026-04-15T10:30:45Z",
  "status": "PRESENT",
  "confidence": 0.95
}
```

### Error Object
```json
{
  "status": "error",
  "message": "Detailed error message",
  "timestamp": "2026-04-15T10:30:00Z",
  "path": "/api/endpoint"
}
```

---

## 🔗 Health Check

**Endpoint**: `GET /actuator/health`

**Response (HTTP 200)**:
```json
{
  "status": "UP",
  "components": {
    "db": { "status": "UP" },
    "diskSpace": { "status": "UP" },
    "livenessState": { "status": "UP" },
    "readinessState": { "status": "UP" }
  }
}
```

---

## 📞 Support

For API issues or questions:
1. Check [SETUP_GUIDE.md](SETUP_GUIDE.md#-troubleshooting) for common issues
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design
3. Check application logs in `logs/application.log`
4. Verify H2 console at `http://localhost:8080/h2-console` (dev only)

---

**End of API Reference**

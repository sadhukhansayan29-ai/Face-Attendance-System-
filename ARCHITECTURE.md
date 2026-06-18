# Face Attendance System - Architecture Documentation

**Last Updated**: April 15, 2026  
**Version**: 1.0.0  
**Java Version**: 25 LTS  
**Spring Boot**: 3.2.0

---

## 📋 Table of Contents

1. [System Overview](#-system-overview)
2. [Architecture Patterns](#-architecture-patterns)
3. [Technology Stack](#-technology-stack)
4. [Component Architecture](#-component-architecture)
5. [Data Flow](#-data-flow)
6. [Database Schema](#-database-schema)
7. [API Architecture](#-api-architecture)
8. [Deployment Architecture](#-deployment-architecture)
9. [Security Architecture](#-security-architecture)
10. [Scalability Considerations](#-scalability-considerations)

---

## 📐 System Overview

Face Attendance System is a **hybrid full-stack application** combining:

- **Frontend**: Express.js-based Node.js HTTP server (Port 3000)
- **Backend**: Spring Boot REST API (Port 8080)
- **Database**: H2 (in-memory development, file-based production)
- **Integration**: CORS-enabled communication between frontend and backend

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                          │
│                      (http://localhost:3000)                    │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/REST
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXPRESS.JS FRONTEND                          │
│                    (Node.js Application)                        │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Static Assets: HTML, CSS, JavaScript, Camera Widget   │  │
│  │  Port: 3000                                             │  │
│  │  Dependencies: Multer, CORS, Express-Static            │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ CORS-Enabled REST Calls
                         │ http://localhost:8080/api
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                   SPRING BOOT BACKEND API                       │
│                     (Java Application)                          │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Controller Layer (REST Endpoints)                       │ │
│  │  ├─ AttendanceController (/api/attendance)             │ │
│  │  └─ StudentController (implicit, via repositories)     │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ▼                                                             │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Service Layer (Business Logic)                          │ │
│  │  └─ FaceRecognitionService (JavaCV Integration)        │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ▼                                                             │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Repository Layer (Data Access - Spring Data JPA)       │ │
│  │  ├─ StudentRepository                                   │ │
│  │  └─ AttendanceRepository                                │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ▼                                                             │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Entity Models                                           │ │
│  │  ├─ Student.java                                        │ │
│  │  ├─ AttendanceRecord.java                               │ │
│  │  └─ Relationships (Student 1:Many Attendance)           │ │
│  └──────────────────────────────────────────────────────────┘ │
│  Port: 8080                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │ JDBC Connections
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    H2 DATABASE ENGINE                           │
│  ├─ Memory Mode (Dev): jdbc:h2:mem:testdb                      │
│  └─ File Mode (Prod): jdbc:h2:./data/attendance-db             │
│                                                                 │
│  Tables:                                                        │
│  ├─ STUDENT (id, name, email, face_data, created_at)          │
│  ├─ ATTENDANCE_RECORD (id, student_id, timestamp, status)      │
│  └─ Indexes on student_id, timestamp for performance           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Architecture Patterns

### 1. **Layered Architecture (Spring Boot)**

```
┌─────────────────────────────────────┐
│     REST API Controller Layer       │
│  (HTTP Request/Response Handling)   │
└──────────────────┬──────────────────┘
                   ▼
┌─────────────────────────────────────┐
│       Service/Business Layer        │
│  (Business Logic, Validation)       │
└──────────────────┬──────────────────┘
                   ▼
┌─────────────────────────────────────┐
│   Repository/Data Access Layer      │
│  (Persistence, Queries)             │
└──────────────────┬──────────────────┘
                   ▼
┌─────────────────────────────────────┐
│         Database Layer              │
│  (H2 Database)                      │
└─────────────────────────────────────┘
```

### 2. **Separation of Concerns**

| Layer | Responsibility | Technology |
|-------|-----------------|------------|
| **Presentation** | UI, User interaction, Form submission | Express.js, HTML, CSS, JavaScript |
| **API** | REST endpoints, request validation, response formatting | Spring Boot, Jackson, ValidationConfig |
| **Business Logic** | Core algorithms, rules, calculations | Java Services, JavaCV |
| **Persistence** | Data storage, querying, transactions | Spring Data JPA, Hibernate, H2 |
| **Database** | Data storage and retrieval | H2 Database |

### 3. **Model-View-Controller (MVC) Pattern**

- **Model**: `Student.java`, `AttendanceRecord.java` (JPA Entities)
- **View**: HTML templates served by Express.js
- **Controller**: `AttendanceController.java` (REST endpoints)

---

## 💾 Technology Stack

### Backend (Java)

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Language | Java | 25 LTS | Core application language |
| Framework | Spring Boot | 3.2.0 | Application framework |
| Web | Spring Web | 3.2.0 | REST API endpoints |
| Database | Spring Data JPA | 3.2.0 | ORM and data access |
| ORM | Hibernate | Latest | Database mapping |
| Database Driver | H2 | Latest | Embedded database |
| Face Recognition | JavaCV | 1.5.9 | Face detection/recognition |
| Build Tool | Maven | 3.9.6 | Dependency management |
| Logging | SLF4J/Logback | Latest | Logging framework |

### Frontend (Node.js)

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Runtime | Node.js | 18.x+ | JavaScript runtime |
| Server | Express.js | 4.18.2 | HTTP server |
| File Upload | Multer | 1.4.5 | Multi-part form data |
| CORS | CORS | 2.8.5 | Cross-origin requests |
| Package Manager | npm | Latest | Dependency management |

### Database

| Component | Technology | Configuration | Purpose |
|-----------|------------|--|---------|
| Type | H2 Database | Embedded | In-memory/file-based SQL database |
| Connection Pool | HikariCP | Configured in pom.xml | High-performance connection pooling |
| Dialect | H2Dialect | Hibernate property | SQL dialect for Hibernate |

### Deployment

| Component | Technology | Purpose |
|-----------|------------|---------|
| Containerization | Docker | Application containerization |
| Orchestration | Docker Compose | Multi-container orchestration |
| Java Runtime | OpenJDK/Oracle JDK 25 | Java execution environment |

---

## 🔧 Component Architecture

### 1. Backend Components

#### **MainApplication.java**
- Spring Boot entry point
- Application initialization
- Component scanning
- Annotation: `@SpringBootApplication`

```
MainApplication
├── Initializes Spring Context
├── Configures Embedded Tomcat (port 8080)
├── Auto-configures DataSource (H2)
├── Enables Component Scanning
└── Starts Application
```

#### **AttendanceController.java**
REST endpoint handler for attendance operations
- Handles HTTP requests
- Routes to appropriate services
- Returns JSON responses
- Base path: `/api/attendance`

**Key Endpoints**:
```
POST   /api/attendance/record           ← Record attendance
GET    /api/attendance/records          ← Get all records
GET    /api/attendance/records/{id}     ← Get specific record
PUT    /api/attendance/records/{id}     ← Update record
DELETE /api/attendance/records/{id}     ← Delete record
GET    /api/attendance/report           ← Get attendance report
```

#### **FaceRecognitionService.java**
Core service for face processing
- Face detection using JavaCV
- Pattern matching
- Recognition algorithms
- Called by controller on attendance recording

**Key Methods**:
```java
detectFace(Mat image) → Face coordinates
extractFaceFeatures(Mat face) → Feature vector
matchFace(features1, features2) → Confidence score
recordAttendance(studentId, confidence) → AttendanceRecord
```

#### **StudentRepository.java**
JPA Repository for Student entity
- Extends `JpaRepository<Student, Long>`
- Query methods: findByName, findByEmail
- Provided by Spring Data JPA

#### **AttendanceRepository.java**
JPA Repository for AttendanceRecord entity
- Extends `JpaRepository<AttendanceRecord, Long>`
- Query methods: findByStudentId, findByDateRange
- Used for attendance queries and reports

### 2. Entity Models

#### **Student.java** (JPA Entity)
```java
@Entity
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String email;
    @Lob
    private byte[] faceData;        // Face encoding/recognition data
    private LocalDateTime createdAt;
    
    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<AttendanceRecord> attendanceRecords;
}
```

#### **AttendanceRecord.java** (JPA Entity)
```java
@Entity
public class AttendanceRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;
    
    private LocalDateTime timestamp;
    private String status;          // PRESENT, ABSENT, LATE
    private Double confidence;      // Face match confidence
}
```

---

## 📊 Data Flow

### Attendance Recording Flow

```
Step 1: User opens camera interface (index.html)
        │
        ▼
Step 2: User initiates face scan
        │
        ▼
Step 3: Express.js captures video frame (Port 3000)
        │
        ├─→ File upload via Multer
        │   HTTP POST /api/attendance/record
        │   Content-Type: multipart/form-data
        │   (image + studentId)
        │
        ▼ (CORS-enabled)
Step 4: Spring Boot AttendanceController receives request (Port 8080)
        │
        ├─→ Validates image and studentId
        │
        ▼
Step 5: FaceRecognitionService processes face
        │
        ├─→ Load image (JavaCV)
        ├─→ Detect faces (OpenCV algorithm)
        ├─→ Extract face features
        ├─→ Query Student DB for registered faces
        ├─→ Match against stored face data
        ├─→ Calculate confidence score
        │
        ▼
Step 6: StudentRepository retrieves student
        │
        ├─→ JDBC query to H2 Database
        ├─→ SELECT * FROM student WHERE id = ?
        │
        ▼
Step 7: Verification
        │
        ├─→ IF confidence > threshold:
        │   ├─→ Create AttendanceRecord
        │   ├─→ Set status = PRESENT
        │   ├─→ Save to H2 Database
        │   └─→ Return success response
        │
        ├─→ ELSE:
        │   └─→ Return failure response
        │
        ▼
Step 8: Spring Boot returns JSON response
        │
        ├─→ HTTP 200 OK
        ├─→ {"status": "success", "message": "Attendance recorded"}
        │
        ▼ (CORS-enabled)
Step 9: Express.js/Frontend receives response
        │
        ├─→ Updates UI with result
        ├─→ Displays "Attendance Recorded" message
        │
        ▼
Step 10: User sees confirmation
```

---

## 🗄️ Database Schema

### STUDENT Table
```sql
CREATE TABLE STUDENT (
    ID              BIGINT PRIMARY KEY AUTO_INCREMENT,
    NAME            VARCHAR(255) NOT NULL,
    EMAIL           VARCHAR(255) UNIQUE,
    FACE_DATA       LONGBLOB,           -- Face encodings/data
    CREATED_AT      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_name (NAME),
    INDEX idx_email (EMAIL)
);
```

### ATTENDANCE_RECORD Table
```sql
CREATE TABLE ATTENDANCE_RECORD (
    ID          BIGINT PRIMARY KEY AUTO_INCREMENT,
    STUDENT_ID  BIGINT NOT NULL,
    TIMESTAMP   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    STATUS      VARCHAR(20),            -- PRESENT, ABSENT, LATE
    CONFIDENCE  DECIMAL(3,2),           -- Face match confidence (0-1)
    
    FOREIGN KEY (STUDENT_ID) REFERENCES STUDENT(ID),
    INDEX idx_student_id (STUDENT_ID),
    INDEX idx_timestamp (TIMESTAMP),
    INDEX idx_status (STATUS)
);
```

### Relationships
```
STUDENT (1) ──── (Many) ATTENDANCE_RECORD
  │ id (PK)              │ student_id (FK)
  │                      │
  └── One student can have many attendance records
```

---

## 🔌 API Architecture

### REST API Structure

```
BASE URL: http://localhost:8080/api

Attendance Endpoints:
├── POST   /attendance/record              (Record new attendance)
├── GET    /attendance/records             (List all records)
├── GET    /attendance/records/{id}        (Get specific record)
├── PUT    /attendance/records/{id}        (Update record)
├── DELETE /attendance/records/{id}        (Delete record)
└── GET    /attendance/report              (Generate report)

Student Endpoints (via repositories):
├── GET    /students                       (List all students)
├── POST   /students                       (Create student)
├── GET    /students/{id}                  (Get student)
└── PUT    /students/{id}                  (Update student)
```

### Request/Response Format

**Request Example** (Record Attendance):
```json
POST /api/attendance/record
Content-Type: multipart/form-data

{
  "image": <binary file>,
  "studentId": 1
}
```

**Response Example** (Success):
```json
HTTP 200 OK
Content-Type: application/json

{
  "status": "success",
  "message": "Attendance recorded successfully",
  "data": {
    "recordId": 123,
    "studentId": 1,
    "studentName": "John Doe",
    "timestamp": "2026-04-15T10:30:00Z",
    "confidence": 0.95
  }
}
```

---

## 🚀 Deployment Architecture

### Development Deployment
```
Developer Machine
├── Java 25 JDK
├── Maven 3.9.6
├── Node.js 18+
├── Spring Boot App (mvn spring-boot:run) on :8080
├── Express App (npm start) on :3000
└── H2 Database (in-memory)
```

### Production Deployment
```
Production Server
├── Java 25 Runtime
├── Docker Container 1: Java Backend (Spring Boot JAR)
├── Docker Container 2: Node.js Frontend (Express)
├── Docker Network: backend-frontend connectivity
├── H2 Database (file-based: ./data/attendance-db)
└── Volumes: /data (persistence), /logs (logging)
```

### Docker Architecture
```
Docker Host
├── Container: backend (spring-boot:java25)
│   ├── JAVA_HOME=/usr/local/openjdk-25
│   ├── IMG: Custom Java 25 image
│   ├── Port: 8080 → Host
│   └── Volume: /data → Persistence
│
├── Container: frontend (node:18-alpine)
│   ├── IMG: Node.js 18 Alpine (minimal)
│   ├── Port: 3000 → Host
│   └── Dependencies: npm install
│
└── Network: bridge (backend ↔ frontend communication)
```

---

## 🔒 Security Architecture

### Current Implementations
- ✅ CORS configuration (configurable origins)
- ✅ Input validation
- ✅ File upload validation
- ✅ Database parameterized queries (Hibernate)
- ✅ H2 console disabled in production

### Recommended Enhancements
- [ ] Spring Security (Authentication/Authorization)
- [ ] JWT token-based API security
- [ ] HTTPS/TLS encryption
- [ ] Rate limiting (Spring Cloud Gateway)
- [ ] API key authentication
- [ ] Input sanitization (XSS prevention)
- [ ] CSRF protection
- [ ] SQL injection prevention (already via Hibernate)

---

## 📈 Scalability Considerations

### Single Instance (Current)
```
Limitations:
├── Max concurrent users: ~100 (single server)
├── Database: H2 (single-file, no replication)
├── Memory: Limited by JVM heap size
└── Storage: Filesystem limited
```

### Horizontal Scaling (Future)
```
Improvements needed:
├── Replace H2 with PostgreSQL (distributed)
├── Load Balancer (Nginx/HAProxy)
├── Multiple Spring Boot instances
├── Separate Frontend servers
├── Distributed caching (Redis)
├── Microservices architecture
└── Container orchestration (Kubernetes)
```

### Performance Optimization
```
Implemented:
├── HikariCP connection pooling
├── JPA entity caching
├── Database indexes on frequently queried fields
└── HTTP compression (gzip)

Recommended:
├── Query optimization and pagination
├── CDN for static assets
├── Image compression/optimization
├── Database query caching
├── Application-level caching
└── Async processing for heavy operations
```

---

## 📚 Design Decisions

### Why Spring Boot?
- Rapid development with auto-configuration
- Excellent JPA/database support
- Production-ready defaults
- Large ecosystem and community
- Seamless Java 25 support

### Why Express.js Frontend?
- Lightweight HTTP server
- Simple static file serving
- Easy CORS configuration
- Low resource requirements
- Good for simple UI applications

### Why JAV ACV for Face Recognition?
- OpenCV library wrapper (proven algorithm)
- Cross-platform compatibility
- Active maintenance
- Verified compatibility with Java 25
- Good performance

### Why H2 Database?
- No separate database installation (development)
- Embedded SQLpersistence option
- JDBC compatibility
- Quick prototyping
- Optional upgrade path to PostgreSQL

---

## 🔄 Component Interaction Summary

```
User Interface (HTML/CSS/JS)
    ↓↑ HTTP (CORS)
Express.js Server (Port 3000)
    ↓↑ REST API Calls (CORS-enabled)
Spring Boot API (Port 8080)
    ├─ AttendanceController
    ├─ FaceRecognitionService
    ├─ StudentRepository
    └─ AttendanceRepository
        ↓↑ JDBC
    H2 Database
        ├── STUDENT table
        └── ATTENDANCE_RECORD table
```

---

## 📞 Architecture Support

For questions about architectural decisions, see:
- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Setup and configuration
- [README.md](README.md) - Project overview
- [API_REFERENCE.md](API_REFERENCE.md) - API endpoint details
- [Dockerfile](Dockerfile) - Container configuration
- [docker-compose.yml](docker-compose.yml) - Multi-container setup

---

**End of Architecture Documentation**

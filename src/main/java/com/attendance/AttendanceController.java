package com.attendance;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import com.attendance.AttendanceRecord;
import com.attendance.Student;
import com.attendance.AttendanceRepository;
import com.attendance.StudentRepository;
import com.attendance.FaceRecognitionService;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private AttendanceRepository attendanceRepository;
    
    @Autowired
    private FaceRecognitionService faceRecognitionService;

    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(@RequestBody Map<String, Object> request) {
        try {
            String studentId = (String) request.get("studentId");
            String name = (String) request.get("name");
            String faceEncoding = faceRecognitionService.encodeFace(readFaceDescriptor(request));
            Student student = new Student(studentId, name, faceEncoding);
            studentRepository.save(student);
            return ResponseEntity.ok(Map.of("success", true, "message", "Student registered successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    @PostMapping("/register-face")
    public ResponseEntity<?> registerFace(Authentication authentication,
                                          @RequestBody Map<String, Object> request) {
        try {
            List<Double> descriptor = readFaceDescriptor(request);
            String username = authentication.getName();
            Student student = studentRepository.findByUsername(username).orElseThrow();
            student.setFaceEncoding(faceRecognitionService.encodeFace(descriptor));
            studentRepository.save(student);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Face registered successfully",
                "studentId", student.getStudentId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/mark")
    public ResponseEntity<?> markAttendance(Authentication authentication,
                                            @RequestBody Map<String, Object> request) {
        try {
            List<Double> descriptor = readFaceDescriptor(request);
            Student account = studentRepository.findByUsername(authentication.getName()).orElseThrow();
            if (account.getFaceEncoding() == null || account.getFaceEncoding().isBlank()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Register your face for this account before marking attendance"
                ));
            }

            if (!faceRecognitionService.matchesFace(descriptor, account.getFaceEncoding())) {
                return ResponseEntity.ok(Map.of(
                    "success", false,
                    "message", "The detected face does not match the signed-in account"
                ));
            }

            double confidence = 1.0 - faceRecognitionService.faceDistance(descriptor, account.getFaceEncoding());
            String studentId = account.getStudentId();
            String studentName = account.getName();
            Map<String, String> student = Map.of("studentId", studentId, "name", studentName);
            String today = LocalDate.now().toString();
            if (attendanceRepository.findByAttendanceDate(today).stream()
                    .anyMatch(record -> record.getStudentId().equals(studentId))) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Attendance already marked for today"));
            }
            AttendanceRecord record = new AttendanceRecord(studentId, studentName, confidence);
            attendanceRepository.save(record);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Attendance marked successfully",
                "student", student,
                "confidence", confidence
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    @GetMapping("/today")
    public ResponseEntity<?> getTodayAttendance() {
        String today = LocalDate.now().toString();
        List<Map<String, Object>> attendance = new ArrayList<>();
        
        List<Object[]> records = attendanceRepository.findTodayAttendance(today);
        for (Object[] record : records) {
            attendance.add(Map.of(
                "studentId", record[0],
                "studentName", record[1]
            ));
        }
        
        return ResponseEntity.ok(Map.of(
            "todayAttendance", attendance,
            "date", today
        ));
    }

    @GetMapping("/students")
    public ResponseEntity<?> getAllStudents() {
        List<Map<String, Object>> registeredStudents = studentRepository.findAll().stream()
            .filter(student -> student.getFaceEncoding() != null && !student.getFaceEncoding().isBlank())
            .map(student -> Map.<String, Object>of(
                "studentId", student.getStudentId(),
                "name", student.getName()
            ))
            .toList();
        return ResponseEntity.ok(Map.of(
            "success", true,
            "students", registeredStudents,
            "total", registeredStudents.size()
        ));
    }

    @GetMapping("/records")
    public ResponseEntity<?> getAllAttendanceRecords() {
        List<AttendanceRecord> records = attendanceRepository.findAll();
        return ResponseEntity.ok(Map.of(
            "status", "success",
            "data", records,
            "total", records.size()
        ));
    }

    private List<Double> readFaceDescriptor(Map<String, Object> request) {
        Object rawDescriptor = request.get("faceDescriptor");
        if (!(rawDescriptor instanceof List<?> values)) {
            throw new IllegalArgumentException("A faceDescriptor array is required");
        }
        List<Double> descriptor = new ArrayList<>(values.size());
        for (Object value : values) {
            if (!(value instanceof Number number)) {
                throw new IllegalArgumentException("Face descriptor values must be numeric");
            }
            descriptor.add(number.doubleValue());
        }
        return descriptor;
    }
}

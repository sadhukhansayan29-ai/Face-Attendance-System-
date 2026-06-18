package com.attendance;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.attendance.entity.AttendanceRecord;
import com.attendance.entity.Student;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.StudentRepository;
import com.attendance.service.FaceRecognitionService;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080", "http://localhost:8081", "http://127.0.0.1:3000", "file://"})
public class AttendanceController {

    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private AttendanceRepository attendanceRepository;
    
    @Autowired
    private FaceRecognitionService faceRecognitionService;

    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(@RequestParam("studentId") String studentId,
                                           @RequestParam("name") String name,
                                           @RequestParam("faceImage") MultipartFile faceImage) {
        try {
            String faceEncoding = faceRecognitionService.encodeFace(faceImage);
            Student student = new Student(studentId, name, faceEncoding);
            studentRepository.save(student);
            return ResponseEntity.ok(Map.of("success", true, "message", "Student registered successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    @PostMapping("/mark")
    public ResponseEntity<?> markAttendance(@RequestParam("faceImage") MultipartFile faceImage) {
        try {
            String today = LocalDate.now().toString();
            Map<String, Object> result = faceRecognitionService.recognizeFace(faceImage);
            
            if (result.get("recognized") != null) {
                Map<String, String> student = (Map<String, String>) result.get("recognized");
                AttendanceRecord record = new AttendanceRecord(
                    student.get("studentId"), 
                    student.get("name"), 
                    (Double) result.get("confidence")
                );
                attendanceRepository.save(record);
                
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Attendance marked successfully",
                    "student", student,
                    "confidence", result.get("confidence")
                ));
            } else {
                return ResponseEntity.ok(Map.of(
                    "success", false,
                    "message", "Student not recognized"
                ));
            }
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
        List<Student> students = studentRepository.findAll();
        return ResponseEntity.ok(students);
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
}

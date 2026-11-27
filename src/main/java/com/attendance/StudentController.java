package com.attendance;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping("/check-registered")
    public Map<String, Object> checkRegistered(Authentication authentication) {
        Student student = studentRepository.findByUsername(authentication.getName()).orElseThrow();
        boolean isRegistered = student.getFaceEncoding() != null
                && !student.getFaceEncoding().isBlank();
        return Map.of(
            "success", true,
            "isRegistered", isRegistered,
            "studentId", student.getStudentId(),
            "message", isRegistered ? "Face registered" : "Face not registered yet"
        );
    }
}

package com.attendance;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.attendance.Student;
import com.attendance.StudentRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        try {
            String name = request.get("name");
            String email = request.get("email");
            String username = request.get("username");
            String password = request.get("password");

            // Validate input
            if (name == null || name.trim().isEmpty() ||
                email == null || email.trim().isEmpty() ||
                username == null || username.trim().isEmpty() ||
                password == null || password.length() < 6) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Invalid input. Password must be at least 6 characters."));
            }

            // Check if username already exists
            if (studentRepository.findByUsername(username).isPresent()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Username already exists"));
            }

            // Check if email already exists
            if (studentRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Email already registered"));
            }

            // Create new student
            Student student = new Student();
            student.setName(name);
            student.setEmail(email);
            student.setUsername(username);
            student.setPassword(passwordEncoder.encode(password));
            student.setStudentId(username); // Use username as student ID
            
            studentRepository.save(student);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Registration successful");
            response.put("userId", student.getId());
            
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", "Registration failed: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");

            if (email == null || email.trim().isEmpty() || password == null || password.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Email and password are required"));
            }

            // Try to find user by email or username
            Optional<Student> studentOpt = studentRepository.findByEmail(email);
            if (studentOpt.isEmpty()) {
                studentOpt = studentRepository.findByUsername(email);
            }

            if (studentOpt.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "User not found"));
            }

            Student student = studentOpt.get();

            if (!passwordEncoder.matches(password, student.getPassword())) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Invalid password"));
            }

            String token = jwtService.generateToken(student.getUsername());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("token", token);
            response.put("userId", student.getId());
            response.put("userName", student.getName());
            
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", "Login failed: " + e.getMessage()));
        }
    }
}

package com.attendance.service;

import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.attendance.entity.Student;
import com.attendance.repository.StudentRepository;

@Service
public class FaceRecognitionService {

    @Autowired
    private StudentRepository studentRepository;

    private final Random random = new Random();

    public String encodeFace(MultipartFile image) throws Exception {
        // Simulate face encoding by creating a mock descriptor
        // In a real implementation, this would use JavaCV/OpenCV to extract facial features
        byte[] imageBytes = image.getBytes();

        // Create a mock 128-dimensional face descriptor (typical for face recognition models)
        StringBuilder descriptor = new StringBuilder();
        for (int i = 0; i < 128; i++) {
            descriptor.append(random.nextFloat()).append(",");
        }

        // Remove last comma and encode
        String faceDescriptor = descriptor.substring(0, descriptor.length() - 1);
        return Base64.getEncoder().encodeToString(faceDescriptor.getBytes());
    }

    public Map<String, Object> recognizeFace(MultipartFile image) throws Exception {
        // Generate a mock descriptor for the input image
        String inputDescriptor = encodeFace(image);

        // Get all registered students
        List<Student> students = studentRepository.findAll();

        if (students.isEmpty()) {
            return Map.of("recognized", null, "confidence", 0.0);
        }

        // Simulate face matching - in a real system, this would compare face descriptors
        // For demo purposes, randomly select a student with high confidence
        Student recognizedStudent = students.get(random.nextInt(students.size()));
        double confidence = 0.75 + (random.nextDouble() * 0.20); // Random confidence between 0.75-0.95

        // Sometimes return no match to simulate recognition failures
        if (random.nextDouble() < 0.1) { // 10% chance of no match
            return Map.of("recognized", null, "confidence", 0.0);
        }

        Map<String, String> studentInfo = new HashMap<>();
        studentInfo.put("studentId", recognizedStudent.getStudentId());
        studentInfo.put("name", recognizedStudent.getName());

        return Map.of(
            "recognized", studentInfo,
            "confidence", confidence
        );
    }
}

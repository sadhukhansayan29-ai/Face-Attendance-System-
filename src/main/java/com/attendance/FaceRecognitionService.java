package com.attendance;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class FaceRecognitionService {
    private static final double MAX_FACE_DISTANCE = 0.55;

    @Autowired
    private StudentRepository studentRepository;

    public String encodeFace(List<Double> descriptor) {
        validateDescriptor(descriptor);
        List<String> values = new ArrayList<>(descriptor.size());
        for (Double value : descriptor) {
            values.add(value.toString());
        }
        return String.join(",", values);
    }

    public Map<String, Object> recognizeFace(List<Double> descriptor) {
        validateDescriptor(descriptor);
        Student bestMatch = null;
        double bestDistance = Double.POSITIVE_INFINITY;

        for (Student student : studentRepository.findAll()) {
            if (student.getFaceEncoding() == null || student.getFaceEncoding().isBlank()) {
                continue;
            }
            try {
                double distance = euclideanDistance(descriptor, student.getFaceEncoding());
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestMatch = student;
                }
            } catch (RuntimeException ignored) {
                // Ignore malformed legacy descriptors.
            }
        }

        if (bestMatch == null || bestDistance > MAX_FACE_DISTANCE) {
            Map<String, Object> result = new HashMap<>();
            result.put("recognized", null);
            result.put("confidence", 0.0);
            return result;
        }

        double confidence = Math.max(0.0, Math.min(1.0, 1.0 - bestDistance));
        Map<String, String> studentInfo = new HashMap<>();
        studentInfo.put("studentId", bestMatch.getStudentId());
        studentInfo.put("name", bestMatch.getName());
        return Map.of("recognized", studentInfo, "confidence", confidence);
    }

    public double faceDistance(List<Double> descriptor, String encodedDescriptor) {
        validateDescriptor(descriptor);
        return euclideanDistance(descriptor, encodedDescriptor);
    }

    public boolean matchesFace(List<Double> descriptor, String encodedDescriptor) {
        return encodedDescriptor != null
                && !encodedDescriptor.isBlank()
                && faceDistance(descriptor, encodedDescriptor) <= MAX_FACE_DISTANCE;
    }

    private void validateDescriptor(List<Double> descriptor) {
        if (descriptor == null || descriptor.size() != 128) {
            throw new IllegalArgumentException("A 128-value face descriptor is required");
        }
        for (Double value : descriptor) {
            if (value == null || !Double.isFinite(value)) {
                throw new IllegalArgumentException("Invalid face descriptor");
            }
        }
    }

    private double euclideanDistance(List<Double> descriptor, String encodedDescriptor) {
        String[] values = encodedDescriptor.split(",");
        if (values.length != descriptor.size()) {
            throw new IllegalArgumentException("Descriptor dimension mismatch");
        }
        double squaredDistance = 0.0;
        for (int i = 0; i < values.length; i++) {
            double difference = descriptor.get(i) - Double.parseDouble(values[i]);
            squaredDistance += difference * difference;
        }
        return Math.sqrt(squaredDistance);
    }
}

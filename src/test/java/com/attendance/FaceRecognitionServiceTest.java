package com.attendance;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

class FaceRecognitionServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private FaceRecognitionService service;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void recognizesMatchingDescriptor() {
        List<Double> descriptor = uniformDescriptor(0.1);
        Student student = new Student("STU001", "Test Student", descriptorToString(descriptor));
        when(studentRepository.findAll()).thenReturn(List.of(student));

        Map<String, Object> result = service.recognizeFace(uniformDescriptor(0.11));

        @SuppressWarnings("unchecked")
        Map<String, String> recognized = (Map<String, String>) result.get("recognized");
        assertNotNull(recognized);
        assertEquals("STU001", recognized.get("studentId"));
    }

    @Test
    void rejectsDistantDescriptor() {
        Student student = new Student("STU001", "Test Student", descriptorToString(uniformDescriptor(-1.0)));
        when(studentRepository.findAll()).thenReturn(List.of(student));

        Map<String, Object> result = service.recognizeFace(uniformDescriptor(1.0));

        assertNull(result.get("recognized"));
    }

    @Test
    void matchesDescriptorAgainstSignedInStudent() {
        assertTrue(service.matchesFace(
                uniformDescriptor(0.11),
                descriptorToString(uniformDescriptor(0.1))));
    }

    @Test
    void rejectsDescriptorThatDoesNotMatchSignedInStudent() {
        assertFalse(service.matchesFace(
                uniformDescriptor(1.0),
                descriptorToString(uniformDescriptor(-1.0))));
    }

    private List<Double> uniformDescriptor(double value) {
        List<Double> descriptor = new ArrayList<>(128);
        for (int i = 0; i < 128; i++) {
            descriptor.add(value);
        }
        return descriptor;
    }

    private String descriptorToString(List<Double> descriptor) {
        return descriptor.stream().map(String::valueOf).reduce((a, b) -> a + "," + b).orElse("");
    }
}

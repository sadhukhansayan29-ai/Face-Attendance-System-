-- Sample Data for Testing

-- Insert sample students
INSERT INTO students (student_id, name, face_encoding, created_at) VALUES
('STU001', 'John Doe', 'face_encoding_data_1', CURRENT_TIMESTAMP),
('STU002', 'Jane Smith', 'face_encoding_data_2', CURRENT_TIMESTAMP),
('STU003', 'Mike Johnson', 'face_encoding_data_3', CURRENT_TIMESTAMP);

-- Insert sample attendance records
INSERT INTO attendance_records (student_id, student_name, check_in_time, attendance_date, confidence) VALUES
('STU001', 'John Doe', CURRENT_TIMESTAMP, CURRENT_DATE, 0.98),
('STU002', 'Jane Smith', CURRENT_TIMESTAMP, CURRENT_DATE, 0.96),
('STU003', 'Mike Johnson', CURRENT_TIMESTAMP, CURRENT_DATE, 0.95);

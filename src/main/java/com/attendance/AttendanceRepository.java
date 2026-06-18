package com.attendance.repository;

import com.attendance.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByAttendanceDate(String date);
    
    @Query("SELECT DISTINCT ar.studentId, ar.studentName FROM AttendanceRecord ar WHERE ar.attendanceDate = ?1")
    List<Object[]> findTodayAttendance(String date);
}

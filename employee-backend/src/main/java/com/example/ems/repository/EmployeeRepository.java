package com.example.ems.repository;

import com.example.ems.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {
    
    boolean existsByEmail(String email);
    boolean existsByEmployeeCode(String employeeCode);
    
    boolean existsByEmailAndIdNot(String email, Long id);
    boolean existsByEmployeeCodeAndIdNot(String employeeCode, Long id);
    
    @Modifying
    @Query("UPDATE Employee e SET e.deleted = true WHERE e.id = :id")
    int softDelete(Long id);

    @Query("SELECT e.employeeCode FROM Employee e ORDER BY e.id DESC LIMIT 1")
    Optional<String> findLatestEmployeeCode();
}

package com.example.ems.service;

import com.example.ems.dto.EmployeeRequest;
import com.example.ems.dto.EmployeeResponse;
import com.example.ems.dto.PageResponse;
import com.example.ems.entity.Employee;
import com.example.ems.exception.DuplicateFieldException;
import com.example.ems.exception.ResourceNotFoundException;
import com.example.ems.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> getEmployees(String search, String sortBy, String sortDir, int page, int size) {
        
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        
        Sort sort = Sort.by(direction, "id"); // Default
        if ("name".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(direction, "firstName").and(Sort.by(direction, "lastName"));
        } else if ("joiningDate".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(direction, "joiningDate");
        } else if ("salary".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(direction, "salary");
        }

        Pageable pageable = PageRequest.of(page, size, sort);
        
        Specification<Employee> spec = (root, query, cb) -> {
            if (search == null || search.trim().isEmpty()) {
                return cb.conjunction();
            }
            
            String searchPattern = "%" + search.trim().toLowerCase() + "%";
            
            List<Predicate> predicates = new ArrayList<>();
            
            predicates.add(cb.like(cb.lower(root.get("employeeCode")), searchPattern));
            
            // First + Last name combination
            predicates.add(cb.like(
                cb.lower(cb.concat(cb.concat(root.get("firstName"), " "), root.get("lastName"))),
                searchPattern
            ));
            
            // Department enum search using casting to string
            predicates.add(cb.like(
                cb.lower(root.get("department").as(String.class)),
                searchPattern
            ));
            
            return cb.or(predicates.toArray(new Predicate[0]));
        };

        Page<Employee> employeePage = employeeRepository.findAll(spec, pageable);

        List<EmployeeResponse> content = employeePage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PageResponse.<EmployeeResponse>builder()
                .content(content)
                .totalElements(employeePage.getTotalElements())
                .totalPages(employeePage.getTotalPages())
                .page(employeePage.getNumber())
                .size(employeePage.getSize())
                .build();
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployee(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToResponse(employee);
    }

    /**
     * Generates the next employee code in the format EMP001, EMP002, ..., EMP999, EMP1000, etc.
     */
    private String generateNextEmployeeCode() {
        Optional<String> latestCode = employeeRepository.findLatestEmployeeCode();
        int nextNumber = 1;
        if (latestCode.isPresent()) {
            Pattern pattern = Pattern.compile("^EMP(\\d+)$");
            Matcher matcher = pattern.matcher(latestCode.get());
            if (matcher.matches()) {
                nextNumber = Integer.parseInt(matcher.group(1)) + 1;
            } else {
                // Fallback: count all employees + 1 if format doesn't match
                nextNumber = (int) employeeRepository.count() + 1;
            }
        }
        return String.format("EMP%03d", nextNumber);
    }

    /**
     * Public method to get the next auto-generated employee code (for the frontend to display).
     */
    public String getNextEmployeeCode() {
        return generateNextEmployeeCode();
    }

    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateFieldException("email", "Email already exists");
        }

        // Auto-generate the employee code
        String employeeCode = generateNextEmployeeCode();

        Employee employee = Employee.builder()
                .employeeCode(employeeCode)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .mobile(request.getMobile())
                .gender(request.getGender())
                .dob(request.getDob())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .salary(request.getSalary())
                .joiningDate(request.getJoiningDate())
                .address(request.getAddress())
                .photoUrl(request.getPhotoUrl())
                // active defaults to true
                // deleted defaults to false
                .build();

        Employee saved = employeeRepository.save(employee);
        return mapToResponse(saved);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        // Check for duplicates excluding self
        if (employeeRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new DuplicateFieldException("email", "Email already exists");
        }
        if (employeeRepository.existsByEmployeeCodeAndIdNot(request.getEmployeeCode(), id)) {
            throw new DuplicateFieldException("employeeCode", "Employee code already exists");
        }

        employee.setEmployeeCode(request.getEmployeeCode());
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setMobile(request.getMobile());
        employee.setGender(request.getGender());
        employee.setDob(request.getDob());
        employee.setDepartment(request.getDepartment());
        employee.setDesignation(request.getDesignation());
        employee.setSalary(request.getSalary());
        employee.setJoiningDate(request.getJoiningDate());
        employee.setAddress(request.getAddress());
        employee.setPhotoUrl(request.getPhotoUrl());
        
        if (request.getActive() != null) {
            employee.setActive(request.getActive());
        }
        if (request.getDeleted() != null) {
            employee.setDeleted(request.getDeleted());
        }

        Employee updated = employeeRepository.save(employee);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        employeeRepository.softDelete(id);
    }

    private EmployeeResponse mapToResponse(Employee employee) {
        return EmployeeResponse.builder()
                .id(employee.getId())
                .employeeCode(employee.getEmployeeCode())
                .firstName(employee.getFirstName())
                .lastName(employee.getLastName())
                .email(employee.getEmail())
                .mobile(employee.getMobile())
                .gender(employee.getGender())
                .dob(employee.getDob())
                .department(employee.getDepartment())
                .designation(employee.getDesignation())
                .salary(employee.getSalary())
                .joiningDate(employee.getJoiningDate())
                .active(employee.getActive())
                .deleted(employee.getDeleted())
                .address(employee.getAddress())
                .photoUrl(employee.getPhotoUrl())
                .build();
    }
}

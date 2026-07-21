package com.example.ems.dto;

import com.example.ems.entity.DepartmentType;
import com.example.ems.entity.DesignationType;
import com.example.ems.entity.GenderType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class EmployeeResponse {
    
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String email;
    private String mobile;
    private GenderType gender;
    private LocalDate dob;
    private DepartmentType department;
    private DesignationType designation;
    private BigDecimal salary;
    private LocalDate joiningDate;
    private Boolean active;
    private Boolean deleted;
    private String address;
    private String photoUrl;
}

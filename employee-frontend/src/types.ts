/**
 * Shared Type Definitions for the Employee Management System
 */

export enum EmploymentStatus {
  ACTIVE = 'ACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  TERMINATED = 'TERMINATED'
}

export enum Department {
  ENGINEERING = 'ENGINEERING',
  HR = 'HR',
  SALES = 'SALES',
  MARKETING = 'MARKETING',
  FINANCE = 'FINANCE',
  LEGAL = 'LEGAL',
  DESIGN = 'DESIGN'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-'
}

export enum MaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED',
  DIVORCED = 'DIVORCED',
  WIDOWED = 'WIDOWED'
}

export interface Employee {
  id?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: Gender | string;
  joiningDate: string; // YYYY-MM-DD
  department: Department | string;
  designation: string;
  status: EmploymentStatus | string;
  salary: number;
  nationalId: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bloodGroup: BloodGroup | string;
  maritalStatus: MaritalStatus | string;
  bankName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeaveEmployees: number;
  averageTenure: string; // e.g., "3.2 Years"
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number; // current page index, 0-based
  first: boolean;
  last: boolean;
}

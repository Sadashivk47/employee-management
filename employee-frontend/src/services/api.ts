import axios, { AxiosError } from 'axios';
import { Employee, DashboardStats, LoginResponse, PaginatedResponse } from '../types';

// Retrieve base URL from Vite environment variables or default to local Spring Boot backend
const API_BASE_URL = ((import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flag to track if the backend is unreachable (triggers visual warning banner & mock fallback)
let isBackendUnreachable = false;
let onNetworkStateChange: ((unreachable: boolean) => void) | null = null;

export const setNetworkStateListener = (listener: (unreachable: boolean) => void) => {
  onNetworkStateChange = listener;
  // Trigger initial call
  listener(isBackendUnreachable);
};

// --- In-Memory Mock Database for Preview Fallback ---
// This ensures that if the Spring Boot backend is not running yet, the preview iframe remains fully interactive and visual.
export const normalizeEmployee = (emp: any): Employee => {
  if (!emp) return emp;
  
  // Normalize status mapped via active and deleted DB flags
  let status = 'ACTIVE';
  if (emp.active === true && emp.deleted === false) {
    status = 'ACTIVE';
  } else if (emp.active === false && emp.deleted === false) {
    status = 'ON_LEAVE';
  } else if (emp.active === false && emp.deleted === true) {
    status = 'TERMINATED';
  } else if (emp.status === 'ON_LEAVE') {
    status = 'ON_LEAVE';
  } else if (emp.status === 'TERMINATED') {
    status = 'TERMINATED';
  }
  
  return {
    ...emp,
    id: emp.id ? Number(emp.id) : undefined,
    status,
    gender: emp.gender ? String(emp.gender).toUpperCase() : 'MALE',
    department: emp.department ? String(emp.department).toUpperCase() : 'IT',
    firstName: emp.firstName || '',
    lastName: emp.lastName || '',
    employeeCode: emp.employeeCode || '',
    email: emp.email || '',
    phoneNumber: emp.phoneNumber || emp.mobile || '',
    designation: emp.designation ? String(emp.designation).toUpperCase() : 'SOFTWARE_ENGINEER',
    salary: emp.salary ? Number(emp.salary) : 0,
    joiningDate: emp.joiningDate || new Date().toISOString().split('T')[0],
    dateOfBirth: emp.dateOfBirth || emp.dob || '1990-01-01',
    addressLine1: emp.addressLine1 || emp.address || 'Address pending in backend',
    city: emp.city || 'Pending City',
    state: emp.state || 'Pending State',
    zipCode: emp.zipCode || '00000',
    nationalId: emp.nationalId || 'ID-0000',
    emergencyContactName: emp.emergencyContactName || 'N/A',
    emergencyContactPhone: emp.emergencyContactPhone || '0000000000',
    bloodGroup: emp.bloodGroup || 'O+',
    maritalStatus: emp.maritalStatus || 'SINGLE',
    bankName: emp.bankName || 'Pending Bank',
    bankAccountNumber: emp.bankAccountNumber || '00000000',
    bankIfscCode: emp.bankIfscCode || 'IFSC0000'
  };
};

const INITIAL_MOCK_EMPLOYEES: Employee[] = [
  {
    id: 16,
    employeeCode: 'EMP016',
    firstName: 'Siddharth',
    lastName: 'Das',
    email: 'siddharth.das@example.com',
    phoneNumber: '9876543225',
    dateOfBirth: '1991-11-16',
    gender: 'MALE',
    joiningDate: '2021-02-08',
    department: 'IT',
    designation: 'SOFTWARE_ENGINEER',
    status: 'ACTIVE',
    salary: 62000,
    nationalId: 'Aadhar-1234',
    addressLine1: 'Kukatpally, Hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    zipCode: '500072',
    emergencyContactName: 'Sanjay Das',
    emergencyContactPhone: '9876543221',
    bloodGroup: 'O+',
    maritalStatus: 'SINGLE',
    bankName: 'HDFC Bank',
    bankAccountNumber: '50100234567891',
    bankIfscCode: 'HDFC0000016'
  },
  {
    id: 1,
    employeeCode: 'EMP-2022-042',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah.connor@cyberdyne.com',
    phoneNumber: '+1 (555) 019-2831',
    dateOfBirth: '1985-11-10',
    gender: 'FEMALE',
    joiningDate: '2022-03-15',
    department: 'ENGINEERING',
    designation: 'Staff Cybersecurity Specialist',
    status: 'ACTIVE',
    salary: 135000,
    nationalId: 'SSN-982-11-2091',
    addressLine1: '4242 Resistance Way',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90001',
    emergencyContactName: 'John Connor',
    emergencyContactPhone: '+1 (555) 019-9000',
    bloodGroup: 'A+',
    maritalStatus: 'SINGLE',
    bankName: 'Federal Credit Union',
    bankAccountNumber: '98765432101',
    bankIfscCode: 'FEDC0000123'
  },
  {
    id: 2,
    employeeCode: 'EMP-2023-112',
    firstName: 'Marcus',
    lastName: 'Aurelius',
    email: 'marcus.aurelius@rome.org',
    phoneNumber: '+1 (555) 023-8841',
    dateOfBirth: '1978-04-26',
    gender: 'MALE',
    joiningDate: '2023-01-10',
    department: 'HR',
    designation: 'Director of People Operations',
    status: 'ACTIVE',
    salary: 115000,
    nationalId: 'SSN-123-45-6789',
    addressLine1: '100 Palatine Hill',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    emergencyContactName: 'Faustina the Younger',
    emergencyContactPhone: '+1 (555) 023-9999',
    bloodGroup: 'O+',
    maritalStatus: 'MARRIED',
    bankName: 'Imperial Bank',
    bankAccountNumber: '12121212121',
    bankIfscCode: 'IMPE0000456'
  },
  {
    id: 3,
    employeeCode: 'EMP-2021-089',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@designhaus.co',
    phoneNumber: '+1 (555) 089-1122',
    dateOfBirth: '1992-07-14',
    gender: 'FEMALE',
    joiningDate: '2021-06-01',
    department: 'DESIGN',
    designation: 'Principal UI/UX Designer',
    status: 'ACTIVE',
    salary: 125000,
    nationalId: 'SSN-456-78-9012',
    addressLine1: '789 Studio Blvd',
    city: 'New York',
    state: 'NY',
    zipCode: '10012',
    emergencyContactName: 'Peter Rostov',
    emergencyContactPhone: '+1 (555) 089-9988',
    bloodGroup: 'AB-',
    maritalStatus: 'SINGLE',
    bankName: 'Chase Bank',
    bankAccountNumber: '44556677889',
    bankIfscCode: 'CHAS0000001'
  },
  {
    id: 4,
    employeeCode: 'EMP-2024-003',
    firstName: 'Devon',
    lastName: 'Miles',
    email: 'devon.miles@knightfound.org',
    phoneNumber: '+1 (555) 234-5678',
    dateOfBirth: '1960-03-21',
    gender: 'MALE',
    joiningDate: '2024-02-15',
    department: 'FINANCE',
    designation: 'Chief Financial Officer',
    status: 'ON_LEAVE',
    salary: 160000,
    nationalId: 'SSN-789-01-2345',
    addressLine1: '2000 Foundation Drive',
    city: 'Seattle',
    state: 'WA',
    zipCode: '98101',
    emergencyContactName: 'Michael Knight',
    emergencyContactPhone: '+1 (555) 999-2000',
    bloodGroup: 'B+',
    maritalStatus: 'WIDOWED',
    bankName: 'Wells Fargo',
    bankAccountNumber: '11223344556',
    bankIfscCode: 'WELS0000987'
  },
  {
    id: 5,
    employeeCode: 'EMP-2023-201',
    firstName: 'Siddharth',
    lastName: 'Nair',
    email: 'siddharth.nair@techscale.io',
    phoneNumber: '+1 (555) 345-6789',
    dateOfBirth: '1990-12-05',
    gender: 'MALE',
    joiningDate: '2023-08-01',
    department: 'ENGINEERING',
    designation: 'Senior Backend Engineer',
    status: 'ACTIVE',
    salary: 110000,
    nationalId: 'SSN-234-56-7890',
    addressLine1: '500 Tech Parkway',
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    emergencyContactName: 'Priya Nair',
    emergencyContactPhone: '+1 (555) 345-9900',
    bloodGroup: 'O-',
    maritalStatus: 'MARRIED',
    bankName: 'Bank of America',
    bankAccountNumber: '99887766554',
    bankIfscCode: 'BOFA0000111'
  }
];

// Initialize mock DB from localStorage or defaults
let mockEmployees: Employee[] = (() => {
  const stored = localStorage.getItem('mock_employees');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // ignore parsing errors
    }
  }
  localStorage.setItem('mock_employees', JSON.stringify(INITIAL_MOCK_EMPLOYEES));
  return INITIAL_MOCK_EMPLOYEES;
})();

const saveMockEmployees = () => {
  localStorage.setItem('mock_employees', JSON.stringify(mockEmployees));
};

// Request Interceptor: Attach JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('employee_portal_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch 401 Unauthorized errors and Network errors
api.interceptors.response.use(
  (response) => {
    // If backend succeeds, make sure unreachable is cleared
    if (isBackendUnreachable) {
      isBackendUnreachable = false;
      onNetworkStateChange?.(false);
    }
    return response;
  },
  async (error: AxiosError) => {
    const { response, code, message } = error;

    // 1. Handle 401 Unauthorized: Clear session and redirect to Login
    if (response && response.status === 401) {
      localStorage.removeItem('employee_portal_token');
      localStorage.removeItem('employee_portal_user');
      // If we are in the browser, send them back to login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // 2. Handle Network Unreachable Errors (e.g. backend is not running at 8080)
    // If it's a network error or connection refused
    const isNetworkError = !response && (code === 'ERR_NETWORK' || message.includes('Network Error'));
    if (isNetworkError) {
      if (!isBackendUnreachable) {
        isBackendUnreachable = true;
        onNetworkStateChange?.(true);
        console.warn(`[API] Spring Boot backend at ${API_BASE_URL} is currently unreachable. Fallback simulation mode enabled.`);
      }
      
      // Let individual service handlers intercept or fallback to mock data
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

// Helper to check if we should run in simulated mode
export const isUsingMockFallback = () => {
  return isBackendUnreachable || localStorage.getItem('force_demo_mode') === 'true';
};

export const setForceDemoMode = (enabled: boolean) => {
  localStorage.setItem('force_demo_mode', enabled ? 'true' : 'false');
  window.location.reload();
};

// --- API Service Methods ---

export const authService = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    if (isUsingMockFallback()) {
      // Simulation behavior
      if (username === 'admin' && password === 'admin123') {
        const response: LoginResponse = {
          token: 'simulated-jwt-token-xyz',
          username: 'admin',
          role: 'ADMIN'
        };
        localStorage.setItem('employee_portal_token', response.token);
        localStorage.setItem('employee_portal_user', JSON.stringify(response));
        return response;
      } else {
        throw new Error('Invalid credentials. Hint: Use admin / admin123');
      }
    }

    // Real API call
    try {
      const res = await api.post<LoginResponse>('/auth/login', { username, password });
      localStorage.setItem('employee_portal_token', res.data.token);
      localStorage.setItem('employee_portal_user', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      if (isBackendUnreachable || isUsingMockFallback()) {
        return authService.login(username, password);
      }
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('employee_portal_token');
    localStorage.removeItem('employee_portal_user');
  }
};

export const employeeService = {
  // GET all employees (supports search, department, status filters, and pagination)
  getAll: async (params: {
    page?: number;
    size?: number;
    search?: string;
    department?: string;
    status?: string;
  } = {}): Promise<PaginatedResponse<Employee>> => {
    const { page = 0, size = 10, search = '', department = '', status = '' } = params;

    if (isUsingMockFallback()) {
      // Local filter logic
      let list = [...mockEmployees];

      if (search) {
        const s = search.toLowerCase();
        list = list.filter(e => 
          `${e.firstName} ${e.lastName}`.toLowerCase().includes(s) ||
          e.employeeCode.toLowerCase().includes(s) ||
          e.email.toLowerCase().includes(s) ||
          e.designation.toLowerCase().includes(s)
        );
      }

      if (department) {
        list = list.filter(e => e.department === department);
      }

      if (status) {
        list = list.filter(e => e.status === status);
      }

      const totalElements = list.length;
      const totalPages = Math.ceil(totalElements / size);
      const startIdx = page * size;
      const paginatedList = list.slice(startIdx, startIdx + size);

      return {
        content: paginatedList,
        totalPages,
        totalElements,
        size,
        number: page,
        first: page === 0,
        last: page >= totalPages - 1
      };
    }

    // Real API call (flexible enough to handle raw array or PageImpl)
    try {
      const res = await api.get<any>('/employees', { params });
      
      // If the backend returns a raw array instead of a Spring PageImpl, wrap it gracefully
      if (Array.isArray(res.data)) {
        const content = res.data.map(normalizeEmployee);
        return {
          content,
          totalPages: 1,
          totalElements: content.length,
          size: content.length || 10,
          number: 0,
          first: true,
          last: true
        };
      }
      
      if (res.data && Array.isArray(res.data.content)) {
        res.data.content = res.data.content.map(normalizeEmployee);
      } else if (res.data && !res.data.content) {
        // If it's a direct object but not an array, wrap it
        const single = normalizeEmployee(res.data);
        return {
          content: [single],
          totalPages: 1,
          totalElements: 1,
          size: 10,
          number: 0,
          first: true,
          last: true
        };
      }
      
      return res.data;
    } catch (err) {
      if (isBackendUnreachable) {
        // Retry immediately using mock if it just failed
        return employeeService.getAll(params);
      }
      throw err;
    }
  },

  // GET next auto-generated employee code
  getNextCode: async (): Promise<string> => {
    if (isUsingMockFallback()) {
      // Find the highest EMP number from mock data
      let maxNum = 0;
      mockEmployees.forEach(e => {
        const match = e.employeeCode.match(/^EMP(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });
      const nextNum = maxNum + 1;
      return `EMP${String(nextNum).padStart(3, '0')}`;
    }

    try {
      const res = await api.get<{ nextCode: string }>('/employees/next-code');
      return res.data.nextCode;
    } catch (err) {
      if (isBackendUnreachable) {
        return employeeService.getNextCode();
      }
      // Fallback if endpoint not available
      return `EMP${String(Date.now()).slice(-3)}`;
    }
  },

  // GET single employee by ID
  getById: async (id: number): Promise<Employee> => {
    if (isUsingMockFallback()) {
      const found = mockEmployees.find(e => e.id === id);
      if (!found) throw new Error('Employee not found');
      return { ...found };
    }

    try {
      const res = await api.get<Employee>(`/employees/${id}`);
      return normalizeEmployee(res.data);
    } catch (err) {
      if (isBackendUnreachable) {
        return employeeService.getById(id);
      }
      throw err;
    }
  },

  // POST create a new employee
  create: async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    if (isUsingMockFallback()) {
      const nextId = mockEmployees.length > 0 ? Math.max(...mockEmployees.map(e => e.id || 0)) + 1 : 1;
      const newEmp: Employee = {
        ...employee,
        id: nextId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockEmployees.push(newEmp);
      saveMockEmployees();
      return newEmp;
    }

    // The form now sends fields matching the backend directly
    const payload = { ...employee };

    try {
      const res = await api.post<Employee>('/employees', payload);
      return normalizeEmployee(res.data);
    } catch (err) {
      if (isBackendUnreachable) {
        return employeeService.create(employee);
      }
      throw err;
    }
  },

  // PUT update employee records
  update: async (id: number, employee: Employee): Promise<Employee> => {
    if (isUsingMockFallback()) {
      const index = mockEmployees.findIndex(e => e.id === id);
      if (index === -1) throw new Error('Employee not found');
      const updatedEmp = {
        ...mockEmployees[index],
        ...employee,
        id, // preserve ID
        updatedAt: new Date().toISOString()
      };
      mockEmployees[index] = updatedEmp;
      saveMockEmployees();
      return updatedEmp;
    }

    // The form now sends fields matching the backend directly
    const payload = { ...employee };

    try {
      const res = await api.put<Employee>(`/employees/${id}`, payload);
      return normalizeEmployee(res.data);
    } catch (err) {
      if (isBackendUnreachable) {
        return employeeService.update(id, employee);
      }
      throw err;
    }
  },

  // DELETE employee record
  delete: async (id: number): Promise<void> => {
    if (isUsingMockFallback()) {
      mockEmployees = mockEmployees.filter(e => e.id !== id);
      saveMockEmployees();
      return;
    }

    try {
      await api.delete(`/employees/${id}`);
    } catch (err) {
      if (isBackendUnreachable) {
        return employeeService.delete(id);
      }
      throw err;
    }
  },

  // GET stats (total, active, on_leave, average tenure)
  getStats: async (): Promise<DashboardStats> => {
    if (isUsingMockFallback()) {
      const total = mockEmployees.length;
      const active = mockEmployees.filter(e => e.status === 'ACTIVE').length;
      const leave = mockEmployees.filter(e => e.status === 'ON_LEAVE').length;

      // Calculate simple average tenure
      // Total years difference
      let totalYears = 0;
      mockEmployees.forEach(e => {
        const joinDate = new Date(e.joiningDate);
        const now = new Date();
        const diffMs = now.getTime() - joinDate.getTime();
        const diffYears = diffMs / (1000 * 60 * 60 * 24 * 365.25);
        totalYears += Math.max(0, diffYears);
      });
      const avgTenureValue = total > 0 ? (totalYears / total).toFixed(1) : '0.0';

      return {
        totalEmployees: total,
        activeEmployees: active,
        onLeaveEmployees: leave,
        averageTenure: `${avgTenureValue} Years`
      };
    }

    try {
      const res = await api.get<DashboardStats>('/employees/stats');
      return res.data;
    } catch (err: any) {
      // Fallback calculation if the explicit endpoint fails (e.g. 404, 405, or unmapped routing)
      if (!isBackendUnreachable && err.response?.status !== 401) {
        try {
          const fallbackRes = await employeeService.getAll({ size: 5000 });
          const emps = fallbackRes.content || [];
          
          const total = emps.length;
          const activeCount = emps.filter((e: any) => e.status === 'ACTIVE').length;
          const leaveCount = emps.filter((e: any) => e.status === 'ON_LEAVE').length;
          
          let totalYears = 0;
          emps.forEach((e: any) => {
            if (e.joiningDate) {
              const joinDate = new Date(e.joiningDate);
              const diffMs = Date.now() - joinDate.getTime();
              totalYears += Math.max(0, diffMs / (1000 * 60 * 60 * 24 * 365.25));
            }
          });
          const avgTenureValue = total > 0 ? (totalYears / total).toFixed(1) : '0.0';

          return {
            totalEmployees: total,
            activeEmployees: activeCount,
            onLeaveEmployees: leaveCount,
            averageTenure: `${avgTenureValue} Years`
          };
        } catch (innerErr) {
          console.error("Stats fallback calculation failed:", innerErr);
        }
      }

      if (isBackendUnreachable) {
        return employeeService.getStats();
      }
      return {
        totalEmployees: 0,
        activeEmployees: 0,
        onLeaveEmployees: 0,
        averageTenure: '0.0 Years'
      };
    }
  }
};

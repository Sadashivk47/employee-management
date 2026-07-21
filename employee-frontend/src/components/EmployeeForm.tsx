import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  User, 
  Briefcase,
  DollarSign, 
  Loader2,
  Hash,
  MapPin
} from 'lucide-react';
import { employeeService } from '../services/api';
import { useToast } from './Toast';
import { Employee } from '../types';

// Backend enum values
const DEPARTMENTS = ['IT', 'HR', 'FINANCE', 'MARKETING', 'OPERATIONS'] as const;
const DESIGNATIONS = ['SOFTWARE_ENGINEER', 'SENIOR_ENGINEER', 'MANAGER', 'HR_EXECUTIVE', 'ACCOUNTANT'] as const;
const GENDERS = ['MALE', 'FEMALE'] as const;

// Pretty labels for display
const DEPARTMENT_LABELS: Record<string, string> = {
  IT: 'IT',
  HR: 'HR',
  FINANCE: 'Finance',
  MARKETING: 'Marketing',
  OPERATIONS: 'Operations',
};

const DESIGNATION_LABELS: Record<string, string> = {
  SOFTWARE_ENGINEER: 'Software Engineer',
  SENIOR_ENGINEER: 'Senior Engineer',
  MANAGER: 'Manager',
  HR_EXECUTIVE: 'HR Executive',
  ACCOUNTANT: 'Accountant',
};

// Zod schema matching the exact fields from the specification
const employeeFormSchema = z.object({
  employeeCode: z.string().optional(), // Auto-generated, not required from user
  firstName: z.string().min(2, 'First Name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  gender: z.string().min(1, 'Gender is required'),
  dateOfBirth: z.string().refine((val) => {
    if (!val) return false;
    const birthDate = new Date(val);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    return age >= 18;
  }, 'Employee must be at least 18 years old'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  salary: z.coerce.number().positive('Salary must be greater than 0'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  active: z.boolean().default(true),
  address: z.string().optional(),
});

type EmployeeFormValues = z.infer<typeof employeeFormSchema>;

export default function EmployeeForm() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema) as any,
    defaultValues: {
      employeeCode: '',
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      gender: '',
      dateOfBirth: '',
      department: '',
      designation: '',
      salary: 0,
      joiningDate: new Date().toISOString().split('T')[0],
      active: true,
      address: '',
    },
  });

  const selectedGender = watch('gender');

  // Fetch auto-incremented employee code from backend when creating
  useEffect(() => {
    if (!isEditMode) {
      const fetchNextCode = async () => {
        try {
          const nextCode = await employeeService.getNextCode();
          setValue('employeeCode', nextCode);
        } catch (err) {
          console.error('[EmployeeForm] Failed to fetch next code:', err);
          setValue('employeeCode', 'EMP001');
        }
      };
      fetchNextCode();
    }
  }, [isEditMode, setValue]);

  // Load employee details if editing
  useEffect(() => {
    if (isEditMode) {
      const loadEmployeeDetails = async () => {
        setFetching(true);
        try {
          const emp = await employeeService.getById(Number(id));
          // Map backend response to form fields
          reset({
            employeeCode: emp.employeeCode || '',
            firstName: emp.firstName || '',
            lastName: emp.lastName || '',
            email: emp.email || '',
            mobile: (emp as any).mobile || emp.phoneNumber || '',
            gender: emp.gender || '',
            dateOfBirth: (emp as any).dob || emp.dateOfBirth || '',
            department: emp.department || '',
            designation: emp.designation || '',
            salary: emp.salary || 0,
            joiningDate: emp.joiningDate || '',
            active: emp.status === 'ACTIVE' || (emp as any).active !== false,
            address: (emp as any).address || emp.addressLine1 || '',
          });
        } catch (err: any) {
          console.error('[EmployeeForm] Fetch Error:', err);
          showToast('Failed to load employee details.', 'error');
          navigate('/employees');
        } finally {
          setFetching(false);
        }
      };
      loadEmployeeDetails();
    }
  }, [id, isEditMode, reset, navigate, showToast]);

  const onSubmit = async (values: EmployeeFormValues) => {
    setSubmitting(true);
    try {
      // Build the payload matching backend EmployeeRequest
      const payload: any = {
        employeeCode: values.employeeCode,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        mobile: values.mobile,
        gender: values.gender,
        dob: values.dateOfBirth,
        department: values.department,
        designation: values.designation,
        salary: values.salary,
        joiningDate: values.joiningDate,
        address: values.address || undefined,
        active: values.active,
        deleted: false,
      };

      if (isEditMode) {
        // For update, send directly to the backend
        await employeeService.update(Number(id), { ...payload, id: Number(id) } as any);
        showToast(`Employee ${values.firstName} ${values.lastName} updated successfully`, 'success');
      } else {
        await employeeService.create(payload as any);
        showToast(`Employee ${values.firstName} ${values.lastName} created successfully`, 'success');
      }
      navigate('/employees');
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || 'Error occurred while saving.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200" id="form-spinner">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-medium font-sans">Loading employee details...</p>
      </div>
    );
  }

  return (
    <div id="employee-form-container" className="space-y-6 font-sans max-w-4xl mx-auto">
      {/* Back + Page Title */}
      <div className="flex items-center gap-3">
        <Link 
          to="/employees" 
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 transition-colors shadow-sm"
          id="btn-back-to-list"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div>
          <h2 className="text-xl font-bold font-headline text-slate-950">
            {isEditMode ? 'Edit Employee' : 'Add New Employee'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEditMode ? 'Modify existing employee details.' : 'Fill in the details to add a new employee.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6" id="staff-form">
        
        {/* ── SECTION 1: EMPLOYEE IDENTITY ── */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-5" id="section-identity">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Hash className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Employee Identity</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Employee ID (Auto-Generated, Read-Only) */}
            <div className="space-y-1.5">
              <label htmlFor="input-employee-id" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Employee ID <span className="text-blue-500 font-normal">(Auto-generated)</span>
              </label>
              <input
                id="input-employee-id"
                type="text"
                placeholder="EMP001"
                {...register('employeeCode')}
                readOnly
                className="w-full bg-slate-100 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm font-semibold font-mono text-blue-700 outline-none cursor-not-allowed"
              />
            </div>

            {/* First Name */}
            <div className="space-y-1.5">
              <label htmlFor="input-first-name" className="text-xs font-semibold text-slate-500 tracking-wide block">
                First Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-first-name"
                type="text"
                placeholder="John"
                {...register('firstName')}
                className={`w-full bg-slate-50 border ${errors.firstName ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.firstName && <p className="text-rose-500 text-xs mt-1">{errors.firstName.message}</p>}
            </div>

            {/* Last Name */}
            <div className="space-y-1.5">
              <label htmlFor="input-last-name" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Last Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-last-name"
                type="text"
                placeholder="Doe"
                {...register('lastName')}
                className={`w-full bg-slate-50 border ${errors.lastName ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.lastName && <p className="text-rose-500 text-xs mt-1">{errors.lastName.message}</p>}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: CONTACT DETAILS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-5" id="section-contact">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Contact & Personal Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="input-email" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Email <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-email"
                type="email"
                placeholder="john.doe@company.com"
                {...register('email')}
                className={`w-full bg-slate-50 border ${errors.email ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Mobile */}
            <div className="space-y-1.5">
              <label htmlFor="input-mobile" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Mobile <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-mobile"
                type="text"
                placeholder="9876543210"
                {...register('mobile')}
                className={`w-full bg-slate-50 border ${errors.mobile ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.mobile && <p className="text-rose-500 text-xs mt-1">{errors.mobile.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Gender — Radio Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 tracking-wide block">
                Gender <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center gap-4 pt-1">
                {GENDERS.map((g) => (
                  <label
                    key={g}
                    htmlFor={`radio-gender-${g}`}
                    className={`flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      selectedGender === g
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      id={`radio-gender-${g}`}
                      type="radio"
                      value={g}
                      {...register('gender')}
                      className="accent-blue-600 w-4 h-4"
                    />
                    <span>{g.charAt(0) + g.slice(1).toLowerCase()}</span>
                  </label>
                ))}
              </div>
              {errors.gender && <p className="text-rose-500 text-xs mt-1">{errors.gender.message}</p>}
            </div>

            {/* Date of Birth */}
            <div className="space-y-1.5">
              <label htmlFor="input-dob" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Date of Birth <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-dob"
                type="date"
                {...register('dateOfBirth')}
                className={`w-full bg-slate-50 border ${errors.dateOfBirth ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.dateOfBirth && <p className="text-rose-500 text-xs mt-1">{errors.dateOfBirth.message}</p>}
            </div>
          </div>
        </div>

        {/* ── SECTION 3: EMPLOYMENT DETAILS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-5" id="section-employment">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Briefcase className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Employment Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Department — Dropdown */}
            <div className="space-y-1.5">
              <label htmlFor="select-department" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Department <span className="text-rose-400">*</span>
              </label>
              <select
                id="select-department"
                {...register('department')}
                className={`w-full bg-slate-50 border ${errors.department ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3 text-sm text-slate-700 outline-none transition-all`}
              >
                <option value="">Select Department</option>
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{DEPARTMENT_LABELS[dept]}</option>
                ))}
              </select>
              {errors.department && <p className="text-rose-500 text-xs mt-1">{errors.department.message}</p>}
            </div>

            {/* Designation — Dropdown */}
            <div className="space-y-1.5">
              <label htmlFor="select-designation" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Designation <span className="text-rose-400">*</span>
              </label>
              <select
                id="select-designation"
                {...register('designation')}
                className={`w-full bg-slate-50 border ${errors.designation ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3 text-sm text-slate-700 outline-none transition-all`}
              >
                <option value="">Select Designation</option>
                {DESIGNATIONS.map(desig => (
                  <option key={desig} value={desig}>{DESIGNATION_LABELS[desig]}</option>
                ))}
              </select>
              {errors.designation && <p className="text-rose-500 text-xs mt-1">{errors.designation.message}</p>}
            </div>

            {/* Salary — Number */}
            <div className="space-y-1.5">
              <label htmlFor="input-salary" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Salary <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                  <DollarSign className="h-4 w-4" />
                </span>
                <input
                  id="input-salary"
                  type="number"
                  placeholder="50000"
                  {...register('salary')}
                  className={`w-full bg-slate-50 border ${errors.salary ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 pl-9 pr-4 text-sm outline-none transition-all`}
                />
              </div>
              {errors.salary && <p className="text-rose-500 text-xs mt-1">{errors.salary.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Joining Date */}
            <div className="space-y-1.5">
              <label htmlFor="input-joining" className="text-xs font-semibold text-slate-500 tracking-wide block">
                Joining Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-joining"
                type="date"
                {...register('joiningDate')}
                className={`w-full bg-slate-50 border ${errors.joiningDate ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500 focus:bg-white'} rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all`}
              />
              {errors.joiningDate && <p className="text-rose-500 text-xs mt-1">{errors.joiningDate.message}</p>}
            </div>

            {/* Active — Checkbox */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 tracking-wide block">
                Active Status <span className="text-rose-400">*</span>
              </label>
              <div className="pt-1">
                <label htmlFor="checkbox-active" className="flex items-center gap-3 cursor-pointer select-none">
                  <div className="relative">
                    <input
                      id="checkbox-active"
                      type="checkbox"
                      {...register('active')}
                      className="peer sr-only"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-checked:bg-blue-600 rounded-full transition-colors"></div>
                    <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm peer-checked:translate-x-5 transition-transform"></div>
                  </div>
                  <span className="text-sm font-medium text-slate-700">
                    {watch('active') ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: ADDRESS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-5" id="section-address">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Address</h3>
          </div>

          {/* Address — Textarea */}
          <div className="space-y-1.5">
            <label htmlFor="input-address" className="text-xs font-semibold text-slate-500 tracking-wide block">
              Address <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="input-address"
              rows={3}
              placeholder="Enter full address..."
              {...register('address')}
              className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl py-2.5 px-3.5 text-sm outline-none transition-all resize-none"
            />
          </div>
        </div>

        {/* ── Form Actions ── */}
        <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-200/60">
          <button
            id="btn-cancel-form"
            type="button"
            onClick={() => navigate('/employees')}
            className="px-5 py-2.5 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            id="btn-save-form"
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-6 py-2.5 font-bold text-sm transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:opacity-75 disabled:pointer-events-none"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4.5 w-4.5" />
                <span>{isEditMode ? 'Update Employee' : 'Add Employee'}</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}

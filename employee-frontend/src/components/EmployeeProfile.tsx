import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Pencil, 
  User, 
  Mail, 
  Phone, 
  Building, 
  MapPin, 
  DollarSign, 
  CreditCard,
  Briefcase,
  Calendar,
  AlertOctagon,
  Heart,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import { employeeService } from '../services/api';
import { Employee } from '../types';
import { useToast } from './Toast';

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      setLoading(true);
      try {
        const data = await employeeService.getById(Number(id));
        setEmployee(data);
      } catch (err: any) {
        console.error('[EmployeeProfile] Fetch Error:', err);
        showToast('Unable to synchronize record. Profile not found.', 'error');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployeeDetails();
  }, [id, navigate, showToast]);

  // Format salary to USD
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Re-format ISO Dates (YYYY-MM-DD) to friendly ones
  const formatFriendlyDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200" id="profile-spinner">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-medium font-sans">Connecting record file...</p>
      </div>
    );
  }

  if (!employee) {
    return null; // safety escape
  }

  return (
    <div id="employee-profile-container" className="space-y-6 font-sans max-w-4xl mx-auto">
      
      {/* 1. Navigation Breadcrumb header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            to="/employees" 
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 transition-colors shadow-sm cursor-pointer"
            id="btn-back-to-directory"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium font-sans">
            <Link to="/employees" className="hover:text-slate-600">Employees</Link>
            <span>/</span>
            <span className="text-slate-600 font-semibold">{employee.firstName} {employee.lastName}</span>
          </div>
        </div>

        {/* Edit Button */}
        <button
          id="btn-profile-edit"
          onClick={() => navigate(`/employees/edit/${employee.id}`)}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2.5 font-semibold text-sm transition-all shadow-md cursor-pointer"
        >
          <Pencil className="h-4 w-4" />
          <span>Modify Profile Details</span>
        </button>
      </div>

      {/* 2. Primary Card (Record Header Summary) */}
      <div className="bg-gradient-to-br from-[#091426] to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-xl border border-slate-800/80 relative overflow-hidden" id="profile-primary-card">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10 text-center md:text-left">
          {/* Avatar circle */}
          <div className="h-20 w-20 rounded-full bg-blue-900/50 border-2 border-blue-400/40 flex items-center justify-center font-bold font-headline text-3xl text-blue-200 shadow-inner uppercase shrink-0">
            {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
          </div>

          <div className="space-y-3.5 flex-1 min-w-0">
            <div className="space-y-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-center md:justify-start gap-2.5">
                <h2 className="text-2xl font-bold font-headline tracking-tight">{employee.firstName} {employee.lastName}</h2>
                
                {/* Status Pill */}
                <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-white/10 text-white border border-white/10 self-center md:self-auto`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    employee.status === 'ACTIVE' ? 'bg-emerald-400 animate-pulse' : employee.status === 'ON_LEAVE' ? 'bg-amber-400 animate-pulse' : 'bg-slate-400'
                  }`} />
                  {employee.status}
                </span>
              </div>
              <p className="text-blue-300 font-medium text-sm">{employee.designation ? employee.designation.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : ''}</p>
            </div>

            {/* Quick stats board */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 pt-4 border-t border-slate-800/60 text-xs">
              <div>
                <p className="text-slate-400 font-medium">Employee Code</p>
                <p className="font-mono font-semibold text-white text-sm mt-0.5">{employee.employeeCode}</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Corporate Department</p>
                <p className="font-semibold text-white text-sm mt-0.5 uppercase tracking-wide">{employee.department}</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-slate-400 font-medium">Authorized Tenure</p>
                <p className="font-semibold text-white text-sm mt-0.5">Joined {formatFriendlyDate(employee.joiningDate)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Detailed Profile Information Panels (Divided by segments) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="profile-details-grid">
        
        {/* Contact Information & Channels */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-4" id="details-contact">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Mail className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-headline">Contact Information</h3>
          </div>

          <div className="space-y-4.5 text-sm">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Corporate Email Address</span>
              <span className="font-medium text-slate-900 block font-sans">{employee.email}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Mobile Number</span>
              <span className="font-mono font-medium text-slate-900 block">{employee.phoneNumber}</span>
            </div>

            <div className="space-y-1 pt-1.5 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Primary Address</span>
              <span className="font-medium text-slate-800 leading-relaxed block">
                {employee.addressLine1}
                {employee.addressLine2 && <span className="block">{employee.addressLine2}</span>}
                <span className="block mt-0.5 text-slate-500">{employee.city}, {employee.state} - {employee.zipCode}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Personal Details Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-4" id="details-personal">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-headline">Personal Details</h3>
          </div>

          <div className="grid grid-cols-2 gap-y-4.5 gap-x-4 text-sm">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Date of Birth</span>
              <span className="font-medium text-slate-900 block">{formatFriendlyDate(employee.dateOfBirth)}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Gender Classification</span>
              <span className="font-medium text-slate-900 block uppercase">{employee.gender}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Blood Group Type</span>
              <span className="font-bold text-rose-600 flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 shrink-0" />
                {employee.bloodGroup}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Marital Status</span>
              <span className="font-medium text-slate-900 block uppercase">{employee.maritalStatus}</span>
            </div>

            <div className="col-span-2 space-y-1 pt-1.5 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">National ID Identification</span>
              <span className="font-mono text-slate-800 font-medium block">{employee.nationalId}</span>
            </div>
          </div>
        </div>

        {/* Emergency Contacts Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-4" id="details-emergency">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldAlert className="h-5 w-5 text-rose-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-headline">Emergency Contacts</h3>
          </div>

          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Primary Emergency Contact</span>
              <span className="font-bold text-slate-900 block">{employee.emergencyContactName}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Telephone Connection</span>
              <span className="font-mono font-medium text-slate-900 block">{employee.emergencyContactPhone}</span>
            </div>
          </div>
        </div>

        {/* Banking details */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-4" id="details-banking">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-headline">Remittance & Banking</h3>
          </div>

          <div className="grid grid-cols-2 gap-y-4.5 gap-x-4 text-sm">
            <div className="space-y-1 col-span-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Bank Institution Name</span>
              <span className="font-bold text-slate-900 block">{employee.bankName}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Account Number Code</span>
              <span className="font-mono font-medium text-slate-900 block">{employee.bankAccountNumber}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">IFSC Cleared Routing Code</span>
              <span className="font-mono font-bold text-blue-600 block uppercase">{employee.bankIfscCode}</span>
            </div>
          </div>
        </div>

        {/* Compensation and payroll contract */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5 space-y-4 col-span-1 md:col-span-2" id="details-contract-board">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-headline">Operational Employment Contract</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Corporate Base Remuneration</span>
              <span className="font-extrabold text-slate-950 text-base block font-headline">{formatCurrency(employee.salary)} / Annum</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Operational Status Allocation</span>
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold mt-1 border ${
                employee.status === 'ACTIVE' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                  : employee.status === 'ON_LEAVE'
                  ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                  : 'bg-slate-50 text-slate-600 border border-slate-200/50'
              }`}>
                {employee.status}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Corporate Department</span>
              <span className="font-bold text-slate-800 block uppercase tracking-wide mt-1">{employee.department}</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">Contract Authorized Date</span>
              <span className="font-medium text-slate-800 block mt-1">{formatFriendlyDate(employee.joiningDate)}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Pencil, 
  UserPlus, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  AlertCircle,
  Building,
  Mail,
  Phone,
  FileSpreadsheet,
  X,
  AlertOctagon,
  HelpCircle,
  Clock
} from 'lucide-react';
import { employeeService } from '../services/api';
import { Employee, Department, EmploymentStatus } from '../types';
import { useToast } from './Toast';
import DeleteModal from './DeleteModal';

export default function EmployeeList() {
  // State variables
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search, Filters & Pagination state
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  
  // Bento Statistics
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    onLeave: 0,
    tenure: '0.0 Years'
  });

  // Table Selection & Modal states
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [bulkDeleteActive, setBulkDeleteActive] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  // Load employee catalog and statistics
  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, statsRes] = await Promise.all([
        employeeService.getAll({
          page,
          size,
          search,
          department: selectedDept,
          status: selectedStatus
        }),
        employeeService.getStats()
      ]);

      setEmployees(listRes.content);
      setTotalPages(listRes.totalPages);
      setTotalElements(listRes.totalElements);
      
      setStats({
        total: statsRes.totalEmployees,
        active: statsRes.activeEmployees,
        onLeave: statsRes.onLeaveEmployees,
        tenure: statsRes.averageTenure
      });
      // Clear selection upon reloading
      setSelectedIds([]);
    } catch (err: any) {
      console.error('[EmployeeList] Error loading data:', err);
      setError('The system failed to synchronize with the Spring Boot employee registry.');
      showToast('Could not reach backend. Switched to fallback mode.', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, size, search, selectedDept, selectedStatus, showToast]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Debounced/Triggered filter reset
  const handleResetFilters = () => {
    setSearch('');
    setSelectedDept('');
    setSelectedStatus('');
    setPage(0);
  };

  // Checkbox interactions
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const pageIds = employees.map(emp => emp.id).filter((id): id is number => id !== undefined);
      setSelectedIds(pageIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllSelected = employees.length > 0 && selectedIds.length === employees.length;

  // Single employee delete triggers
  const triggerDelete = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setBulkDeleteActive(false);
    setDeleteModalOpen(true);
  };

  // Bulk delete triggers
  const triggerBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setBulkDeleteActive(true);
    setDeleteModalOpen(true);
  };

  // Confirm delete operations
  const confirmDelete = async () => {
    try {
      if (bulkDeleteActive) {
        // Bulk delete execution
        await Promise.all(selectedIds.map(id => employeeService.delete(id)));
        showToast(`Successfully deleted ${selectedIds.length} employee records`, 'success');
      } else if (employeeToDelete && employeeToDelete.id) {
        // Single delete execution
        await employeeService.delete(employeeToDelete.id);
        showToast(`Record for ${employeeToDelete.firstName} has been deleted`, 'success');
      }
      setDeleteModalOpen(false);
      setEmployeeToDelete(null);
      setBulkDeleteActive(false);
      setSelectedIds([]);
      // Reload current catalog
      loadEmployees();
    } catch (err: any) {
      showToast(err.message || 'Error occurred while performing deletion.', 'error');
    }
  };

  return (
    <div id="employee-list-container" className="space-y-6 font-sans">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-slate-950 tracking-tight">Staff Directories</h2>
          <p className="text-sm text-slate-500">Query and manage identity, contact records, and operational statuses.</p>
        </div>
        <button
          id="btn-onboard-top"
          onClick={() => navigate('/employees/add')}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-4 py-2.5 font-semibold text-sm transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <UserPlus className="h-4.5 w-4.5" />
          <span>Onboard Employee</span>
        </button>
      </div>

      {/* 2. Top Bento Summary Cards (Static summary or dynamic stats) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="list-bento-grid">
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-sm/5 leading-tight">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Directory</p>
          <p className="text-2xl font-bold font-headline text-slate-950 mt-1">{stats.total.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-sm/5 leading-tight">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Active Roster</p>
          <p className="text-2xl font-bold font-headline text-emerald-600 mt-1">{stats.active.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-sm/5 leading-tight">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Out of Office</p>
          <p className="text-2xl font-bold font-headline text-amber-600 mt-1">{stats.onLeave.toString().padStart(2, '0')}</p>
        </div>
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-sm/5 leading-tight">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Average Tenancy</p>
          <p className="text-2xl font-bold font-headline text-indigo-600 mt-1">{stats.tenure}</p>
        </div>
      </div>

      {/* 3. Search and Filtering Rail */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm/5 space-y-4" id="filters-container">
        <div className="flex flex-col lg:flex-row gap-3.5">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
            <input
              id="search-input"
              type="text"
              placeholder="Query by Name, Code, Designation, or Email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0); // Reset page on query change
              }}
              className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl py-2.5 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Department Filter */}
          <div className="w-full lg:w-48">
            <select
              id="dept-filter-select"
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl py-2.5 px-3.5 text-sm text-slate-700 outline-none transition-all"
            >
              <option value="">All Departments</option>
              {Object.keys(Department).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full lg:w-44">
            <select
              id="status-filter-select"
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl py-2.5 px-3.5 text-sm text-slate-700 outline-none transition-all"
            >
              <option value="">All Statuses</option>
              {Object.keys(EmploymentStatus).map(status => (
                <option key={status} value={status}>{status.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {/* Reset Filters Shortcut (only shows if filters active) */}
          {(search || selectedDept || selectedStatus) && (
            <button
              id="btn-reset-filters"
              onClick={handleResetFilters}
              className="px-4 py-2.5 border border-dashed border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Bulk Action Panel (Conditionally visible when checkboxes selected) */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              id="bulk-actions-panel"
              className="flex items-center justify-between px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-900"
            >
              <span className="text-xs font-semibold flex items-center gap-2">
                <AlertOctagon className="h-4.5 w-4.5 text-rose-500" />
                Selected {selectedIds.length} employee record{selectedIds.length > 1 ? 's' : ''}
              </span>
              <button
                id="btn-bulk-delete"
                onClick={triggerBulkDelete}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Selected</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Table view / Grid Loading / Error & Empty states */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm/5 overflow-hidden" id="directory-table-card">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20" id="list-spinner">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-3" />
            <p className="text-xs text-slate-400 font-medium font-sans">Connecting to system ledger...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center" id="list-error-state">
            <div className="p-3 bg-rose-50 rounded-2xl text-rose-500 mb-4">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Synchronization Offline</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1.5">
              {error} The Spring Boot application server is not responding. Enable Preview Demo mode to test functionality.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={loadEmployees}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center" id="list-empty-state">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400 mb-4">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No Employee Records Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1.5">
              We couldn't locate any records matching your active filters or query. Try adjusting filters or onboard a new employee.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                Clear Search & Filters
              </button>
              <Link
                to="/employees/add"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all shadow-md shadow-blue-500/10"
              >
                Onboard New Employee
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="employees-main-table">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-900/40 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-black dark:text-slate-200">
                  <th className="py-4 px-6 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                      aria-label="Select all employees"
                    />
                  </th>
                  <th className="py-4 px-4 w-32">ID Code</th>
                  <th className="py-4 px-6">Name / Personal Details</th>
                  <th className="py-4 px-6">Business Unit</th>
                  <th className="py-4 px-6">Direct Contact</th>
                  <th className="py-4 px-6">Tenure</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {employees.map((emp) => {
                  const empId = emp.id as number;
                  const isChecked = selectedIds.includes(empId);
                  return (
                    <tr 
                      key={empId} 
                      className={`hover:bg-slate-50/40 transition-colors group ${isChecked ? 'bg-blue-50/15' : ''}`}
                    >
                      {/* Checkbox column */}
                      <td className="py-3.5 px-6 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleSelectRow(empId)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                          aria-label={`Select employee ${emp.firstName}`}
                        />
                      </td>

                      {/* Code */}
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-400">
                        {emp.employeeCode}
                      </td>

                      {/* Employee Identity */}
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-slate-100 to-slate-200/50 border border-slate-200 flex items-center justify-center font-bold font-headline text-xs text-slate-700 uppercase">
                            {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                          </div>
                          <div className="leading-tight">
                            <Link 
                              to={`/employees/${empId}`}
                              className="font-bold text-slate-900 hover:text-blue-600 transition-colors block"
                            >
                              {emp.firstName} {emp.lastName}
                            </Link>
                            <span className="text-xs text-slate-400 mt-0.5 block">{emp.designation}</span>
                          </div>
                        </div>
                      </td>

                      {/* Business Unit */}
                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200/50 rounded-lg text-xs font-semibold text-slate-600 uppercase tracking-wide">
                          <Building className="h-3 w-3 text-slate-400" />
                          {emp.department}
                        </span>
                      </td>

                      {/* Contact Channels */}
                      <td className="py-3.5 px-6 space-y-1">
                        <span className="text-xs text-slate-500 flex items-center gap-1.5 font-sans">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {emp.email}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {emp.phoneNumber}
                        </span>
                      </td>

                      {/* Tenure */}
                      <td className="py-3.5 px-6">
                        <div className="space-y-0.5">
                          <span className="text-xs font-semibold text-slate-700 block font-sans">Joined Directory</span>
                          <span className="text-[11px] font-mono text-slate-400 block">{emp.joiningDate}</span>
                        </div>
                      </td>

                      {/* Pill Status */}
                      <td className="py-3.5 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          emp.status === 'ACTIVE' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                            : emp.status === 'ON_LEAVE'
                            ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                            : 'bg-slate-50 text-slate-600 border border-slate-200/50'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            emp.status === 'ACTIVE' ? 'bg-emerald-500' : emp.status === 'ON_LEAVE' ? 'bg-amber-500' : 'bg-slate-400'
                          }`} />
                          {emp.status}
                        </span>
                      </td>

                      {/* Single Action Controls */}
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                          {/* Record details */}
                          <button
                            onClick={() => navigate(`/employees/${empId}`)}
                            className="p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title="View Record"
                            aria-label={`View details for ${emp.firstName}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          
                          {/* Edit details */}
                          <button
                            onClick={() => navigate(`/employees/edit/${empId}`)}
                            className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Modify Record"
                            aria-label={`Edit ${emp.firstName}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {/* Delete profile */}
                          <button
                            onClick={() => triggerDelete(emp)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Profile"
                            aria-label={`Delete record for ${emp.firstName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. Pagination Board */}
        {!loading && !error && employees.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4" id="pagination-board">
            <span className="text-xs font-medium text-slate-500">
              Showing <strong className="text-slate-800">{page * size + 1}</strong> to{' '}
              <strong className="text-slate-800">{Math.min((page + 1) * size, totalElements)}</strong> of{' '}
              <strong className="text-slate-800">{totalElements}</strong> registry profiles
            </span>
            
            <div className="flex items-center gap-2">
              <button
                id="btn-prev-page"
                onClick={() => setPage(prev => Math.max(0, prev - 1))}
                disabled={page === 0}
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                aria-label="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {/* Pagination indicator index */}
              <span className="text-xs font-bold px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-700">
                Page {page + 1} of {totalPages || 1}
              </span>

              <button
                id="btn-next-page"
                onClick={() => setPage(prev => Math.min(totalPages - 1, prev + 1))}
                disabled={page >= totalPages - 1}
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                aria-label="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal Overlay */}
      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setEmployeeToDelete(null);
          setBulkDeleteActive(false);
        }}
        onConfirm={confirmDelete}
        employeeName={bulkDeleteActive ? `${selectedIds.length} selected employees` : employeeToDelete ? `${employeeToDelete.firstName} ${employeeToDelete.lastName}` : ''}
        isBulk={bulkDeleteActive}
      />

    </div>
  );
}

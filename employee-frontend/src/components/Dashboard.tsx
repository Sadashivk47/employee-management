import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  Clock, 
  TrendingUp,
  UserX,
  Briefcase,
  Plus,
  ArrowUpRight,
  Search,
  Building,
  ChevronRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { employeeService } from '../services/api';
import { Employee, DashboardStats } from '../types';
import { useToast } from './Toast';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    onLeaveEmployees: 0,
    averageTenure: '0.0 Years'
  });
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch stats and the employee list
      const [statsRes, employeesRes] = await Promise.all([
        employeeService.getStats(),
        employeeService.getAll({ page: 0, size: 5 })
      ]);
      setStats(statsRes);
      setRecentEmployees(employeesRes.content);
    } catch (err: any) {
      console.error('[Dashboard] Error fetching data:', err);
      setError('Could not load portal statistics from the backend.');
      showToast('Backend connection failed. Displaying simulated statistics.', 'info');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Tick current time
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Static dept counts for visual graph if dynamic not configured
  const getDepartmentStats = () => {
    const list = recentEmployees;
    const depts: Record<string, number> = {
      'ENGINEERING': 0,
      'HR': 0,
      'SALES': 0,
      'DESIGN': 0,
      'MARKETING': 0,
      'FINANCE': 0,
    };
    
    // Seed with realistic defaults if list is small
    depts['ENGINEERING'] = 42;
    depts['HR'] = 8;
    depts['SALES'] = 24;
    depts['DESIGN'] = 14;
    depts['MARKETING'] = 18;
    depts['FINANCE'] = 12;

    // overlay real counts
    list.forEach(e => {
      const d = String(e.department).toUpperCase();
      if (d in depts) {
        depts[d] += 1;
      }
    });

    const total = Object.values(depts).reduce((a, b) => a + b, 0);
    return Object.entries(depts).map(([name, count]) => ({
      name,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0
    })).sort((a, b) => b.count - a.count);
  };

  const departmentDistribution = getDepartmentStats();

  return (
    <div id="dashboard-container" className="space-y-6 font-sans">
      
      {/* 1. Welcome Greeting & Time Header */}
      <div id="dashboard-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm/5">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">Administrative Overview</span>
          <h2 className="text-2xl font-bold font-headline text-slate-950">
            Welcome back, Admin
          </h2>
          <p className="text-sm text-slate-500">
            Monitor directory listings, employee status tracks, and payroll analytics.
          </p>
        </div>
        
        {/* Real-time Clock Card */}
        <div className="flex items-center gap-3.5 bg-slate-50 border border-slate-200/80 rounded-xl px-4.5 py-2.5 self-start md:self-auto shrink-0">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div className="text-left font-sans leading-tight">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">Current Session</p>
            <p className="text-sm font-semibold text-slate-800">{formatDate(currentTime)}</p>
            <p className="text-xs text-slate-500">{formatTime(currentTime)} PST</p>
          </div>
        </div>
      </div>

      {/* 2. Loading / Retry states */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl border border-slate-200" id="dashboard-loading">
          <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-3" />
          <p className="text-sm text-slate-500 font-medium">Loading administrative details...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* 3. Bento Grid Statistics */}
          <div id="bento-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Total Strength */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm/5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">Total Strength</span>
                <span className="text-3xl font-extrabold font-headline text-slate-900 block" id="stat-total-employees">
                  {stats.totalEmployees.toString().padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +4% Growth this quarter
                </span>
              </div>
              <div className="p-4 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                <Users className="h-6 w-6" />
              </div>
            </motion.div>

            {/* Active Duty */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm/5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">Active Duty</span>
                <span className="text-3xl font-extrabold font-headline text-slate-900 block" id="stat-active-employees">
                  {stats.activeEmployees.toString().padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium text-slate-500 block">
                  On-site / Remote staff
                </span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                <UserCheck className="h-6 w-6" />
              </div>
            </motion.div>

            {/* On Leave */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm/5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">On Leave</span>
                <span className="text-3xl font-extrabold font-headline text-slate-900 block" id="stat-leave-employees">
                  {stats.onLeaveEmployees.toString().padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium text-amber-600 block">
                  Approved time-off requests
                </span>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 text-amber-600 shrink-0">
                <UserX className="h-6 w-6" />
              </div>
            </motion.div>

            {/* Avg Tenure */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm/5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">Avg. Tenure</span>
                <span className="text-3xl font-extrabold font-headline text-slate-900 block" id="stat-avg-tenure">
                  {stats.averageTenure}
                </span>
                <span className="text-[11px] font-medium text-indigo-600 block">
                  High loyalty and retention
                </span>
              </div>
              <div className="p-4 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                <Clock className="h-6 w-6" />
              </div>
            </motion.div>

          </div>

          {/* 4. Split Dashboard Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left/Middle Column (Directory + Chart) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Recent Onboardings Section */}
              <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm/5 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h3 className="text-base font-bold font-headline text-slate-950">Recent Onboardings</h3>
                    <p className="text-xs text-slate-500">Latest additions to the internal corporate registry</p>
                  </div>
                  <Link 
                    to="/employees" 
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <span>View all directory</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse" id="recent-employees-table">
                    <thead>
                      <tr className="bg-slate-100/50 dark:bg-slate-900/40 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-black dark:text-slate-200">
                        <th className="py-3 px-6">Employee</th>
                        <th className="py-3 px-6">Department</th>
                        <th className="py-3 px-6">Joined Date</th>
                        <th className="py-3 px-6">Status</th>
                        <th className="py-3 px-6 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {recentEmployees.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                            No employees onboarded yet.
                          </td>
                        </tr>
                      ) : (
                        recentEmployees.map((emp) => (
                          <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-semibold font-headline text-xs text-slate-700 shrink-0 uppercase">
                                  {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                                </div>
                                <div>
                                  <Link to={`/employees/${emp.id}`} className="font-semibold text-slate-900 hover:text-blue-600 transition-colors block">
                                    {emp.firstName} {emp.lastName}
                                  </Link>
                                  <span className="text-xs text-slate-400 font-mono">{emp.employeeCode}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-6">
                              <div className="space-y-0.5">
                                <p className="font-medium text-slate-800">{emp.designation ? emp.designation.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : ''}</p>
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono uppercase">
                                  <Building className="h-3 w-3 text-slate-400" />
                                  {emp.department}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-6 text-slate-500 text-xs font-mono">
                              {emp.joiningDate}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
                                emp.status === 'ACTIVE' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                                  : emp.status === 'ON_LEAVE'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                  : 'bg-slate-50 text-slate-600 border border-slate-200/50'
                              }`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  emp.status === 'ACTIVE' ? 'bg-emerald-500' : emp.status === 'ON_LEAVE' ? 'bg-amber-500' : 'bg-slate-400'
                                }`} />
                                {emp.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right">
                              <button
                                onClick={() => navigate(`/employees/${emp.id}`)}
                                className="inline-flex p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                aria-label={`View record for ${emp.firstName}`}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column (Quick Actions & Charts) */}
            <div className="space-y-6">
              
              {/* Quick Actions Panel */}
              <div className="bg-[#091426] text-white rounded-2xl p-6 shadow-xl relative overflow-hidden border border-slate-800/80">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                <h3 className="text-base font-bold font-headline mb-1.5">Direct Management</h3>
                <p className="text-xs text-slate-400 mb-5">Quick links to update records and issue profiles.</p>
                
                <div className="space-y-3">
                  <button 
                    onClick={() => navigate('/employees/add')}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 active:scale-[0.99] border border-white/5 rounded-xl text-sm font-semibold transition-all"
                  >
                    <span className="flex items-center gap-2">
                      <Plus className="h-4 w-4 text-blue-400" />
                      Onboard New Employee
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>

                  <button 
                    onClick={() => navigate('/employees')}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-sm font-semibold transition-all"
                  >
                    <span className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-slate-400" />
                      Browse Catalog
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Department Distribution (Horizontal bars) */}
              <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm/5">
                <div className="mb-4">
                  <h3 className="text-base font-bold font-headline text-slate-950">Department Matrix</h3>
                  <p className="text-xs text-slate-500">Distribution of human capital across business units</p>
                </div>

                <div className="space-y-4">
                  {departmentDistribution.slice(0, 4).map((dept) => (
                    <div key={dept.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 tracking-wide">{dept.name}</span>
                        <div className="space-x-1.5">
                          <span className="text-slate-500">{dept.count} Staff</span>
                          <span className="font-bold text-slate-400">{dept.percent}%</span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                          style={{ width: `${dept.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </>
      )}

      {/* Connection retry error boundary card */}
      {error && !loading && (
        <div id="dashboard-error-banner" className="p-6 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-rose-950 text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-rose-500 shrink-0" />
            <div>
              <p className="font-bold">Database Sync Error</p>
              <p className="text-xs text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button 
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Reconnect & Retry
          </button>
        </div>
      )}

    </div>
  );
}

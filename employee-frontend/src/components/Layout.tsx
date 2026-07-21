import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  LogOut, 
  Menu, 
  X, 
  Activity, 
  ChevronDown, 
  AlertTriangle, 
  Database, 
  Settings,
  Briefcase,
  Sun,
  Moon
} from 'lucide-react';
import { authService, isUsingMockFallback, setForceDemoMode, setNetworkStateListener } from '../services/api';

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isBackendUnreachable, setIsBackendUnreachable] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('employee_portal_sidebar_collapsed') === 'true';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('employee_portal_theme') === 'dark';
  });
  
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get active user details
  const storedUser = localStorage.getItem('employee_portal_user');
  const user = storedUser ? JSON.parse(storedUser) : { username: 'Admin', role: 'ADMIN' };

  // Listen to network connectivity with the Spring Boot backend
  useEffect(() => {
    setNetworkStateListener((unreachable) => {
      setIsBackendUnreachable(unreachable);
    });
  }, []);

  // Sync dark mode preference with standard HTML tag
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('employee_portal_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleSidebar = () => {
    const nextState = !sidebarCollapsed;
    setSidebarCollapsed(nextState);
    localStorage.setItem('employee_portal_sidebar_collapsed', String(nextState));
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Sidebar navigation options
  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employees', label: 'Employees', icon: Users },
    { path: '/employees/add', label: 'Add Employee', icon: UserPlus },
  ];

  // Helper to determine active route
  const isRouteActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Get human-readable page name for breadcrumb
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/employees') return 'Employee Directory';
    if (path === '/employees/add') return 'Onboard New Employee';
    if (path.includes('/employees/edit')) return 'Modify Employee Record';
    if (path.match(/\/employees\/\d+$/)) return 'Employee Record';
    return 'Portal';
  };

  return (
    <div id="app-layout" className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800 antialiased">
      
      {/* 1. Mobile Top Bar */}
      <div id="mobile-header" className="md:hidden flex items-center justify-between px-4 py-3.5 bg-[#091426] border-b border-slate-800 text-white z-30">
        <div className="flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-blue-400" />
          <span className="font-bold font-headline text-lg tracking-tight">EP Portal</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-white transition-colors cursor-pointer"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-300" />}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* 2. Desktop Sidebar */}
      <aside 
        id="desktop-sidebar" 
        className={`hidden md:flex flex-col ${sidebarCollapsed ? 'w-20' : 'w-64'} bg-[#091426] border-r border-slate-800 text-slate-300 h-screen sticky top-0 shrink-0 z-20 transition-all duration-300`}
      >
        {/* Brand / Logo */}
        <div className={`flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'gap-2.5 px-6'} py-5 border-b border-slate-800/80`}>
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shrink-0">
            <Briefcase className="h-5 w-5" />
          </div>
          {!sidebarCollapsed && (
            <span className="font-bold font-headline text-lg text-white tracking-tight truncate">
              Employee Portal
            </span>
          )}
        </div>

        {/* Sidebar Navigation */}
        <nav className={`flex-1 ${sidebarCollapsed ? 'px-2' : 'px-4'} py-6 space-y-1.5 overflow-y-auto`} id="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  active 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10' 
                    : 'hover:bg-slate-800/55 hover:text-white text-slate-400'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* System Settings indicator or Mode status */}
        {!sidebarCollapsed && (
          <div className="px-6 py-3 border-t border-slate-800/60 bg-slate-950/20 text-xs shrink-0">
            <div className="flex items-center gap-2 text-slate-500">
              <Activity className="h-3 w-3 text-emerald-500" />
              <span>Portal V1.0.0</span>
            </div>
          </div>
        )}

        {/* User Footer Account Info */}
        <div className={`p-4 border-t border-slate-800/80 bg-slate-950/40 shrink-0 ${sidebarCollapsed ? 'flex justify-center' : ''}`}>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-full bg-blue-900/60 flex items-center justify-center border border-blue-500/30 text-blue-300 font-semibold font-headline shrink-0 uppercase">
                {user.username.charAt(0)}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0 leading-tight">
                  <p className="text-sm font-semibold text-white truncate">{user.username}</p>
                  <p className="text-xs text-slate-500 truncate">{user.role}</p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-50/10 transition-colors"
                title="Sign Out"
                aria-label="Sign out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* 3. Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-[#091426] border-r border-slate-800 text-slate-300 z-50 flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-5 w-5 text-blue-500" />
                  <span className="font-bold font-headline text-lg text-white">EP Portal</span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <nav className="flex-1 px-4 py-6 space-y-1.5" id="mobile-sidebar-nav">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                        active 
                          ? 'bg-blue-600 text-white shadow-lg' 
                          : 'hover:bg-slate-800/55 hover:text-white text-slate-400'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 mt-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-blue-900/60 flex items-center justify-center text-blue-300 font-semibold font-headline shrink-0">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-sm font-semibold text-white truncate">{user.username}</p>
                      <p className="text-xs text-slate-500 truncate">{user.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Sign Out"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 4. Main Body Area */}
      <div id="main-content-viewport" className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar (Desktop Only for Page Titles, Mobile can benefit from Breadcrumbs too) */}
        <header id="app-header" className="bg-white border-b border-slate-200 h-16 px-6 hidden md:flex items-center justify-between sticky top-0 z-10 shadow-sm/5">
          {/* Breadcrumbs with Sidebar toggle */}
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium font-sans">
            {/* Collapse / Expand Toggle Button */}
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors mr-2 cursor-pointer"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              aria-label="Toggle Sidebar Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hover:text-slate-600 cursor-pointer">Admin Desk</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600 font-semibold">{getPageTitle()}</span>
          </div>

          {/* Actions & Profile Dropdown */}
          <div className="flex items-center gap-4">
            {/* Desktop Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-slate-600" />}
            </button>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs text-slate-600 font-medium">
              <span className={`h-2 w-2 rounded-full ${isUsingMockFallback() ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
              <span>{isUsingMockFallback() ? 'Preview Demo' : 'Live Database'}</span>
            </div>

            {/* Profile Menu Trigger */}
            <div className="relative">
              <button 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 hover:bg-slate-50 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
                id="profile-dropdown-btn"
                aria-expanded={profileDropdownOpen}
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center font-semibold font-headline uppercase text-sm">
                  {user.username.charAt(0)}
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-15" onClick={() => setProfileDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      id="profile-dropdown-menu"
                      className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-20"
                    >
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900">{user.username}</p>
                        <p className="text-xs text-slate-500">{user.role} Account</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 hover:font-medium text-left transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Connectivity Status Warning Banner (Dynamic) */}
        {isBackendUnreachable && (
          <div id="backend-offline-banner" className="bg-amber-50 border-b border-amber-200/80 px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 text-sm font-medium">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              <span>
                <strong>Notice:</strong> Spring Boot backend (unreachable at <code>http://localhost:8080</code>). Running in **Client-Side Preview Mode** so you can view/interact with the pages.
              </span>
            </div>
            <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
              <button 
                onClick={() => setForceDemoMode(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
              >
                Enable Demo Data
              </button>
            </div>
          </div>
        )}

        {/* 5. Scrollable Main Content Frame */}
        <main id="main-content-scroll" className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-slate-50/50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

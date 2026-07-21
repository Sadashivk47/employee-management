import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import EmployeeForm from './components/EmployeeForm';
import EmployeeProfile from './components/EmployeeProfile';

// Protective Route guard ensuring the user has a stored authentication token
const ProtectedRoutes = () => {
  const token = localStorage.getItem('employee_portal_token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
};

// Public Route guard preventing authenticated users from reaching Login again
const PublicRoutes = () => {
  const token = localStorage.getItem('employee_portal_token');
  
  if (token) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
};

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Guest Routes */}
          <Route element={<PublicRoutes />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Administrative Panel Routes */}
          <Route element={<ProtectedRoutes />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<EmployeeList />} />
              <Route path="/employees/add" element={<EmployeeForm />} />
              <Route path="/employees/edit/:id" element={<EmployeeForm />} />
              <Route path="/employees/:id" element={<EmployeeProfile />} />
            </Route>
          </Route>

          {/* Graceful Fallback redirection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

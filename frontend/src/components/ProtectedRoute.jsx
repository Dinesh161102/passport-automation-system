import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  // If not logged in, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  // If no role restriction, allow access
  if (!allowedRoles) {
    return children;
  }
  
  // Check if user has required role
  if (userStr) {
    const user = JSON.parse(userStr);
    if (allowedRoles.includes(user.role)) {
      return children;
    }
  }
  
  // Unauthorized - redirect based on role
  if (userStr) {
    const user = JSON.parse(userStr);
    switch(user.role) {
      case 'psk_officer':
        return <Navigate to="/psk-dashboard" replace />;
      case 'police_officer':
        return <Navigate to="/police-dashboard" replace />;
      case 'admin':
        return <Navigate to="/admin-dashboard" replace />;
      default:
        return <Navigate to="/dashboard" replace />;
    }
  }
  
  return <Navigate to="/login" replace />;
}

export default ProtectedRoute;

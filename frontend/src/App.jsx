import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Dashboard from './components/Dashboard.jsx';
import NewApplication from './components/NewApplication.jsx';
import ApplicationDetails from './components/ApplicationDetails.jsx';
import BookAppointment from './components/BookAppointment.jsx';
import Payment from './components/Payment.jsx';
import TrackApplication from './components/TrackApplication.jsx';
import Notifications from './components/Notifications.jsx';
import PSKDashboard from './components/PSKDashboard.jsx';
import PSKVerify from './components/PSKVerify.jsx';
import PoliceDashboard from './components/PoliceDashboard.jsx';
import PoliceVerify from './components/PoliceVerify.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import AdminApprove from './components/AdminApprove.jsx';
import AdminDispatch from './components/AdminDispatch.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Applicant Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/applications/new" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <NewApplication />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/applications/:id" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <ApplicationDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/applications/:id/appointment" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <BookAppointment />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/applications/:id/payment" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <Payment />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/track" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <TrackApplication />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/notifications" 
          element={
            <ProtectedRoute allowedRoles={['applicant']}>
              <Notifications />
            </ProtectedRoute>
          } 
        />
        
        {/* PSK Officer Routes */}
        <Route 
          path="/psk-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['psk_officer']}>
              <PSKDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/psk/verify/:id" 
          element={
            <ProtectedRoute allowedRoles={['psk_officer']}>
              <PSKVerify />
            </ProtectedRoute>
          } 
        />
        
        {/* Police Officer Routes */}
        <Route 
          path="/police-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['police_officer']}>
              <PoliceDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/police/verify/:id" 
          element={
            <ProtectedRoute allowedRoles={['police_officer']}>
              <PoliceVerify />
            </ProtectedRoute>
          } 
        />
        
        {/* Admin Routes */}
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/approve/:id" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminApprove />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dispatch/:id" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDispatch />
            </ProtectedRoute>
          } 
        />
        
        {/* Root redirect */}
        <Route 
          path="/" 
          element={<Navigate to="/login" replace />} 
        />
      </Routes>
    </Router>
  );
}

export default App;

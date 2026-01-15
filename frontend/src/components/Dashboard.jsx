import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService, authService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [userRes, appsRes] = await Promise.all([
        authService.getCurrentUser(),
        applicationService.getAll(),
      ]);
      setUser(userRes.data);
      setApplications(appsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      'Draft': 'badge-draft',
      'Submitted': 'badge-submitted',
      'Documents Uploaded': 'badge-submitted',
      'Appointment Booked': 'badge-submitted',
      'Payment Completed': 'badge-success',
      'PSK Verified': 'badge-success',
      'Police Verified': 'badge-success',
      'Approved': 'badge-success',
      'Passport Generated': 'badge-success',
      'Dispatched': 'badge-success',
      'Rejected': 'badge-danger',
    };
    return statusMap[status] || 'badge-draft';
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="dashboard">
          <div className="dashboard-header">
            <h1>Welcome, {user?.full_name}</h1>
            <p>Manage your passport applications</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Applications</h3>
              <p>{applications.length}</p>
            </div>
            <div className="stat-card">
              <h3>In Progress</h3>
              <p>{applications.filter(app => !['Approved', 'Rejected', 'Dispatched', 'Passport Generated'].includes(app.status)).length}</p>
            </div>
            <div className="stat-card">
              <h3>Passport Ready</h3>
              <p>{applications.filter(app => ['Passport Generated', 'Dispatched'].includes(app.status)).length}</p>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>My Applications</h2>
              <button onClick={() => navigate('/applications/new')} className="btn-primary" style={{ width: 'auto' }}>
                New Application
              </button>
            </div>

            {applications.length === 0 ? (
              <p>No applications yet. Create your first passport application!</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Application Number</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td>{app.application_number}</td>
                      <td>{app.full_name}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>{new Date(app.created_at).toLocaleDateString()}</td>
                      <td>
                        <button 
                          onClick={() => navigate(`/applications/${app.id}`)} 
                          className="btn-secondary"
                          style={{ padding: '0.5rem 1rem', marginRight: '0.5rem' }}
                        >
                          View Details
                        </button>
                        {(app.status === 'Passport Generated' || app.status === 'Dispatched') && (
                          <span style={{ 
                            backgroundColor: '#10b981', 
                            color: 'white', 
                            padding: '0.5rem 1rem', 
                            borderRadius: '4px',
                            fontSize: '0.875rem',
                            fontWeight: 'bold'
                          }}>
                            ✓ Passport Ready
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;

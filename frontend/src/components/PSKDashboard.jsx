import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { pskService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function PSKDashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchApplications = useCallback(async () => {
    try {
      const res = await pskService.getApplications();
      setApplications(res.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const getFilteredApplications = () => {
    if (filter === 'pending') {
      return applications.filter(app => app.status === 'Payment Completed');
    }
    if (filter === 'verified') {
      return applications.filter(app => app.status === 'PSK Verified');
    }
    return applications;
  };

  const getStatusCounts = () => {
    const pending = applications.filter(app => app.status === 'Payment Completed').length;
    const verified = applications.filter(app => app.status === 'PSK Verified').length;
    return { total: applications.length, pending, verified };
  };

  const counts = getStatusCounts();
  const filteredApplications = getFilteredApplications();

  return (
    <>
      <Navbar />
      <div className="container dashboard">
        <div className="dashboard-header">
          <h1>PSK Officer Dashboard</h1>
          <p className="text-muted">Verify passport applications</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-label">Total Applications</div>
            <div className="stat-value">{counts.total}</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-label">Pending Verification</div>
            <div className="stat-value">{counts.pending}</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Verified</div>
            <div className="stat-value">{counts.verified}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Applications</h2>
            <div className="flex gap-2">
              <button
                className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={`btn btn-sm ${filter === 'pending' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>
              <button
                className={`btn btn-sm ${filter === 'verified' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('verified')}
              >
                Verified
              </button>
            </div>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : filteredApplications.length === 0 ? (
              <p className="text-center text-muted">No applications found</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Applicant Name</th>
                    <th>Type</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map(app => (
                    <tr key={app.id}>
                      <td>{app.id.substring(0, 8)}</td>
                      <td>{app.full_name}</td>
                      <td>
                        <span className="status-badge status-submitted">
                          {app.application_type}
                        </span>
                      </td>
                      <td>{new Date(app.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge status-${app.status}`}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => navigate(`/psk/verify/${app.id}`)}
                        >
                          {app.status === 'Payment Completed' ? 'Verify' : 'View'}
                        </button>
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

export default PSKDashboard;

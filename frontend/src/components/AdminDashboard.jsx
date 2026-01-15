import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function AdminDashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchApplications = useCallback(async () => {
    try {
      const res = await adminService.getApplications();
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
    if (filter === 'pending_approval') {
      return applications.filter(app => app.status === 'Police Verified');
    }
    if (filter === 'approved') {
      return applications.filter(app => app.status === 'Approved');
    }
    if (filter === 'passport_generated') {
      return applications.filter(app => app.status === 'Passport Generated');
    }
    if (filter === 'dispatched') {
      return applications.filter(app => app.status === 'Dispatched');
    }
    return applications;
  };

  const getStatusCounts = () => {
    const pendingApproval = applications.filter(app => app.status === 'Police Verified').length;
    const approved = applications.filter(app => app.status === 'Approved').length;
    const passportGenerated = applications.filter(app => app.status === 'Passport Generated').length;
    const dispatched = applications.filter(app => app.status === 'Dispatched').length;
    return { total: applications.length, pendingApproval, approved, passportGenerated, dispatched };
  };

  const counts = getStatusCounts();
  const filteredApplications = getFilteredApplications();

  return (
    <>
      <Navbar />
      <div className="container dashboard">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p className="text-muted">Manage passport applications</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-label">Total Applications</div>
            <div className="stat-value">{counts.total}</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-label">Pending Approval</div>
            <div className="stat-value">{counts.pendingApproval}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Approved</div>
            <div className="stat-value">{counts.approved}</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Generated</div>
            <div className="stat-value">{counts.passportGenerated}</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Dispatched</div>
            <div className="stat-value">{counts.dispatched}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">All Applications</h2>
            <div className="flex gap-2">
              <button
                className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={`btn btn-sm ${filter === 'pending_approval' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('pending_approval')}
              >
                Pending Approval
              </button>
              <button
                className={`btn btn-sm ${filter === 'approved' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('approved')}
              >
                Approved
              </button>
              <button
                className={`btn btn-sm ${filter === 'passport_generated' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('passport_generated')}
              >
                Generated
              </button>
              <button
                className={`btn btn-sm ${filter === 'dispatched' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter('dispatched')}
              >
                Dispatched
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
                          {app.application_type || app.passport_type || 'Fresh'}
                        </span>
                      </td>
                      <td>{new Date(app.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge status-${app.status || 'pending'}`}>
                          {app.status ? app.status.replace(/_/g, ' ') : 'Pending'}
                        </span>
                      </td>
                      <td>
                        {(app.status === 'Police Verified' || app.status === 'police_verified') && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => navigate(`/admin/approve/${app.id}`)}
                          >
                            Approve
                          </button>
                        )}
                        {(app.status === 'Passport Generated' || app.status === 'passport_generated') && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => navigate(`/admin/dispatch/${app.id}`)}
                          >
                            Dispatch
                          </button>
                        )}
                        {(app.status === 'Approved' || app.status === 'approved' || app.status === 'Dispatched' || app.status === 'dispatched') && (
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => navigate(`/admin/approve/${app.id}`)}
                          >
                            View
                          </button>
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

export default AdminDashboard;

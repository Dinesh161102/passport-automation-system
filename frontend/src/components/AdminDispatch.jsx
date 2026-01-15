import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function AdminDispatch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDispatchConfirm, setShowDispatchConfirm] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await adminService.getById(id);
      setApplication(res.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDispatchClick = () => {
    if (!trackingNumber.trim()) {
      alert('Please enter a tracking number');
      return;
    }
    setShowDispatchConfirm(true);
  };

  const handleDispatch = async () => {
    setSubmitting(true);
    setShowDispatchConfirm(false);
    try {
      await adminService.dispatch(id, { tracking_number: trackingNumber });
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/admin-dashboard');
      }, 2000);
    } catch (error) {
      alert(error.response?.data?.detail || 'Error dispatching passport');
      console.error('Dispatch error:', error);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </>
    );
  }

  if (!application) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p className="text-center text-muted mt-3">Application not found</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Dispatch Passport</h2>
              <p className="text-muted">Application ID: {id.substring(0, 8)}</p>
            </div>
            <span className={`status-badge status-${application.status}`}>
              {application.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="card-body">
            <h3 className="mb-2">Applicant Information</h3>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Full Name</label>
                <p className="font-bold">{application.full_name}</p>
              </div>
              <div className="form-group">
                <label>Application Type</label>
                <p className="font-bold">{application.application_type}</p>
              </div>
            </div>

            <h3 className="mb-2 mt-3">Delivery Address</h3>
            <div className="form-group mb-3">
              <label>Complete Address</label>
              <p className="font-bold">
                {application.full_name}<br />
                {application.address}<br />
                {application.city}, {application.state} - {application.pincode}<br />
                {application.country}<br />
                <br />
                Mobile: {application.mobile}
              </p>
            </div>

            <h3 className="mb-2 mt-3">Application Timeline</h3>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Applied On</label>
                <p className="font-bold">{new Date(application.created_at).toLocaleString()}</p>
              </div>
              <div className="form-group">
                <label>Last Updated</label>
                <p className="font-bold">{new Date(application.updated_at).toLocaleString()}</p>
              </div>
            </div>

            {application.status === 'Passport Generated' && (
              <>
                <h3 className="mb-2 mt-3">Dispatch Details</h3>
                <div className="info-message mb-3">
                  <strong>Note:</strong> Please enter the courier tracking number for the passport dispatch.
                </div>
                <div className="form-group">
                  <label>Tracking Number *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g., TRACK123456789"
                    required
                  />
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    className="btn btn-success"
                    onClick={handleDispatchClick}
                    disabled={submitting || !trackingNumber.trim()}
                  >
                    {submitting ? 'Dispatching...' : '📦 Mark as Dispatched'}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => navigate('/admin-dashboard')}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {application.status === 'Dispatched' && (
              <div className="success-message">
                <strong>✓ Passport Dispatched</strong><br />
                Tracking Number: {application.tracking_number || 'N/A'}
              </div>
            )}
          </div>
        </div>

      {/* Dispatch Confirmation Modal */}
      {showDispatchConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirm Dispatch</h3>
              <button className="modal-close" onClick={() => setShowDispatchConfirm(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to mark this passport as dispatched?</p>
              <p><strong>Tracking Number:</strong> {trackingNumber}</p>
              <p className="text-muted">The applicant will be notified about the dispatch.</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-success" 
                onClick={handleDispatch}
                disabled={submitting}
              >
                {submitting ? 'Dispatching...' : 'Confirm Dispatch'}
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowDispatchConfirm(false)}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Success!</h3>
            </div>
            <div className="modal-body">
              <p>Passport dispatched successfully!</p>
              <p><strong>Tracking Number:</strong> {trackingNumber}</p>
              <p className="text-muted">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default AdminDispatch;

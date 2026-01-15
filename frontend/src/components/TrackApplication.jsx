import React, { useState } from 'react';
import { trackingService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function TrackApplication() {
  const [applicationNumber, setApplicationNumber] = useState('');
  const [trackingData, setTrackingData] = useState(null);
  const [statusHistory, setStatusHistory] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTrackingData(null);

    try {
      const [trackRes, historyRes] = await Promise.all([
        trackingService.track(applicationNumber),
        trackingService.getStatusHistory(applicationNumber.split('PA')[1])
      ]);
      
      setTrackingData(trackRes.data);
      setStatusHistory(historyRes.data);
    } catch (err) {
      setError('Application not found. Please check the application number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>Track Application Status</h2>
          
          <form onSubmit={handleTrack} style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', maxWidth: '600px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Application Number (e.g., PA202412345678)"
                value={applicationNumber}
                onChange={(e) => setApplicationNumber(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={loading}>
                {loading ? 'Tracking...' : 'Track'}
              </button>
            </div>
          </form>

          {error && <div className="error-message" style={{ marginTop: '1rem' }}>{error}</div>}

          {trackingData && (
            <div style={{ marginTop: '2rem' }}>
              <div style={{ padding: '1.5rem', backgroundColor: '#f3f4f6', borderRadius: '8px', marginBottom: '2rem' }}>
                <h3>Application Information</h3>
                <p><strong>Application Number:</strong> {trackingData.application_number}</p>
                <p><strong>Applicant Name:</strong> {trackingData.full_name}</p>
                <p><strong>Current Status:</strong> <span className="badge badge-success">{trackingData.status}</span></p>
                {trackingData.passport_number && (
                  <p><strong>Passport Number:</strong> {trackingData.passport_number}</p>
                )}
                {trackingData.tracking_id && (
                  <p><strong>Tracking ID:</strong> {trackingData.tracking_id}</p>
                )}
              </div>

              {statusHistory && (
                <div className="status-timeline">
                  <h3 style={{ marginBottom: '1.5rem' }}>Status Timeline</h3>
                  {statusHistory.status_flow.map((item, index) => (
                    <div key={index} className="timeline-item">
                      <div className={`timeline-marker ${item.completed ? 'completed' : 'pending'}`}>
                        {item.completed ? '✓' : index + 1}
                      </div>
                      <div className="timeline-content">
                        <h3>{item.status}</h3>
                        <p>{item.completed ? 'Completed' : 'Pending'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default TrackApplication;

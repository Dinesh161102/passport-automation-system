import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { policeService, documentService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function PoliceVerify() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [comments, setComments] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('verified');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [documentUrl, setDocumentUrl] = useState(null);
  const [loadingDocument, setLoadingDocument] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [appRes, docsRes] = await Promise.all([
        policeService.getById(id),
        documentService.getAll(id),
      ]);
      setApplication(appRes.data);
      setDocuments(docsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const viewDocument = async (doc) => {
    console.log('Viewing document:', doc);
    setSelectedDocument(doc);
    setShowModal(true);
    setLoadingDocument(true);
    
    try {
      const url = await documentService.view(doc.id);
      setDocumentUrl(url);
    } catch (error) {
      console.error('Error loading document:', error);
      alert('Failed to load document. Please try again.');
    } finally {
      setLoadingDocument(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDocument(null);
    if (documentUrl) {
      URL.revokeObjectURL(documentUrl);
      setDocumentUrl(null);
    }
  };

  const handleVerification = async (approved) => {
    if (!comments.trim()) {
      alert('Please add verification comments');
      return;
    }

    setSubmitting(true);
    try {
      await policeService.verify(id, {
        police_verified: approved ? 'Verified' : 'Rejected',
        police_remarks: comments
      });
      
      if (approved) {
        setSuccessMessage('✓ Police Verification Completed Successfully!\n\nThe application has been verified and will now proceed to Admin for final approval.');
      } else {
        setSuccessMessage('✗ Application Rejected\n\nThe application has been rejected and the applicant will be notified.');
      }
      setShowSuccessModal(true);
      
      setTimeout(() => {
        navigate('/police-dashboard');
      }, 3000);
    } catch (error) {
      alert('Error updating verification status');
      console.error('Verification error:', error);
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
              <h2 className="card-title">Police Verification</h2>
              <p className="text-muted">Application ID: {id.substring(0, 8)}</p>
            </div>
            <span className={`status-badge status-${application.status}`}>
              {application.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="card-body">
            <h3 className="mb-2">Personal Information</h3>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Full Name</label>
                <p className="font-bold">{application.full_name}</p>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <p className="font-bold">{application.date_of_birth}</p>
              </div>
            </div>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Gender</label>
                <p className="font-bold">{application.gender}</p>
              </div>
              <div className="form-group">
                <label>Marital Status</label>
                <p className="font-bold">{application.marital_status}</p>
              </div>
            </div>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Email</label>
                <p className="font-bold">{application.email}</p>
              </div>
              <div className="form-group">
                <label>Mobile</label>
                <p className="font-bold">{application.mobile}</p>
              </div>
            </div>

            <h3 className="mb-2 mt-3">Address for Verification</h3>
            <div className="form-group mb-3">
              <label>Street Address</label>
              <p className="font-bold">{application.address}</p>
            </div>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>City</label>
                <p className="font-bold">{application.city}</p>
              </div>
              <div className="form-group">
                <label>State</label>
                <p className="font-bold">{application.state}</p>
              </div>
            </div>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Pincode</label>
                <p className="font-bold">{application.pincode}</p>
              </div>
              <div className="form-group">
                <label>Country</label>
                <p className="font-bold">{application.country}</p>
              </div>
            </div>

            <h3 className="mb-2 mt-3">Application Details</h3>
            <div className="form-row mb-3">
              <div className="form-group">
                <label>Application Type</label>
                <p className="font-bold">{application.application_type}</p>
              </div>
              <div className="form-group">
                <label>Applied On</label>
                <p className="font-bold">{new Date(application.created_at).toLocaleString()}</p>
              </div>
            </div>

            <h3 className="mb-2 mt-3">Uploaded Documents</h3>
            {documents.length === 0 ? (
              <p className="text-muted">No documents uploaded</p>
            ) : (
              <div className="uploaded-files">
                {documents.map(doc => (
                  <div key={doc.id} className="uploaded-file">
                    <div>
                      <strong>{doc.document_type}</strong>
                      <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        {doc.file_name} • Uploaded: {new Date(doc.uploaded_at).toLocaleString()}
                      </p>
                    </div>
                    <button 
                      onClick={() => viewDocument(doc)} 
                      className="btn btn-sm btn-primary"
                    >
                      View Document
                    </button>
                  </div>
                ))}
              </div>
            )}

            {(application.status === 'PSK Verified' || application.status === 'psk_verified') && (
              <>
                <h3 className="mb-2 mt-3">Police Verification</h3>
                <div style={{ 
                  background: '#e0f2fe', 
                  border: '1px solid #7dd3fc', 
                  borderRadius: '8px', 
                  padding: '12px 16px', 
                  marginBottom: '16px',
                  color: '#0c4a6e'
                }}>
                  <strong>📋 Note:</strong> Please verify the applicant's address and background before approval.
                </div>
                <div className="form-group">
                  <label>Verification Status</label>
                  <select 
                    className="form-select" 
                    value={verificationStatus}
                    onChange={(e) => setVerificationStatus(e.target.value)}
                  >
                    <option value="verified">Verified</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Verification Comments *</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Add verification comments (e.g., Address verified, No criminal records found)..."
                    required
                  />
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    className="btn btn-success"
                    onClick={() => handleVerification(true)}
                    disabled={submitting || !comments.trim()}
                  >
                    {submitting ? 'Verifying...' : 'Verify & Approve'}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleVerification(false)}
                    disabled={submitting || !comments.trim()}
                  >
                    {submitting ? 'Rejecting...' : 'Reject'}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => navigate('/police-dashboard')}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Document Preview Modal */}
      {showModal && selectedDocument && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h3>{selectedDocument.document_type}</h3>
              <button onClick={closeModal} className="modal-close">&times;</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem' }}>
              <p className="text-muted mb-3">{selectedDocument.file_name}</p>
              {loadingDocument ? (
                <div className="loading">
                  <div className="spinner"></div>
                  <p style={{ marginTop: '1rem', color: '#64748b' }}>Loading document...</p>
                </div>
              ) : selectedDocument.file_name.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i) ? (
                <img 
                  src={documentUrl}
                  alt={selectedDocument.document_type}
                  style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '8px' }}
                  onLoad={() => console.log('Image loaded successfully')}
                  onError={(e) => {
                    console.error('Image failed to load');
                    e.target.alt = 'Failed to load image';
                  }}
                />
              ) : selectedDocument.file_name.match(/\.pdf$/i) ? (
                <iframe
                  src={documentUrl}
                  style={{ width: '100%', height: '70vh', border: 'none', borderRadius: '8px' }}
                  title={selectedDocument.document_type}
                />
              ) : (
                <div>
                  <p>Preview not available for this file type</p>
                  <a 
                    href={documentUrl}
                    download={selectedDocument.file_name}
                    className="btn btn-primary mt-2"
                  >
                    Download File
                  </a>
                </div>
              )}
            </div>
            <div className="modal-footer" style={{ justifyContent: 'space-between', gap: '1rem' }}>
              <button onClick={closeModal} className="btn btn-secondary">Close</button>
              {(application.status === 'PSK Verified' || application.status === 'psk_verified') && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn btn-success"
                    onClick={() => {
                      closeModal();
                      handleVerification(true);
                    }}
                    disabled={submitting || !comments.trim()}
                    title={!comments.trim() ? 'Please add comments first' : ''}
                  >
                    ✓ Verify & Approve
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => {
                      closeModal();
                      handleVerification(false);
                    }}
                    disabled={submitting || !comments.trim()}
                    title={!comments.trim() ? 'Please add comments first' : ''}
                  >
                    ✗ Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header" style={{ background: successMessage.includes('✓') ? '#dcfce7' : '#fee2e2' }}>
              <h3 style={{ color: successMessage.includes('✓') ? '#166534' : '#991b1b' }}>
                {successMessage.includes('✓') ? 'Success!' : 'Rejected'}
              </h3>
            </div>
            <div className="modal-body" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '1rem' }}>
                {successMessage.includes('✓') ? '✓' : '✗'}
              </div>
              <p style={{ fontSize: '16px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {successMessage}
              </p>
              <p style={{ fontSize: '14px', color: '#64748b', marginTop: '1rem' }}>
                Redirecting to dashboard...
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PoliceVerify;

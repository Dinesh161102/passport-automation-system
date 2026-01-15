import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentService, adminService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function AdminApprove() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentUrl, setDocumentUrl] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [currentDocIndex, setCurrentDocIndex] = useState(0);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showGenerateConfirm, setShowGenerateConfirm] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [appRes, docsRes] = await Promise.all([
        adminService.getById(id),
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

  const viewDocument = useCallback(async (documentId, documentName, index) => {
    try {
      const blob = await documentService.view(documentId);
      const url = URL.createObjectURL(blob);
      setDocumentUrl(url);
      setSelectedDocument(documentName);
      setCurrentDocIndex(index);
    } catch (err) {
      console.error('Error viewing document:', err);
      alert('Failed to load document');
    }
  }, []);

  const closeDocumentViewer = useCallback(() => {
    if (documentUrl) {
      URL.revokeObjectURL(documentUrl);
    }
    setDocumentUrl(null);
    setSelectedDocument(null);
    setCurrentDocIndex(0);
  }, [documentUrl]);

  const viewNextDocument = useCallback(async () => {
    if (currentDocIndex < documents.length - 1) {
      const nextDoc = documents[currentDocIndex + 1];
      await viewDocument(nextDoc.id, nextDoc.document_type, currentDocIndex + 1);
    }
  }, [currentDocIndex, documents, viewDocument]);

  const viewPreviousDocument = useCallback(async () => {
    if (currentDocIndex > 0) {
      const prevDoc = documents[currentDocIndex - 1];
      await viewDocument(prevDoc.id, prevDoc.document_type, currentDocIndex - 1);
    }
  }, [currentDocIndex, documents, viewDocument]);

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      await adminService.approve(id);
      setSuccessMessage('Application approved successfully! Status: Approved');
      setShowSuccess(true);
      // Refresh data to show new status
      await fetchData();
      setSubmitting(false);
    } catch (error) {
      alert(error.response?.data?.detail || 'Error approving application');
      console.error('Approval error:', error);
      setSubmitting(false);
    }
  };

  const handleGeneratePassport = async () => {
    setSubmitting(true);
    setShowGenerateConfirm(false);
    try {
      const response = await adminService.generatePassport(id);
      setSuccessMessage(`Passport generated successfully! Passport Number: ${response.data.passport.passport_number}`);
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/admin-dashboard');
      }, 3000);
    } catch (error) {
      alert(error.response?.data?.detail || 'Error generating passport');
      console.error('Generate passport error:', error);
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setSubmitting(true);
    try {
      await adminService.reject(id);
      alert('Application rejected successfully');
      navigate('/admin-dashboard');
    } catch (error) {
      alert('Error rejecting application');
      console.error('Rejection error:', error);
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
              <h2 className="card-title">Approve Application</h2>
              <p className="text-muted">Application ID: {id.substring(0, 8)}</p>
            </div>
            <span className={`status-badge status-${application.status}`}>
              {application.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="card-body">
            <h3 className="mb-2">Applicant Details</h3>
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

            <h3 className="mb-2 mt-3">Contact Information</h3>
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

            <h3 className="mb-2 mt-3">Address</h3>
            <div className="form-group mb-3">
              <label>Complete Address</label>
              <p className="font-bold">
                {application.address}<br />
                {application.city}, {application.state} - {application.pincode}<br />
                {application.country}
              </p>
            </div>

            <h3 className="mb-2 mt-3">Application Information</h3>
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

            <h3 className="mb-2 mt-3">Documents</h3>, index
            {documents.length === 0 ? (
              <p className="text-muted">No documents uploaded</p>
            ) : (
              <div className="uploaded-files">
                {documents.map((doc, index) => (
                  <div key={doc.id} className="uploaded-file">
                    <div>
                      <strong>{doc.document_type}</strong>
                      <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Uploaded: {new Date(doc.uploaded_at).toLocaleString()}
                      </p>
                    </div>
                    <button 
                      onClick={() => viewDocument(doc.id, doc.document_type, index)}
                      className="btn btn-sm btn-outline"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}

            <h3 className="mb-2 mt-3">Verification Status</h3>
            <div className="success-message">
              <strong>✓ PSK Verification:</strong> Completed<br />
              <strong>✓ Police Verification:</strong> Completed
            </div>

            {application.status === 'Police Verified' && (
              <>
                <h3 className="mb-2 mt-3">Final Approval</h3>
                <div className="info-message mb-3">
                  <strong>Note:</strong> Review all details carefully before approving or rejecting this application.
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-success"
                    onClick={handleApprove}
                    disabled={submitting}
                  >
                    {submitting ? 'Approving...' : '✓ Approve Application'}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => setShowRejectConfirm(true)}
                    disabled={submitting}
                  >
                    ✗ Reject Application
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

            {application.status === 'Approved' && (
              <>
                <h3 className="mb-2 mt-3">Passport Generation</h3>
                <div className="success-message mb-3">
                  <strong>✓ Application Approved</strong><br />
                  This application has been approved. Click below to generate the passport.
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowGenerateConfirm(true)}
                    disabled={submitting}
                  >
                    {submitting ? 'Generating...' : '📄 Generate Passport'}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => navigate('/admin-dashboard')}
                    disabled={submitting}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Document Viewer Modal */}
      {selectedDocument && documentUrl && (
        <div className="modal-overlay" onClick={closeDocumentViewer}>
          <div className="modal-content modal-large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedDocument} ({currentDocIndex + 1} of {documents.length})</h3>
              <button className="modal-close" onClick={closeDocumentViewer}>&times;</button>
            </div>
            <div className="modal-body">
              <img src={documentUrl} alt={selectedDocument} style={{ width: '100%', height: 'auto' }} />
            </div>
            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <div className="flex gap-2">
                <button 
                  className="btn btn-secondary" 
                  onClick={viewPreviousDocument}
                  disabled={currentDocIndex === 0}
                >
                  ← Previous
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={viewNextDocument}
                  disabled={currentDocIndex === documents.length - 1}
                >
                  Next →
                </button>
              </div>
              <div className="flex gap-2">
                {application?.status === 'Police Verified' && (
                  <>
                    <button 
                      className="btn btn-success" 
                      onClick={handleApprove}
                      disabled={submitting}
                    >
                      {submitting ? 'Approving...' : '✓ Approve'}
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => {
                        closeDocumentViewer();
                        setShowRejectConfirm(true);
                      }}
                      disabled={submitting}
                    >
                      ✗ Reject
                    </button>
                  </>
                )}
                <button className="btn btn-secondary" onClick={closeDocumentViewer}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {showRejectConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Reject Application</h3>
              <button className="modal-close" onClick={() => setShowRejectConfirm(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to reject this application?</p>
              <p className="text-muted">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-danger" 
                onClick={handleReject}
                disabled={submitting}
              >
                {submitting ? 'Rejecting...' : 'Confirm Reject'}
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowRejectConfirm(false)}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Passport Confirmation Modal */}
      {showGenerateConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Generate Passport</h3>
              <button className="modal-close" onClick={() => setShowGenerateConfirm(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to generate the passport for this application?</p>
              <p className="text-muted">A unique passport number will be assigned and the applicant will be notified.</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary" 
                onClick={handleGeneratePassport}
                disabled={submitting}
              >
                {submitting ? 'Generating...' : 'Confirm Generate'}
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowGenerateConfirm(false)}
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
              <button className="modal-close" onClick={() => setShowSuccess(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>{successMessage}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminApprove;

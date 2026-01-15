import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService, documentService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadFile, setUploadFile] = useState(null);
  const [documentType, setDocumentType] = useState('Photo');

  const fetchApplication = useCallback(async () => {
    try {
      const [appRes, docsRes, passportRes] = await Promise.all([
        applicationService.getById(id),
        documentService.getAll(id),
        applicationService.getPassport(id),
      ]);
      setApplication(appRes.data);
      setDocuments(docsRes.data);
      if (passportRes.data.passport_generated) {
        setPassport(passportRes.data);
      }
    } catch (error) {
      console.error('Error fetching application:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleSubmitApplication = async () => {
    try {
      await applicationService.submit(id);
      alert('Application submitted successfully!');
      fetchApplication();
    } catch (error) {
      alert('Error submitting application');
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('document_type', documentType);

    try {
      await documentService.upload(id, formData);
      alert('Document uploaded successfully!');
      setUploadFile(null);
      fetchApplication();
    } catch (error) {
      alert('Error uploading document');
    }
  };

  const handleBookAppointment = () => {
    navigate(`/applications/${id}/appointment`);
  };

  const handlePayment = () => {
    navigate(`/applications/${id}/payment`);
  };

  const handleDownloadPassportPDF = async () => {
    try {
      const blob = await applicationService.downloadPassportPDF(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Passport_Certificate_${passport?.passport_number || 'Certificate'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error downloading passport certificate. Please try again.');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!application) return <div>Application not found</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>Application Details</h2>
          
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '4px' }}>
            <p><strong>Application Number:</strong> {application.application_number}</p>
            <p><strong>Status:</strong> <span className={`badge ${application.status === 'Approved' ? 'badge-success' : 'badge-submitted'}`}>{application.status}</span></p>
            <p><strong>Full Name:</strong> {application.full_name}</p>
            <p><strong>Date of Birth:</strong> {new Date(application.date_of_birth).toLocaleDateString()}</p>
            <p><strong>Address:</strong> {application.address}, {application.city}, {application.state} - {application.pincode}</p>
          </div>

          {/* Passport Information Section */}
          {passport && passport.passport_generated && (
            <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#d1fae5', border: '2px solid #10b981', borderRadius: '8px' }}>
              <h3 style={{ color: '#065f46', marginBottom: '1rem' }}>🎉 Your Passport is Ready!</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <p><strong>Passport Number:</strong></p>
                  <p style={{ fontSize: '1.5rem', color: '#065f46', fontWeight: 'bold' }}>{passport.passport_number}</p>
                </div>
                <div>
                  <p><strong>Issue Date:</strong></p>
                  <p>{new Date(passport.issue_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p><strong>Expiry Date:</strong></p>
                  <p>{new Date(passport.expiry_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p><strong>Delivery Status:</strong></p>
                  <p style={{ fontWeight: 'bold', color: '#065f46' }}>{passport.delivery_status}</p>
                </div>
              </div>
              {passport.tracking_id && (
                <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
                  <p><strong>📦 Tracking Information:</strong></p>
                  <p><strong>Tracking Number:</strong> {passport.tracking_id}</p>
                  {passport.courier_name && <p><strong>Courier:</strong> {passport.courier_name}</p>}
                  {passport.dispatch_date && <p><strong>Dispatch Date:</strong> {new Date(passport.dispatch_date).toLocaleDateString()}</p>}
                </div>
              )}
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button 
                  onClick={handleDownloadPassportPDF}
                  className="btn-success"
                  style={{ 
                    padding: '0.75rem 2rem',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  📄 Download Passport Certificate (PDF)
                </button>
                <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#065f46' }}>
                  Download your official passport confirmation certificate
                </p>
              </div>
            </div>
          )}

          {/* Document Upload Section */}
          {application.status === 'Submitted' && (
            <div style={{ marginTop: '2rem' }}>
              <h3>Upload Documents</h3>
              <form onSubmit={handleFileUpload} style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Document Type</label>
                    <select
                      value={documentType}
                      onChange={(e) => setDocumentType(e.target.value)}
                      className="form-control"
                    >
                      <option value="Photo">Photo</option>
                      <option value="ID Proof">ID Proof</option>
                      <option value="Address Proof">Address Proof</option>
                      <option value="Birth Certificate">Birth Certificate</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Select File</label>
                    <input
                      type="file"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className="form-control"
                      accept=".jpg,.jpeg,.png,.pdf"
                    />
                  </div>
                  <button type="submit" className="btn-success">Upload</button>
                </div>
              </form>

              {documents.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <h4>Uploaded Documents</h4>
                  <ul>
                    {documents.map((doc) => (
                      <li key={doc.id}>{doc.document_type} - {doc.file_name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            {application.status === 'Draft' && (
              <button onClick={handleSubmitApplication} className="btn-success">
                Submit Application
              </button>
            )}
            {application.status === 'Documents Uploaded' && (
              <button onClick={handleBookAppointment} className="btn-success">
                Book Appointment
              </button>
            )}
            {application.status === 'Appointment Booked' && (
              <button onClick={handlePayment} className="btn-success">
                Proceed to Payment
              </button>
            )}
            <button onClick={() => navigate('/dashboard')} className="btn-secondary">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ApplicationDetails;

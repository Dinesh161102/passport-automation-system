import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function NewApplication() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    place_of_birth: '',
    gender: 'Male',
    marital_status: 'Single',
    address: '',
    city: '',
    state: '',
    pincode: '',
    father_name: '',
    mother_name: '',
    passport_type: 'Normal',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await applicationService.create(formData);
      alert('Application created successfully!');
      navigate(`/applications/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>New Passport Application</h2>
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Personal Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  className="form-control"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="date_of_birth"
                  className="form-control"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Place of Birth *</label>
                <input
                  type="text"
                  name="place_of_birth"
                  className="form-control"
                  value={formData.place_of_birth}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Gender *</label>
                <select
                  name="gender"
                  className="form-control"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Marital Status *</label>
                <select
                  name="marital_status"
                  className="form-control"
                  value={formData.marital_status}
                  onChange={handleChange}
                  required
                >
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Passport Type *</label>
                <select
                  name="passport_type"
                  className="form-control"
                  value={formData.passport_type}
                  onChange={handleChange}
                  required
                >
                  <option value="Normal">Normal</option>
                  <option value="Tatkal">Tatkal</option>
                </select>
              </div>
            </div>

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Family Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Father's Name *</label>
                <input
                  type="text"
                  name="father_name"
                  className="form-control"
                  value={formData.father_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mother's Name *</label>
                <input
                  type="text"
                  name="mother_name"
                  className="form-control"
                  value={formData.mother_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Address Details</h3>
            <div className="form-group">
              <label>Address *</label>
              <textarea
                name="address"
                className="form-control"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                required
              ></textarea>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  className="form-control"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  className="form-control"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  className="form-control"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Application'}
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default NewApplication;

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api.jsx';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear messages when user starts typing
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authService.register(formData);
      
      // Show success message
      setSuccess('✓ Registration successful! Redirecting to login...');
      
      // Redirect after showing success message
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      // Handle specific error messages
      const errorMessage = err.response?.data?.detail;
      
      if (errorMessage?.includes('already exists') || errorMessage?.includes('already registered')) {
        setError('❌ Email already exists. Please use a different email or login.');
      } else if (err.response?.status === 400) {
        setError('❌ Invalid data. Please check all fields and try again.');
      } else {
        setError('❌ Registration failed. Please try again or contact support.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h2>Passport Automation System</h2>
          <p>Create Your Account</p>
        </div>
        
        {success && <div className="alert success">{success}</div>}
        {error && <div className="alert error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Full Name</label>
            <input
              type="text"
              name="full_name"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="10-digit mobile number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              required
              maxLength={72}
            />
          </div>
          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        <div className="login-footer">
          <span>Already have an account?</span>
          <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;

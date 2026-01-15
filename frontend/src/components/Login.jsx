import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api.jsx';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await authService.login(formData);
      localStorage.setItem('token', response.data.access_token);

      const userResponse = await authService.getCurrentUser();
      const user = userResponse.data;
      localStorage.setItem('user', JSON.stringify(user));

      setSuccess('Login successful. Redirecting...');

      setTimeout(() => {
        switch (user.role) {
          case 'psk_officer':
            navigate('/psk-dashboard');
            break;
          case 'police_officer':
            navigate('/police-dashboard');
            break;
          case 'admin':
            navigate('/admin-dashboard');
            break;
          default:
            navigate('/dashboard');
        }
      }, 1500);
    } catch (err) {
      const errorMessage = err.response?.data?.detail;

      if (
        errorMessage === 'Incorrect email or password' ||
        errorMessage === 'Invalid credentials' ||
        err.response?.status === 401
      ) {
        setError('Invalid email or password.');
      } else if (err.response?.status === 404) {
        setError('Account not found. Please register.');
      } else {
        setError('Login failed. Please try again.');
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
          <p>Official Login Portal</p>
        </div>

        {success && <div className="alert success">{success}</div>}
        {error && <div className="alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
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
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
              maxLength={72}
            />
          </div>

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>

        <div className="login-footer">
          <span>New applicant?</span>
          <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function BookAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    psk_center: '',
    appointment_date: '',
    time_slot: '',
  });
  const [loading, setLoading] = useState(false);

  const pskCenters = [
    'PSK Delhi - Connaught Place',
    'PSK Mumbai - Andheri',
    'PSK Bangalore - Koramangala',
    'PSK Chennai - T Nagar',
    'PSK Kolkata - Salt Lake',
  ];

  const timeSlots = [
    '09:00-10:00',
    '10:00-11:00',
    '11:00-12:00',
    '12:00-13:00',
    '14:00-15:00',
    '15:00-16:00',
    '16:00-17:00',
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await appointmentService.book(id, formData);
      alert('Appointment booked successfully!');
      navigate(`/applications/${id}`);
    } catch (error) {
      alert('Error booking appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem', maxWidth: '600px', margin: '2rem auto' }}>
          <h2>Book Appointment</h2>
          
          <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
            <div className="form-group">
              <label>Select PSK Center *</label>
              <select
                name="psk_center"
                className="form-control"
                value={formData.psk_center}
                onChange={handleChange}
                required
              >
                <option value="">Choose PSK Center</option>
                {pskCenters.map((center) => (
                  <option key={center} value={center}>{center}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Appointment Date *</label>
              <input
                type="date"
                name="appointment_date"
                className="form-control"
                value={formData.appointment_date}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label>Time Slot *</label>
              <select
                name="time_slot"
                className="form-control"
                value={formData.time_slot}
                onChange={handleChange}
                required
              >
                <option value="">Choose Time Slot</option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="submit" className="btn-success" disabled={loading}>
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
              <button type="button" onClick={() => navigate(`/applications/${id}`)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default BookAppointment;

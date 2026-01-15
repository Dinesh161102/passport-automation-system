import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paymentService } from '../services/api.jsx';
import Navbar from './Navbar.jsx';

function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [amount] = useState(1500); // Default amount (can be Normal: 1500 or Tatkal: 3500)

  const handlePayment = async () => {
    setLoading(true);

    try {
      const response = await paymentService.process(id, { amount });
      alert(`Payment successful! Transaction ID: ${response.data.transaction_id}`);
      navigate(`/applications/${id}`);
    } catch (error) {
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem', maxWidth: '600px', margin: '2rem auto' }}>
          <h2>Payment</h2>
          
          <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '1rem' }}>Payment Summary</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>Passport Fee:</span>
              <span><strong>₹{amount}</strong></span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>Processing Fee:</span>
              <span><strong>₹0</strong></span>
            </div>
            <hr />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem' }}>
              <span><strong>Total Amount:</strong></span>
              <span><strong>₹{amount}</strong></span>
            </div>
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
            <p><strong>Note:</strong> This is a mock payment system for demonstration purposes. In production, integrate with a real payment gateway like Razorpay, PayU, or Paytm.</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button onClick={handlePayment} className="btn-success" disabled={loading}>
              {loading ? 'Processing...' : 'Proceed to Pay'}
            </button>
            <button onClick={() => navigate(`/applications/${id}`)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Payment;

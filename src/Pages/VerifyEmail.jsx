import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import apiConfig from '../services/api';
import './VerifyEmail.css';

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await fetch(apiConfig.verifyEmail(token));
        const data = await res.json();
        
        if (res.ok || data.success) {
          setStatus('success');
          setMessage(data.message || 'Your email address has been successfully verified.');
          // Auto-redirect to login after 4 seconds
          setTimeout(() => {
            navigate('/login');
          }, 4000);
        } else {
          setStatus('error');
          setMessage(data.error || 'The verification link is invalid or has expired.');
        }
      } catch (err) {
        console.error('Email verification error:', err);
        setStatus('error');
        setMessage('A network error occurred. Please try again later.');
      }
    };

    if (token) {
      verifyToken();
    } else {
      setStatus('error');
      setMessage('Invalid verification token.');
    }
  }, [token, navigate]);

  return (
    <div className="verify-email-page section">
      <div className="container verify-container">
        <div className="verify-card">
          {status === 'verifying' && (
            <div className="verify-state loading">
              <div className="verify-spinner"></div>
              <h2>Verifying Your Email</h2>
              <p>We are checking your verification credentials. Please do not close this window.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="verify-state success">
              <div className="verify-icon">✓</div>
              <h2>Verification Successful!</h2>
              <p>{message}</p>
              <p className="redirect-hint">Redirecting you to the login page shortly...</p>
              <Link to="/login" className="btn btn-primary verify-btn">
                Go to Login Now
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="verify-state error">
              <div className="verify-icon">✕</div>
              <h2>Verification Failed</h2>
              <p>{message}</p>
              <div className="verify-actions">
                <Link to="/login" className="btn btn-primary verify-btn">
                  Back to Login
                </Link>
                <Link to="/" className="btn btn-outline verify-btn-outline">
                  Go to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;

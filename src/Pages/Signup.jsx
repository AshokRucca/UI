import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsData } from './Events';
import { registerForEvent } from '../services/api';
import './Signup.css';

// ── Signup ────────────────────────────────────────────────────────────────────
// Flow: User submits name + email → registered for default event →
//       Admin sees them in the dashboard and creates a password →
//       User comes back to Login and uses that admin-created password.

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const eventId = eventsData[0]?.id || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessData(null);

    const cleanEmail = email.toLowerCase().trim();

    if (cleanEmail === 'admin@lms.com') {
      setErrorMsg('A user account with this email already exists.');
      setIsSubmitting(false);
      return;
    }

    try {
      // Step 1: Register for default event (creates the registration record)
      const regData = await registerForEvent(name, cleanEmail, eventId);

      if (!regData.success) {
        setErrorMsg(regData.error || regData.message || 'Registration failed. Please try again.');
        setIsSubmitting(false);
        return;
      }

      // Registration successful — admin will now create their password from the panel
      setSuccessData({ name, email: cleanEmail });
      setName('');
      setEmail('');
    } catch (err) {
      console.error('Signup error:', err);
      setErrorMsg('Failed to connect to the server. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (successData) {
    return (
      <div className="signup-page section">
        <div className="container signup-container">
          <div className="auth-card">
            <div className="signup-success-box" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✔️</div>
              <h3 style={{ marginBottom: '0.75rem', color: '#27ae60' }}>
                Registration Submitted!
              </h3>
              <p style={{ color: '#555', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
                Your registration is received. An admin will review it and create
                your login password shortly.
              </p>

              <div
                style={{
                  marginBottom: '1.5rem',
                  padding: '1rem',
                  backgroundColor: '#eff6ff',
                  borderLeft: '4px solid #3b82f6',
                  borderRadius: '4px',
                  textAlign: 'left',
                }}
              >
                <strong style={{ color: '#1d4ed8' }}>📋 Your Registration Details</strong>
                <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: '#1e3a8a' }}>
                  <div><strong>Name:</strong> {successData.name}</div>
                  <div style={{ marginTop: '4px' }}><strong>Email:</strong> {successData.email}</div>
                </div>
              </div>

              <div
                style={{
                  padding: '1rem',
                  background: 'rgba(46, 204, 113, 0.08)',
                  borderRadius: '8px',
                  borderLeft: '4px solid #2ecc71',
                  fontSize: '0.9rem',
                  color: '#155724',
                  textAlign: 'left',
                  marginBottom: '1.5rem',
                }}
              >
                <strong>What happens next:</strong>
                <br />1. Admin reviews your registration and creates your password.
                <br />2. You will receive your password from the administrator.
                <br />3. Come back to Login and use that password to access your account.
              </div>

              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Go to Login
              </Link>
            </div>

            <div
              className="auth-footer"
              style={{ textAlign: 'center', borderTop: '1px solid #eee', marginTop: '1.5rem', paddingTop: '1.5rem' }}
            >
              <p>
                Already have an account?{' '}
                <Link to="/login" className="auth-link">Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Registration form ───────────────────────────────────────────────────────
  return (
    <div className="signup-page section">
      <div className="container signup-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Student Enrollment & Registration</h2>
            <p>
              Register below with your name and email. Your admin will set up
              your login password and share it with you.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                placeholder="e.g. Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
              {errorMsg && (
                <p className="auth-error-message" style={{ marginTop: '6px' }}>
                  {errorMsg}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-btn"
              style={{ marginTop: '1.5rem' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Register'}
            </button>
          </form>

          <div
            className="auth-footer"
            style={{ textAlign: 'center', borderTop: '1px solid #eee', marginTop: '1.5rem', paddingTop: '1.5rem' }}
          >
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

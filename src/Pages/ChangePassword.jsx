import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './ChangePassword.css';

const ChangePassword = () => {
  const { user, token, changePassword, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !token) {
      navigate('/login');
    }
  }, [token, loading, navigate]);

  if (loading) {
    return (
      <div className="change-password-page section">
        <div className="container" style={{ textAlign: 'center' }}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      setIsSubmitting(false);
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      setIsSubmitting(false);
      return;
    }

    const res = await changePassword(currentPassword, newPassword);
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg('Password updated successfully! Redirecting...');
      setTimeout(() => {
        if (user && user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 2000);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="change-password-page section">
      <div className="container change-password-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Change Password</h2>
            {user && user.isFirstLogin && (
              <div>
                <p className="force-change-notice" style={{ color: '#e67e22', fontWeight: 'bold', marginBottom: '0.75rem' }}>
                  ⚠️ This is your first login. You must change your temporary password to secure your account.
                </p>
                <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
                  <strong>Current Password:</strong> Use the temporary password you received in your email or from your administrator.
                </p>
              </div>
            )}
            {!user?.isFirstLogin && <p>Update your password to keep your account secure.</p>}
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                placeholder="Enter new password (min. 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmNewPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmNewPassword"
                placeholder="Confirm new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            {errorMsg && <p className="auth-error-message" style={{ color: '#e74c3c', marginBottom: '1rem', textAlign: 'center' }}>{errorMsg}</p>}
            {successMsg && <p className="auth-success-message" style={{ color: '#2ecc71', marginBottom: '1rem', textAlign: 'center' }}>{successMsg}</p>}

            <button type="submit" className="btn btn-primary auth-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;

import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      setLoading(false);
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    if (cleanEmail === 'admin@lms.com') {
      setErrorMsg('Admin accounts cannot log in here. Please access the Admin Portal at /admin.');
      setLoading(false);
      return;
    }

    const res = await login(cleanEmail, password);
    setLoading(false);

    if (res.success) {
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else if (res.isFirstLogin) {
        navigate('/change-password');
      } else {
        navigate('/dashboard');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="login-page section">
      <div className="container login-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Log in to your account to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#666' }}>
                Use the password provided by your administrator to log in.
              </p>
            </div>

            {errorMsg && (
              <p className="auth-error-message" style={{ color: '#e74c3c', marginBottom: '1rem', textAlign: 'center' }}>
                {errorMsg}
              </p>
            )}

            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>



          <div className="auth-footer" style={{ marginTop: '1rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f5f5f5', borderRadius: '4px', lineHeight: '1.5' }}>
              <strong>New user?</strong><br />
              Your admin will share your login password after reviewing your registration.
              Use that password here to log in for the first time.
            </p>
            <p style={{ marginTop: '1rem' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="auth-link">Signup</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api';

export default function Login() {
  const [email, setEmail] = useState(''); // using email input for username logic handling in frontend adapter if needed, original form used 'username'
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        login(res.data.user);
        if (res.data.user.is_admin) {
          navigate('/admin');
        } else {
          navigate('/report');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-section">
      <div className="container">
        <div className="row justify-content-center align-items-center min-vh-80" style={{ minHeight: '80vh' }}>
          <div className="col-md-5 col-lg-4">
            {/* Login Card */}
            <div className="login-card slide-up">
              <div className="login-header text-center">
                <img 
                  src="/src/assets/logo-lm.png" 
                  alt="MIT-WPU Logo"
                  className="login-logo mb-3" 
                />
                <h3 className="login-title">Admin Login</h3>
                <p className="login-subtitle">Vyas Building Maintenance Dashboard</p>
              </div>

              {/* Flash Messages (Error) */}
              {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                  <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} id="loginForm">
                <div className="mb-3">
                  <label htmlFor="username" className="form-label">Email or Username</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person"></i>
                    </span>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="username" 
                      name="username"
                      placeholder="Enter username" 
                      required 
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="password" className="form-label">Password</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      className="form-control" 
                      id="password" 
                      name="password"
                      placeholder="Enter password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button 
                      className="btn btn-outline-secondary" 
                      type="button" 
                      id="togglePassword"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                </div>
                
                <div className="d-grid">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Signing In...</>
                    ) : (
                      <><i className="bi bi-box-arrow-in-right me-2"></i>Sign In</>
                    )}
                  </button>
                </div>
              </form>

              <div className="login-footer text-center mt-4">
                <Link to="/" className="text-decoration-none">
                  <i className="bi bi-arrow-left me-1"></i>Back to Home
                </Link>
              </div>
            </div>

            {/* Security Note */}
            <div className="security-note text-center mt-3">
              <small className="text-muted">
                <i className="bi bi-shield-check me-1"></i>
                Authorized personnel only
              </small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar({ isAdmin = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark vyas-navbar">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img 
            src="/src/assets/logo-lm.png" 
            alt="MIT-WPU Logo"
            className="mitwpu-logo me-2" 
          />
          <div className="brand-text-wrapper">
            <span className="brand-text">Fix Link</span>
            <small className="brand-subtitle">Smart Room Maintenance</small>
          </div>
        </Link>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {!isAdmin ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/report">
                    <i className="bi bi-plus-circle me-1"></i>Report Issue
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    <i className="bi bi-shield-lock me-1"></i>Admin
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <span className="nav-link text-white-50">
                    <i className="bi bi-person-circle me-1"></i>{user?.name || 'Administrator'}
                  </span>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin">
                    <i className="bi bi-speedometer2 me-1"></i>Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <a className="nav-link text-danger" href="#" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-1"></i>Logout
                  </a>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function AdminLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar isAdmin={true} />
      <main className="main-content flex-grow-1">
        <Outlet />
      </main>
      
      {/* Footer from original base.html */}
      <footer className="footer mt-auto">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="mb-0">&copy; 2026 FixLink. All rights reserved.</p>
            </div>
            <div className="col-md-6 text-md-end">
              <p className="mb-0">Vyas Building Smart Maintenance System</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

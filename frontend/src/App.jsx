import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import SetupPassword from './pages/Auth/SetupPassword';
import Home from './pages/Home';

// Placeholder Pages (Will replace later)

import ReportForm from './pages/Student/ReportForm';
import Dashboard from './pages/Admin/Dashboard';
import History from './pages/Admin/History';
import StatusMap from './pages/Admin/StatusMap';

// Route Guards
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (requireAdmin && !user.is_admin) {
    return <Navigate to="/report" replace />;
  }
  
  if (!requireAdmin && user.is_admin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.is_admin ? "/admin" : "/report"} replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public / Auth Routes */}
        <Route element={<PublicOnlyRoute><AuthLayout /></PublicOnlyRoute>}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/setup-password" element={<SetupPassword />} />
        </Route>

        {/* Student Routes (Public Reporting) */}
        <Route element={<StudentLayout />}>
          <Route path="/report" element={<ReportForm />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="history" element={<History />} />
          <Route path="map" element={<StatusMap />} />
        </Route>

        {/* Public Routes without layout */}
        <Route path="/" element={<Home />} />
        
        {/* 404 block */}
        <Route path="*" element={<div className="p-8 text-center text-red-500">Route Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;

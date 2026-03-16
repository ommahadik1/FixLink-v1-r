import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../../api';
import { Lock, Loader2, KeyRound } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ password: '', confirm_password: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus({ type: 'error', message: 'No reset token provided. Please request a new link.' });
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    if (formData.password !== formData.confirm_password) {
      setStatus({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    
    if (formData.password.length < 8) {
      setStatus({ type: 'error', message: 'Password must be at least 8 characters long.' });
      return;
    }

    setStatus({ type: '', message: '' });
    setLoading(true);

    try {
      const res = await api.post('/auth/reset-password', {
        token,
        password: formData.password
      });
      if (res.data.success) {
        setStatus({ type: 'success', message: 'Password reset successful. Redirecting to login...' });
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Failed to reset password.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4 text-emerald-600">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Create new password</h1>
        <p className="text-slate-500 text-sm mt-2 max-w-xs">
          Your new password must be different from previous used passwords and at least 8 characters long.
        </p>
      </div>

      {status.message && (
        <div className={`mb-6 p-4 rounded-xl text-sm flex items-start ${status.type === 'error' ? 'bg-red-50 border border-red-100/50 text-red-600' : 'bg-emerald-50 border border-emerald-100/50 text-emerald-600'}`}>
          <span className="flex-1">{status.message}</span>
        </div>
      )}

      {!token ? (
        <div className="text-center mt-6">
          <Link to="/forgot-password" className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium py-2.5 px-6 rounded-xl transition-colors">
            Request new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.confirm_password}
                onChange={e => setFormData({...formData, confirm_password: e.target.value})}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || status.type === 'success'}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
}

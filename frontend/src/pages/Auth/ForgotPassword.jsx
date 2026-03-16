import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { KeyRound, Mail, Loader2, ArrowRight } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setStatus({ type: 'success', message: res.data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Failed to process request.' });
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
        <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
        <p className="text-slate-500 text-sm mt-2 max-w-xs">
          Enter your university email and we'll send you a link to reset your password.
        </p>
      </div>

      {status.message && (
        <div className={`mb-6 p-4 rounded-xl text-sm flex items-start ${status.type === 'error' ? 'bg-red-50 border border-red-100/50 text-red-600' : 'bg-emerald-50 border border-emerald-100/50 text-emerald-600'}`}>
          <span className="flex-1">{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
              placeholder="name@mitwpu.edu.in"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send reset link'}
          {!loading && <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />}
        </button>
      </form>

      <div className="mt-8 text-center border-t border-slate-100 pt-6">
        <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
          Back to login
        </Link>
      </div>
    </div>
  );
}

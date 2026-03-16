import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { Activity, User, Mail, Hash, Loader2, ArrowRight, CheckCircle } from 'lucide-react';

export default function Signup() {
  const [formData, setFormData] = useState({ name: '', prn: '', email: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    
    if (!formData.email.endsWith('@mitwpu.edu.in')) {
      setStatus({ type: 'error', message: 'You must use a valid @mitwpu.edu.in email address.' });
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/signup', formData);
      if (res.data.success) {
        setSuccess(true);
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-8 text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex flex-center items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
          We've sent a verification link to <span className="font-medium text-slate-800">{formData.email}</span>. Please click the link to verify your account and set up your password.
        </p>
        <Link to="/login" className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium py-2.5 px-6 rounded-xl transition-colors">
          Return to login
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/30">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">Create an account</h1>
        <p className="text-slate-500 text-sm mt-1">Join the campus maintenance network</p>
      </div>

      {status.message && (
        <div className={`mb-6 p-4 rounded-xl text-sm flex items-start ${status.type === 'error' ? 'bg-red-50 border border-red-100/50 text-red-600' : 'bg-emerald-50 border border-emerald-100/50 text-emerald-600'}`}>
          <span className="flex-1">{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
              placeholder="John Doe"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">PRN Number</label>
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={formData.prn}
              onChange={e => setFormData({...formData, prn: e.target.value})}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
              placeholder="123456789"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">University Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value.toLowerCase()})}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
              placeholder="name@mitwpu.edu.in"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Must be a valid @mitwpu.edu.in address</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign up'}
          {!loading && <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />}
        </button>
      </form>

      <div className="mt-8 text-center border-t border-slate-100 pt-6">
        <p className="text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-500 transition-colors pb-0.5 border-b border-emerald-600/30 hover:border-emerald-500">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

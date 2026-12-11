import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { Lock, Magnet, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      showToast({ type: 'success', title: 'Welcome Back', message: 'Signed in to Admin Portal.' });
      navigate('/admin/dashboard');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Authentication Failed',
        message: err.message || 'Invalid email or password.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101D35] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="flex items-center gap-3 justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#101D35] text-[#F28C28] flex items-center justify-center">
            <Magnet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#101D35]">Electro Flux Admin</h1>
            <p className="text-xs text-[#697586]">Authorized Staff Portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#697586] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@electrofluxpvtltd.com"
                className="input-industrial pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#697586] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-industrial pl-10"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" loading={submitting} className="w-full">
            Sign In
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link to="/" className="text-xs font-medium text-[#174A78] hover:underline">
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

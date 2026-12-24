import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import api from '../api';

export default function AuthPage({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { name, email, password };
      const res = await api.post(endpoint, payload);
      localStorage.setItem('rb_token', res.data.token);
      localStorage.setItem('rb_user', JSON.stringify(res.data.user));
      onAuth(res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F7] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel (Desktop only) */}
      <div className="hidden lg:flex bg-[#0F2A24] text-white p-8 sm:p-12 lg:p-16 flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E59A1A] flex items-center justify-center text-[#0F2A24]">
            <Star className="w-5 h-5 fill-current" />
          </div>
          <span className="font-semibold text-lg tracking-tight">Review Bridge</span>
        </div>

        <div className="my-12 lg:my-0 max-w-md">
          <h1 className="font-display text-4xl sm:text-5xl leading-tight mb-4">
            Turn every QR scan into a thoughtful Google review.
          </h1>
          <p className="text-sm sm:text-base text-[#D0DFDA] leading-relaxed">
            Customers tap their star rating, pick your shop&apos;s keywords, and copy a ready-to-post review straight to Google.
          </p>
        </div>

        <p className="text-xs text-[#A3C4BC]">
          Built for local shops, cafes, clinics, and service businesses.
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-col min-h-screen lg:min-h-0 justify-between lg:justify-center p-0 lg:p-12">
        {/* Mobile Navbar */}
        <header className="lg:hidden bg-white border-b border-[#DCE3DF] px-5 py-3.5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0F2A24] flex items-center justify-center text-[#E59A1A]">
            <Star className="w-4 h-4 fill-current" />
          </div>
          <span className="font-semibold text-base text-[#0F2A24] tracking-tight">
            Review Bridge
          </span>
        </header>

        <div className="flex-1 flex items-center justify-center p-5 sm:p-8 lg:p-0">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE3DF] p-7 sm:p-10">
          <h2 className="font-display text-3xl text-[#0F2A24] mb-1">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-[#4A635D] mb-6">
            {isLogin
              ? 'Sign in to manage your shops, keywords, and QR codes.'
              : 'Set up your shop owner dashboard in under a minute.'}
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
              {error}
            </div>
          )}

          <form
            key={isLogin ? 'login' : 'register'}
            onSubmit={handleSubmit}
            autoComplete={isLogin ? 'on' : 'off'}
            className="space-y-4"
          >
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-[#0F2A24] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-4 py-3 text-sm focus:ring-2 focus:ring-[#13795B] focus:bg-white outline-none"
                  placeholder="Alex Rivera"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#0F2A24] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-4 py-3 text-sm focus:ring-2 focus:ring-[#13795B] focus:bg-white outline-none"
                placeholder="owner@shop.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F2A24] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-4 py-3 text-sm focus:ring-2 focus:ring-[#13795B] focus:bg-white outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#13795B] hover:bg-[#0F634A] text-white font-semibold text-sm transition-colors disabled:bg-[#CBD5D0] mt-2"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[#4A635D]">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setName('');
                setEmail('');
                setPassword('');
                setError('');
              }}
              className="text-[#13795B] font-semibold hover:underline"
            >
              {isLogin ? 'Register' : 'Sign in'}
            </button>
          </div>
        </div>
        </div>

        {/* Mobile Footer */}
        <footer className="lg:hidden text-center py-4 px-5 text-xs text-[#4A635D] border-t border-[#DCE3DF] bg-white">
          © {new Date().getFullYear()} Review Bridge
        </footer>
      </div>
    </div>
  );
}

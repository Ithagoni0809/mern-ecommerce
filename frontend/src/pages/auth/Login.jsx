import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setError('Unable to reach the server. Please check your internet connection and try again.');
      } else {
        const msg = err.response?.data?.message;
        if (msg) {
          setError(msg);
        } else if (err.response?.status === 401) {
          setError('Incorrect email or password. Please check your credentials and try again.');
        } else if (err.response?.status === 404) {
          setError('No account found with this email address. Please register first.');
        } else if (err.response?.status === 403) {
          setError('Your account has been suspended. Please contact support.');
        } else if (err.response?.status === 500) {
          setError('Server error. Please try again in a few moments.');
        } else {
          setError('Login failed. Please check your email and password and try again.');
        }
      }
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-lg p-8 border border-[#E6E3DC] space-y-6">
        
        <div className="space-y-2 border-b border-[#E6E3DC] pb-5">
          <div className="w-9 h-9 rounded bg-[#18181B] flex items-center justify-center font-bold text-sm text-white">
            B
          </div>
          <h1 className="font-display text-2xl font-medium text-[#18181B]">Sign In to BharatKart</h1>
          <p className="text-xs text-[#57534E]">Access your orders, regional outlet dashboard, or courier station.</p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#57534E] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#F8F7F4] text-sm text-[#18181B] placeholder-[#78716C] pl-9 pr-4 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
              <Mail className="w-4 h-4 text-[#78716C] absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-medium text-[#57534E]">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#C2410C] hover:underline font-medium"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#F8F7F4] text-sm text-[#18181B] placeholder-[#78716C] pl-9 pr-10 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
              <Lock className="w-4 h-4 text-[#78716C] absolute left-3 top-3" />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[#78716C] hover:text-[#18181B]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 text-sm"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6E3DC] text-center text-xs text-[#57534E]">
          New to BharatKart?{' '}
          <Link to="/register" className="text-[#C2410C] font-semibold hover:underline">
            Create an Account
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;

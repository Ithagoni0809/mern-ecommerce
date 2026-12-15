import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      return setError('Password must be at least 6 characters long');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      await API.post(`/auth/reset-password/${token}`, { password });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired reset link. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-lg p-8 border border-[#E6E3DC] space-y-6">
        
        <div className="space-y-2 border-b border-[#E6E3DC] pb-5">
          <div className="w-10 h-10 rounded-md bg-[#F1EFEA] border border-[#E6E3DC] flex items-center justify-center text-[#18181B]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-medium text-[#18181B]">Set New Password</h1>
          <p className="text-xs text-[#57534E]">
            Enter a new password to update your BharatKart account credentials.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="p-6 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
            <h2 className="text-base font-semibold text-[#18181B]">Password Updated</h2>
            <p className="text-xs text-[#57534E]">
              Your password has been changed. Redirecting you to sign in...
            </p>
            <Link
              to="/login"
              className="btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5 mt-1"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-password" className="block text-xs font-medium text-[#57534E] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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

            <div>
              <label htmlFor="reset-confirm" className="block text-xs font-medium text-[#57534E] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full bg-[#F8F7F4] text-sm text-[#18181B] placeholder-[#78716C] pl-9 pr-10 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
                <Lock className="w-4 h-4 text-[#78716C] absolute left-3 top-3" />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-[#78716C] hover:text-[#18181B]"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 text-sm"
            >
              <span>{loading ? 'Updating Password...' : 'Save New Password'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default ResetPassword;

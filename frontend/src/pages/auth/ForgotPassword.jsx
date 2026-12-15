import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, KeyRound, ExternalLink } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    setResetUrl('');

    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      setSuccessMsg(data.message || 'Password reset link sent to your email.');
      if (data.data?.resetUrl) {
        setResetUrl(data.data.resetUrl);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-lg p-8 border border-[#E6E3DC] space-y-6">
        
        <div className="space-y-2 border-b border-[#E6E3DC] pb-5">
          <div className="w-10 h-10 rounded-md bg-[#F1EFEA] border border-[#E6E3DC] flex items-center justify-center text-[#18181B]">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-medium text-[#18181B]">Reset Password</h1>
          <p className="text-xs text-[#57534E]">
            Enter your registered email address and we will send a password reset link.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
            {resetUrl && (
              <div className="pt-2 border-t border-[#BBF7D0]">
                <div className="text-[11px] text-[#57534E] mb-1">Reset Link (Sandbox):</div>
                <a
                  href={resetUrl}
                  className="text-[#C2410C] hover:underline break-all font-mono-code text-[11px] flex items-center gap-1"
                >
                  <span>{resetUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-medium text-[#57534E] mb-1.5">
              Registered Email Address
            </label>
            <div className="relative">
              <input
                id="forgot-email"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 text-sm"
          >
            <span>{loading ? 'Sending Link...' : 'Send Reset Link'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6E3DC] text-center">
          <Link
            to="/login"
            className="text-xs text-[#57534E] hover:text-[#18181B] inline-flex items-center gap-1.5 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;

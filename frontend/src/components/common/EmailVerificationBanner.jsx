import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import { AlertTriangle, Mail, CheckCircle2, Loader2 } from 'lucide-react';

const EmailVerificationBanner = () => {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [sentToast, setSentToast] = useState('');
  const [errorToast, setErrorToast] = useState('');

  // Only display if user is logged in and email is NOT verified
  if (!user || user.isEmailVerified) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    setSentToast('');
    setErrorToast('');

    try {
      await API.post('/auth/resend-verification', { email: user.email });
      setSentToast('Verification link sent to your email inbox. Please check your email.');
      setTimeout(() => setSentToast(''), 8000);
    } catch (err) {
      setErrorToast(err.response?.data?.message || 'Failed to send verification link');
      setTimeout(() => setErrorToast(''), 5000);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFFBEB] border-b border-[#FDE68A] text-[#92400E] px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
          <span>
            <strong className="font-semibold text-[#18181B]">Email Unverified:</strong>{' '}
            <span className="font-mono-code text-[#78350F]">{user.email}</span> is not verified yet. Request a verification link to secure your account.
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {sentToast && (
            <span className="text-[#15803D] font-medium flex items-center gap-1 text-xs bg-[#F0FDF4] px-2.5 py-1 rounded border border-[#BBF7D0]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {sentToast}
            </span>
          )}

          {errorToast && (
            <span className="text-[#B91C1C] text-xs bg-[#FEF2F2] px-2.5 py-1 rounded border border-[#FECACA]">
              {errorToast}
            </span>
          )}

          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="bg-[#18181B] hover:bg-[#27272A] text-white font-semibold px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {sending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5" />
                <span>Send Verification Email</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationBanner;

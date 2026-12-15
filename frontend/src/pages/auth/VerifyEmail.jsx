import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, XCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';

const VerifyEmail = () => {
  const { token } = useParams();
  const { updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const doVerify = async () => {
      try {
        const { data } = await API.get(`/auth/verify-email/${token}`);
        setSuccess(true);
        if (data.data?.user) {
          updateUser(data.data.user);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Verification link is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      doVerify();
    }
  }, [token]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-lg p-8 border border-[#E6E3DC] text-center space-y-5">
        
        {loading && (
          <div className="space-y-3 py-6">
            <div className="w-12 h-12 bg-[#F1EFEA] border border-[#E6E3DC] rounded-lg flex items-center justify-center mx-auto text-[#C2410C]">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
            <h1 className="font-display text-xl font-medium text-[#18181B]">Verifying Email Address...</h1>
            <p className="text-xs text-[#57534E]">Please wait while we confirm your verification token.</p>
          </div>
        )}

        {!loading && success && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 bg-[#F0FDF4] rounded-lg flex items-center justify-center mx-auto text-[#15803D] border border-[#BBF7D0]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-medium text-[#18181B]">Email Verified</h1>
              <p className="text-xs text-[#57534E]">
                Your BharatKart account email is now verified.
              </p>
            </div>

            <div className="p-3 bg-[#F0FDF4] rounded text-xs text-[#15803D] font-medium border border-[#BBF7D0] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Account Security Active</span>
            </div>

            <div className="pt-2">
              <Link
                to="/"
                className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 text-xs"
              >
                <span>Continue to BharatKart</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {!loading && !success && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 bg-[#FEF2F2] rounded-lg flex items-center justify-center mx-auto text-[#B91C1C] border border-[#FECACA]">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-xl font-medium text-[#18181B]">Verification Failed</h1>
              <p className="text-xs text-[#B91C1C]">{error}</p>
            </div>
            <p className="text-xs text-[#57534E]">
              The verification link may have expired or already been used. Request a new link from your account settings.
            </p>

            <div className="flex gap-3 pt-2">
              <Link
                to="/profile"
                className="flex-1 btn-primary py-2.5 text-xs text-center"
              >
                Go to Profile
              </Link>
              <Link
                to="/"
                className="flex-1 btn-secondary py-2.5 text-xs text-center"
              >
                Home
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default VerifyEmail;

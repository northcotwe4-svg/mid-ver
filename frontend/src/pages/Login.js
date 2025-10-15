import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(mobile, 'send-otp');
      setGeneratedOtp(response.otp);
      setOtpSent(true);
      setStep(2);
      alert(`OTP sent! For testing: ${response.otp}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send OTP. Please check mobile number.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(mobile, otp);
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'cad_operator') {
        navigate('/operator');
      } else {
        navigate('/surveyor');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      {/* Animated background circles - scaled for mobile */}
      <div className="absolute top-0 left-0 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 w-full max-w-[90%] sm:max-w-md mx-auto">
        {/* Logo and branding - Responsive sizing */}
        <div className="text-center mb-6 sm:mb-8 animate-fade-in">
          <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 inline-block mb-3 sm:mb-4 shadow-2xl border-2 border-yellow-500/30">
            <img 
              src="/images/logo.jpg" 
              alt="North-Cot Logo" 
              className="w-20 h-auto sm:w-24 md:w-32 mx-auto"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-1 sm:mb-2">
            Northcot
          </h1>
          <p className="text-gray-300 text-sm sm:text-base md:text-lg font-medium">Land Survey & Revenue Documentation</p>
          <p className="text-yellow-400/80 text-xs sm:text-sm mt-1">On-Demand CAD Services</p>
        </div>

        {/* Login Card - Mobile-first responsive */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-8 animate-slide-up border border-white/20">
          <div className="text-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-white">Welcome Back</h2>
            <p className="text-gray-400 text-sm sm:text-base mt-1">Login to your account</p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4 sm:space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  📱 Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter 10 digit mobile"
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 text-base sm:text-lg"
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                />
                <p className="text-xs text-gray-400 mt-2">Enter your registered mobile number</p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm">
                  {error}
                </div>
              )}

              {/* OTP Display for Testing */}
              {generatedOtp && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-300 px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm">
                  🔑 OTP for testing: <span className="font-bold text-base sm:text-lg">{generatedOtp}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || mobile.length !== 10}
                className="w-full h-12 sm:h-14 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 rounded-xl hover:from-yellow-500 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-base sm:text-lg shadow-lg hover:shadow-yellow-500/50 transform active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-900 border-t-transparent"></div>
                    Sending...
                  </span>
                ) : (
                  'Send OTP'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4 sm:space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-300">
                    🔐 Enter OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setOtpSent(false);
                      setOtp('');
                      setGeneratedOtp('');
                    }}
                    className="text-yellow-400 text-xs sm:text-sm hover:text-yellow-300 transition-colors"
                  >
                    Change Number
                  </button>
                </div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6 digit OTP"
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 text-base sm:text-lg text-center tracking-wider"
                  pattern="[0-9]{6}"
                  maxLength="6"
                  required
                />
                <p className="text-xs text-gray-400 mt-2 text-center">OTP sent to +91 {mobile}</p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm">
                  {error}
                </div>
              )}

              {/* OTP Display for Testing */}
              {generatedOtp && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-300 px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm">
                  🔑 Your OTP: <span className="font-bold text-base sm:text-lg">{generatedOtp}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full h-12 sm:h-14 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 rounded-xl hover:from-yellow-500 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-base sm:text-lg shadow-lg hover:shadow-yellow-500/50 transform active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-900 border-t-transparent"></div>
                    Verifying...
                  </span>
                ) : (
                  'Verify & Login'
                )}
              </button>

              <button
                type="button"
                onClick={handleSendOTP}
                disabled={loading}
                className="w-full h-10 sm:h-12 text-yellow-400 hover:text-yellow-300 transition-colors font-medium text-sm sm:text-base"
              >
                Resend OTP
              </button>
            </form>
          )}

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-xs sm:text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-yellow-400 hover:text-yellow-300 font-semibold transition-colors">
                Register Now
              </Link>
            </p>
          </div>
        </div>

        {/* Footer - Mobile optimized */}
        <div className="mt-6 sm:mt-8 text-center">
          <div className="flex items-center justify-center gap-2 sm:gap-4 text-gray-400 text-xs sm:text-sm flex-wrap">
            <span className="flex items-center gap-1">
              <span className="text-green-400">✓</span> Secure
            </span>
            <span className="text-gray-600">•</span>
            <span className="flex items-center gap-1">
              <span className="text-yellow-400">⚡</span> Fast
            </span>
            <span className="text-gray-600">•</span>
            <span className="flex items-center gap-1">
              <span className="text-blue-400">🛡️</span> Reliable
            </span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
        }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(20px, 20px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Login;

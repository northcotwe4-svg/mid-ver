import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_URL = `${BACKEND_URL}/api`;

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    role: 'surveyor',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post(`${API_URL}/auth/register`, formData);
      alert('✅ Registration successful! Please login with your mobile number.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'surveyor', label: 'Surveyor', icon: '📍', desc: 'Submit survey orders' },
    { value: 'cad_operator', label: 'CAD Operator', icon: '📐', desc: 'Create CAD drawings' },
    { value: 'admin', label: 'Admin', icon: '👨‍💼', desc: 'Manage platform' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      {/* Animated background - mobile optimized */}
      <div className="absolute top-0 left-0 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 w-full max-w-[90%] sm:max-w-md mx-auto">
        {/* Logo - responsive */}
        <div className="text-center mb-6 sm:mb-8 animate-fade-in">
          <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-4 sm:p-5 inline-block mb-3 shadow-2xl border-2 border-yellow-500/30">
            <img 
              src="/images/logo.jpg" 
              alt="North-Cot Logo" 
              className="w-20 h-auto sm:w-24 md:w-28 mx-auto"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-1">
            Join Northcot
          </h1>
          <p className="text-gray-300 text-sm sm:text-base">Create your account in seconds</p>
        </div>

        {/* Registration Card - mobile-first */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-8 animate-slide-up border border-white/20">
          <div className="text-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-white">Create Account</h2>
            <p className="text-gray-400 text-sm sm:text-base mt-1">Get started today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                👤 Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 text-base sm:text-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                📱 Mobile Number
              </label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Enter 10 digit mobile"
                className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 text-base sm:text-lg"
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                👥 Select Your Role
              </label>
              <div className="grid grid-cols-1 gap-3">
                {roleOptions.map((role) => (
                  <label
                    key={role.value}
                    className={`relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                      formData.role === role.value
                        ? 'border-yellow-500 bg-yellow-500/10'
                        : 'border-white/10 bg-white/5 hover:border-yellow-500/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="text-2xl mr-3">{role.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-white text-sm sm:text-base">{role.label}</div>
                      <div className="text-xs text-gray-400">{role.desc}</div>
                    </div>
                    {formData.role === role.value && (
                      <span className="text-yellow-400 text-lg">✓</span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 sm:h-14 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 rounded-xl hover:from-yellow-500 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-base sm:text-lg shadow-lg hover:shadow-yellow-500/50 transform active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-900 border-t-transparent"></div>
                  Creating...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-xs sm:text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-yellow-400 hover:text-yellow-300 font-semibold transition-colors">
                Login Now
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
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

export default Register;

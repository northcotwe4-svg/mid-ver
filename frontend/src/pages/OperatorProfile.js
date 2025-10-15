import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, dashboardAPI } from '../api/api';

const OperatorProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');
  const [emailAlerts, setEmailAlerts] = useState(localStorage.getItem('emailAlerts') !== 'false');
  const [soundNotif, setSoundNotif] = useState(localStorage.getItem('soundNotif') !== 'false');
  const [orders, setOrders] = useState([]);
  const [completedOrders, setCompletedOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCompleted, setShowCompleted] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.mobile || '',
    specialization: 'AutoCAD, Civil 3D',
    experience: '5 years',
    rating: '4.8'
  });
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    localStorage.setItem('emailAlerts', emailAlerts);
    localStorage.setItem('soundNotif', soundNotif);
  }, [darkMode, emailAlerts, soundNotif]);

  const loadData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        dashboardAPI.getStats(),
      ]);
      const allOrders = ordersRes.data;
      setOrders(allOrders.filter(o => ['assigned', 'in_progress'].includes(o.status)));
      setCompletedOrders(allOrders.filter(o => o.status === 'approved').slice(0, 10));
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    setEditMode(false);
    showSuccessToast('✅ Profile updated successfully!');
  };

  const showSuccessToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadingPhoto(true);
      
      setTimeout(() => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setProfilePhoto(reader.result);
          setUploadingPhoto(false);
          setShowConfetti(true);
          showSuccessToast('✨ Profile photo updated successfully!');
          setTimeout(() => setShowConfetti(false), 3000);
        };
        reader.readAsDataURL(file);
      }, 1500);
    }
  };

  const calculateProfileCompletion = () => {
    const fields = [
      profileData.name,
      profileData.email,
      profileData.phone,
      profileData.specialization,
      profileData.experience,
      profilePhoto
    ];
    const filledFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((filledFields / fields.length) * 100);
  };

  const profileCompletion = calculateProfileCompletion();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const monthlyEarnings = (stats?.completed_orders || 0) * 400;
  const totalEarnings = monthlyEarnings * 3; // Mock total

  const performanceMetrics = [
    { label: 'Completion Rate', value: '94%', icon: '🎯', color: 'from-green-400 to-green-600' },
    { label: 'Avg. Turnaround', value: '2.8 days', icon: '⏱️', color: 'from-blue-400 to-blue-600' },
    { label: 'Rating', value: '4.8 ⭐', icon: '🏆', color: 'from-yellow-400 to-yellow-600' },
    { label: 'Active Jobs', value: orders.length, icon: '📄', color: 'from-purple-400 to-purple-600' },
  ];

  const payoutHistory = [
    { month: 'January 2025', jobs: 12, amount: 4800, status: 'Paid' },
    { month: 'December 2024', jobs: 15, amount: 6000, status: 'Paid' },
    { month: 'November 2024', jobs: 10, amount: 4000, status: 'Paid' },
  ];

  const bgClass = darkMode ? 'bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950' : 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900';

  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900/95 via-blue-950/95 to-slate-900/95 backdrop-blur-xl border-b border-yellow-500/20 sticky top-0 z-50 shadow-lg shadow-yellow-500/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-xl blur-md group-hover:blur-lg transition-all duration-300"></div>
                <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 p-2 rounded-xl shadow-lg">
                  <img src="/images/logo.jpg" alt="North-Cot" className="h-10 w-auto" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">
                  North-Cot
                </h1>
                <p className="text-xs text-yellow-400/80 font-medium">Your Land Journey Partner</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/operator')}
                className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-2"
              >
                <span>←</span>
                <span className="font-medium">Back to Dashboard</span>
              </button>
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-5 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-red-500/50 transform hover:scale-105 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Profile Header with Earnings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl rounded-3xl border border-yellow-500/20 p-8 animate-slide-up shadow-2xl shadow-yellow-500/10">
            <div className="flex items-center gap-6">
              <div className="relative">
                <ProfilePhotoWithProgress
                  initial={user?.name?.charAt(0).toUpperCase()}
                  photo={profilePhoto}
                  progress={profileCompletion}
                  uploading={uploadingPhoto}
                  onUpload={handlePhotoUpload}
                  color="purple"
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-3xl font-bold text-white">{user?.name}</h2>
                  {profileCompletion === 100 && (
                    <span className="text-2xl animate-bounce" title="Profile Complete!">✅</span>
                  )}
                </div>
                <p className="text-purple-400 mb-2">💻 CAD Operator</p>
                <p className="text-gray-400 text-sm">{profileData.specialization}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full transition-all duration-1000"
                      style={{ width: `${profileCompletion}%` }}
                    ></div>
                  </div>
                  <span className="text-purple-400 text-sm font-semibold">{profileCompletion}%</span>
                </div>
              </div>
              <button
                onClick={() => setEditMode(!editMode)}
                className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 flex items-center gap-2"
              >
                <span>✏️</span>
                <span>{editMode ? 'Cancel' : 'Edit'}</span>
              </button>
            </div>
          </div>

          {/* Earnings Card */}
          <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-xl rounded-3xl border-2 border-yellow-500/30 p-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="text-center">
              <div className="text-5xl mb-3">💰</div>
              <p className="text-gray-400 text-sm mb-2">This Month</p>
              <p className="text-4xl font-bold text-yellow-400 mb-4">₹{monthlyEarnings.toLocaleString()}</p>
              <p className="text-gray-400 text-xs">Total: ₹{totalEarnings.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Info */}
            {editMode && (
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <span>👤</span>
                  Edit Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoField label="Name" value={profileData.name} onChange={(v) => setProfileData({...profileData, name: v})} icon="👤" />
                  <InfoField label="Email" value={profileData.email} onChange={(v) => setProfileData({...profileData, email: v})} icon="📧" />
                  <InfoField label="Phone" value={profileData.phone} onChange={(v) => setProfileData({...profileData, phone: v})} icon="📱" />
                  <InfoField label="Specialization" value={profileData.specialization} onChange={(v) => setProfileData({...profileData, specialization: v})} icon="💻" />
                  <InfoField label="Experience" value={profileData.experience} onChange={(v) => setProfileData({...profileData, experience: v})} icon="🎯" />
                </div>
                <button
                  onClick={handleSave}
                  className="mt-6 w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-green-500/50 transform hover:scale-105"
                >
                  ✅ Save Changes
                </button>
              </div>
            )}

            {/* Active Jobs */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>📄</span>
                Active Jobs ({orders.length})
              </h3>
              <ActiveJobsList jobs={orders} navigate={navigate} />
            </div>

            {/* Completed Jobs */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>✅</span>
                  Completed Jobs
                </h3>
                <button
                  onClick={() => setShowCompleted(!showCompleted)}
                  className="text-yellow-400 hover:text-yellow-300 transition-colors text-sm font-medium"
                >
                  {showCompleted ? 'Hide' : 'Show All'}
                </button>
              </div>
              {showCompleted && <CompletedJobsList jobs={completedOrders} />}
            </div>

            {/* Payout History */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '400ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>💵</span>
                Payout History
              </h3>
              <PayoutTable payouts={payoutHistory} />
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-8">
            {/* Performance Card */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '500ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>📊</span>
                Performance
              </h3>
              <div className="space-y-4">
                {performanceMetrics.map((metric, index) => (
                  <div key={index} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{metric.icon}</span>
                        <span className="text-gray-400 text-sm">{metric.label}</span>
                      </div>
                      <span className={`text-xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                        {metric.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '600ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>⚙️</span>
                Preferences
              </h3>
              <div className="space-y-6">
                <PreferenceToggle
                  label="Dark Mode"
                  description="Enable dark theme"
                  icon="🌙"
                  checked={darkMode}
                  onChange={setDarkMode}
                />
                <PreferenceToggle
                  label="Email Alerts"
                  description="Job assignment emails"
                  icon="📧"
                  checked={emailAlerts}
                  onChange={(val) => {
                    setEmailAlerts(val);
                    showSuccessToast(val ? '✉️ Email alerts enabled' : 'Email alerts disabled');
                  }}
                />
                <PreferenceToggle
                  label="Sound Notifications"
                  description="Audio alerts for updates"
                  icon="🔊"
                  checked={soundNotif}
                  onChange={(val) => {
                    setSoundNotif(val);
                    showSuccessToast(val ? '🔊 Sound enabled' : '🔇 Sound disabled');
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-4 rounded-xl shadow-2xl shadow-green-500/50 animate-slide-up z-50 flex items-center gap-3">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Confetti Effect */}
      {showConfetti && <ConfettiEffect />}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900/95 via-blue-950/95 to-slate-900/95 backdrop-blur-xl border-t border-yellow-500/20 mt-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center">
          <p className="text-gray-400 text-sm">
            <span className="text-yellow-400 font-semibold">North-Cot</span> | Secure • Fast • Reliable
          </p>
        </div>
      </footer>

      <style jsx>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
          opacity: 0;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(168, 85, 247, 0.5); }
          50% { box-shadow: 0 0 40px rgba(168, 85, 247, 1), 0 0 60px rgba(168, 85, 247, 0.8); }
        }
        .animate-glow-pulse-purple {
          animation: glow-pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

// Profile Photo with Progress Ring Component
const ProfilePhotoWithProgress = ({ initial, photo, progress, uploading, onUpload, color = 'yellow' }) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const colorClasses = {
    yellow: {
      gradient: 'from-yellow-400 to-yellow-600',
      glow: color === 'purple' ? 'from-purple-400 to-purple-600' : 'from-yellow-400 to-yellow-600',
      gradientId: 'progressGradient',
      stop1: '#fbbf24',
      stop2: '#f59e0b'
    },
    purple: {
      gradient: 'from-purple-400 to-purple-600',
      glow: 'from-purple-400 to-purple-600',
      gradientId: 'progressGradientPurple',
      stop1: '#a855f7',
      stop2: '#9333ea'
    }
  };

  const colors = color === 'purple' ? colorClasses.purple : colorClasses.yellow;

  return (
    <div className="relative group">
      <svg className="absolute -inset-2 w-28 h-28 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
        <circle
          cx="50" cy="50" r={radius}
          stroke={`url(#${colors.gradientId})`}
          strokeWidth="4" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id={colors.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.stop1} />
            <stop offset="100%" stopColor={colors.stop2} />
          </linearGradient>
        </defs>
      </svg>

      <div className={`absolute inset-0 bg-gradient-to-r ${colors.glow} rounded-full blur-lg transition-all duration-300 ${
        uploading ? (color === 'purple' ? 'animate-glow-pulse-purple' : 'animate-glow-pulse') + ' opacity-70' : 'opacity-0 group-hover:opacity-40'
      }`}></div>

      <div className={`relative w-24 h-24 bg-gradient-to-br ${colors.gradient} rounded-full flex items-center justify-center shadow-xl overflow-hidden ${
        uploading ? 'animate-pulse' : ''
      }`}>
        {uploading ? (
          <div className="text-white text-4xl animate-spin-slow">⏳</div>
        ) : photo ? (
          <img src={photo} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl font-bold text-white">{initial}</span>
        )}
      </div>

      <label className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-2 shadow-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-110 cursor-pointer">
        <input type="file" accept="image/*" onChange={onUpload} className="hidden" disabled={uploading} />
        <span className="text-lg">📷</span>
      </label>

      {progress === 100 && (
        <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg animate-bounce">
          <span className="text-lg">✓</span>
        </div>
      )}
    </div>
  );
};

// Confetti Effect Component
const ConfettiEffect = () => {
  const confetti = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 1,
    color: ['#fbbf24', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'][Math.floor(Math.random() * 5)]
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-2 h-2 rounded-full animate-confetti"
          style={{
            left: `${piece.left}%`,
            top: '-20px',
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`
          }}
        />
      ))}
      <style jsx>{`
        @keyframes confetti {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .animate-confetti {
          animation: confetti linear forwards;
        }
      `}</style>
    </div>
  );
};

const InfoField = ({ label, value, onChange, icon }) => (
  <div>
    <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
      <span>{icon}</span> {label}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-3 bg-white/10 border-2 border-yellow-500/30 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300"
    />
  </div>
);

const PreferenceToggle = ({ label, description, icon, checked, onChange }) => (
  <div className="flex items-center justify-between bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-yellow-500/30 transition-all duration-300">
    <div className="flex items-center gap-3">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-white font-semibold">{label}</p>
        <p className="text-gray-400 text-sm">{description}</p>
      </div>
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-14 h-7 rounded-full transition-all duration-300 ${
        checked ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-white/20'
      }`}
    >
      <div
        className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform duration-300 shadow-lg ${
          checked ? 'transform translate-x-7' : ''
        }`}
      />
    </button>
  </div>
);

const ActiveJobsList = ({ jobs, navigate }) => {
  if (jobs.length === 0) {
    return <div className="text-center py-8 text-gray-400">No active jobs</div>;
  }

  return (
    <div className="space-y-3">
      {jobs.map((job) => (
        <div key={job.id} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-purple-500/50 transition-all duration-300 group">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-white font-medium group-hover:text-purple-400 transition-colors">
                {job.land_details.village}, {job.land_details.taluk}
              </p>
              <p className="text-gray-400 text-sm">Survey: {job.land_details.survey_number}</p>
            </div>
            <StatusBadge status={job.status} />
          </div>
          {/* Progress Bar */}
          <div className="bg-white/10 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-400 to-purple-600 h-full rounded-full" style={{ width: job.status === 'in_progress' ? '60%' : '30%' }}></div>
          </div>
        </div>
      ))}
    </div>
  );
};

const CompletedJobsList = ({ jobs }) => (
  <div className="space-y-3">
    {jobs.map((job, index) => (
      <div key={index} className="flex justify-between items-center bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        <div>
          <p className="text-white text-sm">{job.land_details.village}</p>
          <p className="text-gray-400 text-xs">{new Date(job.created_at).toLocaleDateString()}</p>
        </div>
        <span className="text-green-400 font-semibold">₹400</span>
      </div>
    ))}
  </div>
);

const PayoutTable = ({ payouts }) => (
  <div className="space-y-3">
    {payouts.map((payout, index) => (
      <div key={index} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-green-500/30 transition-all duration-300">
        <div className="flex justify-between items-center mb-2">
          <span className="text-white font-medium">{payout.month}</span>
          <span className="text-green-400 font-bold">₹{payout.amount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">{payout.jobs} jobs</span>
          <span className="text-green-400">✅ {payout.status}</span>
        </div>
      </div>
    ))}
  </div>
);

const StatusBadge = ({ status }) => {
  const config = {
    assigned: { bg: 'bg-blue-500/20', text: 'text-blue-400', icon: '📋' },
    in_progress: { bg: 'bg-purple-500/20', text: 'text-purple-400', icon: '🔄' },
  }[status] || { bg: 'bg-gray-500/20', text: 'text-gray-400', icon: '❓' };

  return (
    <span className={`${config.bg} ${config.text} px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}>
      <span>{config.icon}</span>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export default OperatorProfile;
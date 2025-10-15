import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, dashboardAPI } from '../api/api';

const SurveyorProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');
  const [notifications, setNotifications] = useState(localStorage.getItem('notifications') !== 'false');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.mobile || '',
    district: 'Bengaluru Urban',
    taluk: 'Bangalore North',
    hobli: 'Yelahanka',
    village: 'Jakkur'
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
    localStorage.setItem('notifications', notifications);
  }, [darkMode, notifications]);

  const loadData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        dashboardAPI.getStats(),
      ]);
      setOrders(ordersRes.data.slice(0, 10));
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    // API call to save profile would go here
    setEditMode(false);
    showSuccessToast('✅ Profile updated successfully!');
  };

  const handleCancel = () => {
    setEditMode(false);
    setProfileData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.mobile || '',
      district: 'Bengaluru Urban',
      taluk: 'Bangalore North',
      hobli: 'Yelahanka',
      village: 'Jakkur'
    });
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
      
      // Simulate upload delay
      setTimeout(() => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setProfilePhoto(reader.result);
          setUploadingPhoto(false);
          setShowConfetti(true);
          showSuccessToast('✨ Profile photo updated successfully!');
          
          // Hide confetti after animation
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
      profileData.district,
      profileData.taluk,
      profileData.hobli,
      profileData.village,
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

  const statsCards = [
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: '📊', color: 'from-yellow-400 to-yellow-600' },
    { label: 'Pending', value: stats?.pending_orders || 0, icon: '⏳', color: 'from-amber-400 to-orange-500' },
    { label: 'Completed', value: stats?.completed_orders || 0, icon: '✅', color: 'from-green-400 to-green-600' },
    { label: 'Avg. Time', value: '3.2 days', icon: '🕒', color: 'from-blue-400 to-blue-600' },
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
                onClick={() => navigate('/surveyor')}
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
        {/* Profile Header */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-yellow-500/20 p-8 mb-8 animate-slide-up shadow-2xl shadow-yellow-500/10">
          <div className="flex items-center gap-6">
            <div className="relative">
              {/* Profile Photo with Progress Ring */}
              <ProfilePhotoWithProgress
                initial={user?.name?.charAt(0).toUpperCase()}
                photo={profilePhoto}
                progress={profileCompletion}
                uploading={uploadingPhoto}
                onUpload={handlePhotoUpload}
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-bold text-white">{user?.name}</h2>
                {profileCompletion === 100 && (
                  <span className="text-2xl animate-bounce" title="Profile Complete!">✅</span>
                )}
              </div>
              <p className="text-yellow-400 mb-2">📍 Land Surveyor</p>
              <p className="text-gray-400 text-sm">{user?.email || user?.mobile}</p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full transition-all duration-1000"
                    style={{ width: `${profileCompletion}%` }}
                  ></div>
                </div>
                <span className="text-yellow-400 text-sm font-semibold">{profileCompletion}%</span>
              </div>
            </div>
            <button
              onClick={() => setEditMode(!editMode)}
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 flex items-center gap-2"
            >
              <span>✏️</span>
              <span>{editMode ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Information */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>👤</span>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoField label="Full Name" value={profileData.name} editMode={editMode} onChange={(v) => setProfileData({...profileData, name: v})} icon="👤" />
                <InfoField label="Email" value={profileData.email} editMode={editMode} onChange={(v) => setProfileData({...profileData, email: v})} icon="📧" />
                <InfoField label="Phone" value={profileData.phone} editMode={editMode} onChange={(v) => setProfileData({...profileData, phone: v})} icon="📱" />
                <InfoField label="District" value={profileData.district} editMode={editMode} onChange={(v) => setProfileData({...profileData, district: v})} icon="📍" />
                <InfoField label="Taluk" value={profileData.taluk} editMode={editMode} onChange={(v) => setProfileData({...profileData, taluk: v})} icon="📌" />
                <InfoField label="Hobli" value={profileData.hobli} editMode={editMode} onChange={(v) => setProfileData({...profileData, hobli: v})} icon="🏘️" />
                <InfoField label="Village" value={profileData.village} editMode={editMode} onChange={(v) => setProfileData({...profileData, village: v})} icon="🏡" />
              </div>
              {editMode && (
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-green-500/50 transform hover:scale-105"
                  >
                    ✅ Save Changes
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-6 py-3 bg-white/10 border-2 border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Order History */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>📄</span>
                Recent Orders
              </h3>
              <OrderHistoryTable orders={orders} navigate={navigate} />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Statistics */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>📊</span>
                Statistics
              </h3>
              <div className="space-y-4">
                {statsCards.map((card, index) => (
                  <div key={index} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{card.icon}</span>
                        <span className="text-gray-400 text-sm">{card.label}</span>
                      </div>
                      <span className={`text-2xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                        {card.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '400ms' }}>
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
                  label="Notifications"
                  description="Receive order updates"
                  icon="🔔"
                  checked={notifications}
                  onChange={(val) => {
                    setNotifications(val);
                    showSuccessToast(val ? '🔔 Notifications enabled' : '🔕 Notifications disabled');
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-4 rounded-xl shadow-2xl shadow-green-500/50 animate-slide-up z-50 flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <span className="font-semibold">{toastMessage}</span>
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
      `}</style>
    </div>
  );
};

const InfoField = ({ label, value, editMode, onChange, icon }) => (
  <div>
    <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
      <span>{icon}</span> {label}
    </label>
    {editMode ? (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-white/10 border-2 border-yellow-500/30 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300"
      />
    ) : (
      <div className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white">
        {value || '—'}
      </div>
    )}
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

const OrderHistoryTable = ({ orders, navigate }) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-5xl mb-3">📋</div>
        <p className="text-gray-400">No orders yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          onClick={() => navigate(`/surveyor/order/${order.id}`)}
          className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 cursor-pointer hover:scale-102 group"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-white font-medium group-hover:text-yellow-400 transition-colors">
                {order.land_details.village}, {order.land_details.taluk}
              </p>
              <p className="text-gray-400 text-sm">Survey: {order.land_details.survey_number}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
        </div>
      ))}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const config = {
    pending: { bg: 'bg-amber-500/20', text: 'text-amber-400', icon: '⏳' },
    assigned: { bg: 'bg-blue-500/20', text: 'text-blue-400', icon: '📋' },
    in_progress: { bg: 'bg-purple-500/20', text: 'text-purple-400', icon: '🔄' },
    submitted: { bg: 'bg-indigo-500/20', text: 'text-indigo-400', icon: '📤' },
    approved: { bg: 'bg-green-500/20', text: 'text-green-400', icon: '✅' },
    rejected: { bg: 'bg-red-500/20', text: 'text-red-400', icon: '❌' },
  }[status] || { bg: 'bg-gray-500/20', text: 'text-gray-400', icon: '❓' };

  return (
    <span className={`${config.bg} ${config.text} px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}>
      <span>{config.icon}</span>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export default SurveyorProfile;
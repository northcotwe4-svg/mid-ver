import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, dashboardAPI } from '../api/api';

const SurveyorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        dashboardAPI.getStats()
      ]);
      setOrders(ordersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Pull-to-refresh simulation
  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.land_details.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.land_details.survey_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
      assigned: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
      in_progress: 'bg-purple-500/20 text-purple-400 border-purple-500/50',
      submitted: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50',
      approved: 'bg-green-500/20 text-green-400 border-green-500/50',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/50',
      completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-400 border-t-transparent mb-4 mx-auto"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 pb-20 lg:pb-8">
      {/* Header - Mobile optimized */}
      <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-white/10">
        <div className="px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg blur-md opacity-75"></div>
                <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 p-1.5 sm:p-2 rounded-lg">
                  <img src="/images/logo.jpg" alt="Northcot" className="h-8 w-auto sm:h-10" />
                </div>
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                  Northcot
                </h1>
                <p className="text-[10px] sm:text-xs text-yellow-400/70">Your Land Journey Partner</p>
              </div>
            </div>

            {/* User Menu - Desktop */}
            <div className="hidden lg:flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-white">{user?.name}</p>
                <p className="text-xs text-gray-400">Surveyor</p>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm font-medium"
              >
                Logout
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={logout}
              className="lg:hidden p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Welcome Section - Mobile optimized */}
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
            Welcome back, {user?.name?.split(' ')[0] || 'Surveyor'}! 👋
          </h2>
          <p className="text-sm sm:text-base text-gray-400">Track and manage your survey orders</p>
        </div>

        {/* Pull to Refresh Indicator */}
        {refreshing && (
          <div className="flex justify-center mb-4">
            <div className="bg-yellow-500/20 px-4 py-2 rounded-full flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-yellow-400 border-t-transparent"></div>
              <span className="text-yellow-400 text-sm">Refreshing...</span>
            </div>
          </div>
        )}

        {/* Stats Cards - Mobile responsive grid */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <StatCard
              icon="📊"
              label="Total"
              value={stats.total_orders}
              color="blue"
            />
            <StatCard
              icon="⏳"
              label="Pending"
              value={stats.pending_orders}
              color="yellow"
            />
            <StatCard
              icon="⚙️"
              label="In Progress"
              value={stats.in_progress_orders}
              color="purple"
            />
            <StatCard
              icon="✅"
              label="Completed"
              value={stats.completed_orders}
              color="green"
            />
          </div>
        )}

        {/* Quick Actions - Mobile optimized */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/surveyor/create-order')}
            className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-yellow-500/50 transform active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span className="text-xl">+</span>
            Create New Order
          </button>
        </div>

        {/* Search and Filter - Mobile responsive */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/10 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by village or survey number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 px-4 bg-white/5 border border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base"
              />
            </div>

            {/* Filter */}
            <div className="w-full sm:w-auto">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full h-12 px-4 bg-white/5 border border-yellow-500/30 text-white rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base"
              >
                <option value="all" className="bg-slate-900">All Status</option>
                <option value="pending" className="bg-slate-900">Pending</option>
                <option value="assigned" className="bg-slate-900">Assigned</option>
                <option value="in_progress" className="bg-slate-900">In Progress</option>
                <option value="submitted" className="bg-slate-900">Submitted</option>
                <option value="approved" className="bg-slate-900">Approved</option>
                <option value="completed" className="bg-slate-900">Completed</option>
              </select>
            </div>

            {/* Refresh Button - Desktop */}
            <button
              onClick={handleRefresh}
              className="hidden sm:flex items-center justify-center h-12 px-4 bg-white/5 border border-yellow-500/30 text-yellow-400 rounded-xl hover:bg-yellow-500/10 transition-all"
            >
              <svg className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Orders List - Mobile optimized cards */}
        <div className="space-y-3 sm:space-y-4">
          <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <span>📋</span> My Orders ({filteredOrders.length})
          </h3>

          {filteredOrders.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 sm:p-12 text-center border border-white/10">
              <div className="text-5xl sm:text-6xl mb-4">📭</div>
              <p className="text-lg sm:text-xl text-gray-400">No orders found</p>
              <button
                onClick={() => navigate('/surveyor/create-order')}
                className="mt-4 px-6 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-all"
              >
                Create your first order
              </button>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} navigate={navigate} getStatusColor={getStatusColor} />
            ))
          )}
        </div>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      <BottomNav navigate={navigate} />
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, label, value, color }) => {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
    yellow: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30'
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 border-2`}>
      <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{icon}</div>
      <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs sm:text-sm text-gray-400">{label}</div>
    </div>
  );
};

// Order Card Component - Mobile optimized
const OrderCard = ({ order, navigate, getStatusColor }) => {
  return (
    <div
      onClick={() => navigate(`/surveyor/order/${order.id}`)}
      className="bg-white/5 backdrop-blur-xl rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 hover:border-yellow-500/50 transition-all cursor-pointer active:scale-98 transform"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-base sm:text-lg font-bold text-white truncate mb-1">
            {order.land_details.village}
          </h4>
          <p className="text-xs sm:text-sm text-gray-400">
            {order.land_details.taluk}, {order.land_details.district}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)} whitespace-nowrap ml-2`}>
          {order.status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 text-xs sm:text-sm">
        <div>
          <span className="text-gray-400">Survey #:</span>
          <span className="text-white font-medium ml-1">{order.land_details.survey_number}</span>
        </div>
        <div>
          <span className="text-gray-400">Created:</span>
          <span className="text-white font-medium ml-1">{new Date(order.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {order.assigned_operator_name && (
        <div className="flex items-center gap-2 text-xs sm:text-sm text-blue-400 bg-blue-500/10 rounded-lg p-2">
          <span>👨‍💼</span>
          <span>Assigned to {order.assigned_operator_name}</span>
        </div>
      )}

      {/* Payment CTA for approved orders */}
      {order.status === 'approved' && order.payment_status === 'pending' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/surveyor/payment/${order.id}`);
          }}
          className="w-full mt-3 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
        >
          <span>💳</span>
          <span>Pay Now - ₹{order.payment_amount}</span>
        </button>
      )}
    </div>
  );
};

// Bottom Navigation Component
const BottomNav = ({ navigate }) => {
  const currentPath = window.location.pathname;

  const navItems = [
    { icon: '🏠', label: 'Home', path: '/surveyor' },
    { icon: '📋', label: 'Orders', path: '/surveyor' },
    { icon: '➕', label: 'Create', path: '/surveyor/create-order' },
    { icon: '📊', label: 'Reports', path: '/surveyor/reports' },
    { icon: '👤', label: 'Profile', path: '/surveyor/profile' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 lg:hidden z-50">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
              currentPath === item.path
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'text-gray-400 hover:text-yellow-400'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SurveyorDashboard;

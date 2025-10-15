import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, dashboardAPI } from '../api/api';

const SurveyorReports = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        dashboardAPI.getStats(),
      ]);
      setOrders(ordersRes.data.slice(0, 10)); // Last 10 orders
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Mock trend data
  const trendData = [5, 8, 6, 12, 10, 15, 18, 14, 20, 16, 22, 25];
  const trendLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const statsCards = [
    { 
      label: 'Total Orders', 
      value: stats?.total_orders || 0, 
      icon: '📊', 
      color: 'from-yellow-400 to-yellow-600', 
      bgGlow: 'bg-yellow-500/10' 
    },
    { 
      label: 'In Progress', 
      value: stats?.in_progress_orders || 0, 
      icon: '🔄', 
      color: 'from-blue-400 to-blue-600', 
      bgGlow: 'bg-blue-500/10' 
    },
    { 
      label: 'Completed', 
      value: stats?.completed_orders || 0, 
      icon: '✅', 
      color: 'from-green-400 to-green-600', 
      bgGlow: 'bg-green-500/10' 
    },
    { 
      label: 'Pending', 
      value: stats?.pending_orders || 0, 
      icon: '⏳', 
      color: 'from-amber-400 to-orange-500', 
      bgGlow: 'bg-amber-500/10' 
    },
  ];

  const bgClass = darkMode ? 'bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950' : 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900';

  if (loading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-yellow-400 border-t-transparent mb-4"></div>
          <p className="text-gray-400">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-500`}>
      {/* Premium Header */}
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
                onClick={() => setDarkMode(!darkMode)}
                className="relative group p-2 rounded-xl bg-white/5 border border-white/10 hover:border-yellow-500/50 transition-all duration-300"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span className="text-xl">{darkMode ? '🌙' : '☀️'}</span>
              </button>

              <button
                onClick={() => navigate('/surveyor')}
                className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-2"
              >
                <span>←</span>
                <span className="font-medium">Back to Dashboard</span>
              </button>

              <div className="text-right">
                <p className="text-sm text-gray-400">Welcome back,</p>
                <p className="text-lg font-semibold text-yellow-400">{user?.name}</p>
              </div>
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
        {/* Page Title */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
            My Reports
          </h2>
          <p className="text-gray-400">Track your order history and performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {statsCards.map((card, index) => (
            <AnimatedStatCard key={index} card={card} index={index} />
          ))}
        </div>

        {/* Trend Chart */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8 animate-slide-up" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">📈</span>
            <h3 className="text-2xl font-bold text-white">Orders Trend</h3>
          </div>
          <SimpleTrendChart data={trendData} labels={trendLabels} />
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">📄</span>
            <h3 className="text-2xl font-bold text-white">Recent Orders</h3>
          </div>
          <RecentOrdersTable orders={orders} navigate={navigate} />
        </div>

        {/* Export Section */}
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 backdrop-blur-xl rounded-3xl border-2 border-yellow-500/30 p-8 mt-8 animate-slide-up" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Download My Reports</h3>
              <p className="text-gray-400">Export your order history for records</p>
            </div>
            <button className="relative bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 animate-glow-pulse"></div>
              <span className="relative z-10 flex items-center gap-2">
                📄 Export PDF
              </span>
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        @keyframes slide-up {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
          opacity: 0;
        }
        @keyframes count-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glow-pulse {
          0%, 100% {
            opacity: 0;
          }
          50% {
            opacity: 0.2;
          }
        }
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        @keyframes pulse-ring {
          0%, 100% {
            r: 2;
            opacity: 0.5;
          }
          50% {
            r: 2.5;
            opacity: 0.2;
          }
        }
        @keyframes data-point-pulse {
          0%, 100% {
            filter: drop-shadow(0 0 2px rgba(251, 191, 36, 0.8));
          }
          50% {
            filter: drop-shadow(0 0 4px rgba(251, 191, 36, 1)) drop-shadow(0 0 6px rgba(251, 191, 36, 0.6));
          }
        }
      `}</style>
    </div>
  );
};

// Animated Stat Card
const AnimatedStatCard = ({ card, index }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (card.value === 0) return;
    const duration = 2000;
    const steps = 60;
    const increment = card.value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= card.value) {
        setCount(card.value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [card.value]);

  return (
    <div
      className={`relative group ${card.bgGlow} backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105 cursor-pointer animate-slide-up`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"></div>
      <div className="relative">
        <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{card.icon}</div>
        <p className="text-gray-400 text-sm mb-1">{card.label}</p>
        <p className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
          {count}
        </p>
      </div>
    </div>
  );
};

// Simple Trend Chart
const SimpleTrendChart = ({ data, labels }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const maxValue = Math.max(...data);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - (value / maxValue) * 70;
    return `${x},${y}`;
  }).join(' ');

  const pathLength = data.length * 20;

  return (
    <div className="relative h-64">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Grid */}
        {[20, 40, 60, 80].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="100"
            y2={y}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.2"
          />
        ))}

        <defs>
          <linearGradient id="trendGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </linearGradient>
          <filter id="glow-surveyor">
            <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Area with animation */}
        <polygon
          points={`0,100 ${points} 100,100`}
          fill="url(#trendGradient)"
          opacity={isVisible ? "0.3" : "0"}
          className="transition-opacity duration-1000"
        />

        {/* Animated Line */}
        <polyline
          points={points}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="0.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={isVisible ? 0 : pathLength}
          style={{ 
            transitionProperty: 'stroke-dashoffset',
            transitionDuration: '2s',
            transitionTimingFunction: 'ease-out'
          }}
        />

        {/* Points with glow */}
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = 100 - (value / maxValue) * 70;
          return (
            <g key={index} className="group">
              {/* Outer glow ring */}
              <circle
                cx={x}
                cy={y}
                r="2"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="0.3"
                opacity={isVisible ? "0.5" : "0"}
                className="transition-all duration-500"
                style={{ 
                  animation: 'pulse-ring 2s ease-in-out infinite',
                  animationDelay: `${index * 100}ms`,
                  transitionDelay: `${index * 100}ms`
                }}
              />
              
              {/* Main point */}
              <circle
                cx={x}
                cy={y}
                r="1.5"
                fill="#fbbf24"
                filter="url(#glow-surveyor)"
                className="cursor-pointer transition-all duration-300"
                opacity={isVisible ? "1" : "0"}
                style={{ 
                  animation: 'data-point-pulse 2s ease-in-out infinite',
                  animationDelay: `${index * 100}ms`,
                  transitionDelay: `${index * 100}ms`
                }}
              >
                <title>{`${labels[index]}: ${value} orders`}</title>
              </circle>
              
              {/* Hover glow */}
              <circle
                cx={x}
                cy={y}
                r="2"
                fill="#fbbf24"
                opacity="0"
                className="group-hover:opacity-80 transition-opacity duration-200"
                filter="url(#glow-surveyor)"
              />
            </g>
          );
        })}
      </svg>

      {/* Labels */}
      <div className="flex justify-between mt-2">
        {labels.map((label, index) => (
          <span 
            key={index} 
            className="text-xs text-gray-400 animate-fade-in"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

// Recent Orders Table
const RecentOrdersTable = ({ orders, navigate }) => {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-amber-400 bg-amber-500/20 border-amber-500',
      assigned: 'text-blue-400 bg-blue-500/20 border-blue-500',
      in_progress: 'text-purple-400 bg-purple-500/20 border-purple-500',
      submitted: 'text-indigo-400 bg-indigo-500/20 border-indigo-500',
      approved: 'text-green-400 bg-green-500/20 border-green-500',
      rejected: 'text-red-400 bg-red-500/20 border-red-500',
    };
    return colors[status] || 'text-gray-400 bg-gray-500/20 border-gray-500';
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📋</div>
        <p className="text-gray-400">No orders yet. Create your first order!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-4 px-4 text-yellow-400 font-semibold">Order ID</th>
            <th className="text-left py-4 px-4 text-yellow-400 font-semibold">Location</th>
            <th className="text-left py-4 px-4 text-yellow-400 font-semibold">Survey No.</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Status</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Created</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, index) => (
            <tr 
              key={order.id} 
              className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
            >
              <td className="py-4 px-4">
                <span className="text-gray-300 font-mono text-sm">NC-{order.id.substring(0, 8).toUpperCase()}</span>
              </td>
              <td className="py-4 px-4">
                <span className="text-white">{order.land_details.village}</span>
                <span className="text-gray-500 text-sm ml-1">({order.land_details.taluk})</span>
              </td>
              <td className="py-4 px-4">
                <span className="text-blue-400 font-medium">{order.land_details.survey_number}</span>
              </td>
              <td className="py-4 px-4">
                <div className="flex justify-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4 text-center">
                <span className="text-gray-400 text-sm">{new Date(order.created_at).toLocaleDateString()}</span>
              </td>
              <td className="py-4 px-4 text-center">
                <button
                  onClick={() => navigate(`/surveyor/order/${order.id}`)}
                  className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium text-sm"
                >
                  View →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SurveyorReports;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../api/api';

const AnalyticsDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('6months');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Mock data for charts
  const ordersByStatus = [
    { status: 'Pending', count: stats?.pending_assignments || 0, color: 'from-amber-400 to-orange-500' },
    { status: 'Assigned', count: 3, color: 'from-blue-400 to-blue-600' },
    { status: 'In Progress', count: stats?.in_progress_orders || 0, color: 'from-purple-400 to-purple-600' },
    { status: 'Completed', count: stats?.completed_orders || 0, color: 'from-green-400 to-green-600' },
  ];

  const revenueData = timeRange === '6months' 
    ? [12000, 18000, 15000, 22000, 28000, 35000]
    : [8000, 12000, 18000, 15000, 22000, 28000, 35000, 32000, 38000, 42000, 45000, 50000];

  const monthLabels = timeRange === '6months'
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const operatorPerformance = [
    { name: 'Rajesh Kumar', completed: 45, avgTime: '2.3 days', earnings: 18000, rating: 4.8 },
    { name: 'Priya Sharma', completed: 38, avgTime: '2.5 days', earnings: 15200, rating: 4.7 },
    { name: 'Amit Patel', completed: 32, avgTime: '3.1 days', earnings: 12800, rating: 4.5 },
    { name: 'Sanjay Reddy', completed: 28, avgTime: '2.8 days', earnings: 11200, rating: 4.6 },
  ];

  const kpiCards = [
    { 
      label: 'Total Orders', 
      value: stats?.total_orders || 0, 
      icon: '📊', 
      color: 'from-yellow-400 to-yellow-600', 
      bgGlow: 'bg-yellow-500/10',
      change: '+12%',
      changePositive: true
    },
    { 
      label: 'Completed Orders', 
      value: stats?.completed_orders || 0, 
      icon: '✅', 
      color: 'from-green-400 to-green-600', 
      bgGlow: 'bg-green-500/10',
      change: '+8%',
      changePositive: true
    },
    { 
      label: 'Pending Orders', 
      value: stats?.pending_assignments || 0, 
      icon: '⏳', 
      color: 'from-amber-400 to-orange-500', 
      bgGlow: 'bg-amber-500/10',
      change: '-3%',
      changePositive: false
    },
    { 
      label: 'Active Operators', 
      value: 4, 
      icon: '👷', 
      color: 'from-blue-400 to-blue-600', 
      bgGlow: 'bg-blue-500/10',
      change: '+1',
      changePositive: true
    },
    { 
      label: 'Total Revenue', 
      value: `₹${stats?.total_revenue || 0}`, 
      icon: '💰', 
      color: 'from-purple-400 to-purple-600', 
      bgGlow: 'bg-purple-500/10',
      change: '+15%',
      changePositive: true
    },
  ];

  const bgClass = darkMode ? 'bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950' : 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900';

  if (loading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-yellow-400 border-t-transparent mb-4"></div>
          <p className="text-gray-400">Loading analytics...</p>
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
                onClick={() => navigate('/admin')}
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
            Analytics & Reports
          </h2>
          <p className="text-gray-400">Track performance, revenue, and operational efficiency</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          {kpiCards.map((card, index) => (
            <AnimatedKPICard key={index} card={card} index={index} />
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Order Statistics Chart */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '500ms' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📊</span>
                <h3 className="text-2xl font-bold text-white">Order Statistics</h3>
              </div>
            </div>
            <BarChart data={ordersByStatus} />
          </div>

          {/* Revenue Overview Chart */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '600ms' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">💰</span>
                <h3 className="text-2xl font-bold text-white">Revenue Overview</h3>
              </div>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white text-sm focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300"
              >
                <option value="6months" className="bg-slate-900">Last 6 Months</option>
                <option value="12months" className="bg-slate-900">Last 12 Months</option>
              </select>
            </div>
            <LineChart data={revenueData} labels={monthLabels} />
          </div>
        </div>

        {/* Operator Performance Table */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8 animate-slide-up" style={{ animationDelay: '700ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🏆</span>
            <h3 className="text-2xl font-bold text-white">CAD Operator Performance</h3>
          </div>
          <OperatorTable operators={operatorPerformance} />
        </div>

        {/* Export Section */}
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 backdrop-blur-xl rounded-3xl border-2 border-yellow-500/30 p-8 animate-slide-up" style={{ animationDelay: '800ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Export Reports</h3>
              <p className="text-gray-400">Download analytics data for offline review</p>
            </div>
            <div className="flex gap-4">
              <button className="relative bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 animate-glow-pulse"></div>
                <span className="relative z-10 flex items-center gap-2">
                  📄 Export PDF
                </span>
              </button>
              <button className="bg-white/10 border-2 border-white/20 text-white px-6 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold">
                📊 Export CSV
              </button>
            </div>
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
        .animate-count {
          animation: count-up 0.5s ease-out;
        }
        @keyframes glow-pulse {
          0%, 100% {
            opacity: 0;
            box-shadow: 0 0 20px rgba(251, 191, 36, 0.3);
          }
          50% {
            opacity: 0.2;
            box-shadow: 0 0 40px rgba(251, 191, 36, 0.6);
          }
        }
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
        @keyframes bar-grow {
          from {
            width: 0;
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-bar-grow {
          animation: bar-grow 1s ease-out;
        }
        @keyframes pulse-ring {
          0%, 100% {
            r: 2;
            opacity: 0.6;
          }
          50% {
            r: 2.5;
            opacity: 0.3;
          }
        }
        @keyframes data-point-glow {
          0%, 100% {
            filter: drop-shadow(0 0 2px rgba(251, 191, 36, 0.8));
          }
          50% {
            filter: drop-shadow(0 0 4px rgba(251, 191, 36, 1)) drop-shadow(0 0 8px rgba(251, 191, 36, 0.6));
          }
        }
        @keyframes pulse-glow {
          0%, 100% {
            opacity: 0.5;
            box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
          }
          50% {
            opacity: 1;
            box-shadow: 0 0 10px rgba(255, 255, 255, 0.8), 0 0 15px rgba(251, 191, 36, 0.6);
          }
        }
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .transition-all.duration-2000 {
          transition-duration: 2s;
        }
      `}</style>
    </div>
  );
};

// Animated KPI Card Component
const AnimatedKPICard = ({ card, index }) => {
  const [count, setCount] = useState(0);
  const targetValue = typeof card.value === 'string' ? parseInt(card.value.replace(/[^0-9]/g, '')) : card.value;

  useEffect(() => {
    if (targetValue === 0) return;
    const duration = 2000;
    const steps = 60;
    const increment = targetValue / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= targetValue) {
        setCount(targetValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [targetValue]);

  const displayValue = typeof card.value === 'string' && card.value.includes('₹') 
    ? `₹${count}` 
    : count;

  return (
    <div
      className={`relative group ${card.bgGlow} backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105 cursor-pointer animate-slide-up`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"></div>
      <div className="relative">
        <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{card.icon}</div>
        <p className="text-gray-400 text-sm mb-1">{card.label}</p>
        <p className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent animate-count`}>
          {displayValue}
        </p>
        <div className="mt-2 flex items-center gap-1">
          <span className={`text-xs font-semibold ${card.changePositive ? 'text-green-400' : 'text-red-400'}`}>
            {card.changePositive ? '↑' : '↓'} {card.change}
          </span>
          <span className="text-xs text-gray-500">vs last month</span>
        </div>
      </div>
    </div>
  );
};

// Bar Chart Component
const BarChart = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.count));

  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <div key={index} className="group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 text-sm font-medium">{item.status}</span>
            <span className="text-white font-bold">{item.count}</span>
          </div>
          <div className="relative h-8 bg-white/10 rounded-xl overflow-hidden">
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
            
            {/* Animated bar */}
            <div
              className={`absolute inset-y-0 left-0 bg-gradient-to-r ${item.color} rounded-xl transition-all duration-1000 ease-out group-hover:opacity-90 animate-bar-grow`}
              style={{ 
                width: `${(item.count / maxValue) * 100}%`,
                animationDelay: `${index * 150}ms`,
                animationFillMode: 'both'
              }}
            >
              {/* Inner glow */}
              <div className="absolute inset-0 bg-white/20 group-hover:bg-white/30 transition-colors duration-300"></div>
              
              {/* Pulsing edge glow */}
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 animate-pulse-glow"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Line Chart Component
const LineChart = ({ data, labels }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const maxValue = Math.max(...data);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - (value / maxValue) * 80;
    return `${x},${y}`;
  }).join(' ');

  const pathLength = data.length * 20; // Approximate path length for animation

  return (
    <div className="relative h-64">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Grid Lines */}
        {[0, 25, 50, 75, 100].map((y) => (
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

        {/* Area Fill with animation */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          
          {/* Glow filter for data points */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <polygon
          points={`0,100 ${points} 100,100`}
          fill="url(#gradient)"
          opacity={isVisible ? "0.3" : "0"}
          className="transition-opacity duration-1000"
        />

        {/* Animated Line with draw effect */}
        <polyline
          points={points}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="0.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={isVisible ? 0 : pathLength}
          className="transition-all duration-2000 ease-out drop-shadow-lg"
          style={{ 
            transitionProperty: 'stroke-dashoffset',
            transitionDuration: '2s'
          }}
        />

        {/* Data Points with glow */}
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = 100 - (value / maxValue) * 80;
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
                opacity={isVisible ? "0.6" : "0"}
                className="transition-all duration-500 group-hover:r-3"
                style={{ 
                  animation: 'pulse-ring 2s ease-in-out infinite',
                  animationDelay: `${index * 100}ms`,
                  transitionDelay: `${index * 100}ms`
                }}
              />
              
              {/* Main data point */}
              <circle
                cx={x}
                cy={y}
                r="1"
                fill="#fbbf24"
                filter="url(#glow)"
                className="cursor-pointer transition-all duration-300"
                opacity={isVisible ? "1" : "0"}
                style={{ 
                  animation: 'data-point-glow 2s ease-in-out infinite',
                  animationDelay: `${index * 100}ms`,
                  transitionDelay: `${index * 100}ms`
                }}
              >
                <title>{`${labels[index]}: ₹${value.toLocaleString()}`}</title>
              </circle>
              
              {/* Hover effect circle */}
              <circle
                cx={x}
                cy={y}
                r="1.5"
                fill="#fbbf24"
                opacity="0"
                className="group-hover:opacity-100 transition-opacity duration-200"
                filter="url(#glow)"
              />
            </g>
          );
        })}
      </svg>

      {/* X-Axis Labels */}
      <div className="flex justify-between mt-2">
        {labels.map((label, index) => (
          <span 
            key={index} 
            className="text-xs text-gray-400 animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

// Operator Performance Table
const OperatorTable = ({ operators }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-4 px-4 text-yellow-400 font-semibold">Rank</th>
            <th className="text-left py-4 px-4 text-yellow-400 font-semibold">Operator Name</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Completed</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Avg. Time</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Earnings</th>
            <th className="text-center py-4 px-4 text-yellow-400 font-semibold">Rating</th>
          </tr>
        </thead>
        <tbody>
          {operators.map((operator, index) => (
            <tr 
              key={index} 
              className={`border-b border-white/5 hover:bg-white/5 transition-colors duration-200 ${
                index < 3 ? 'bg-yellow-500/5' : ''
              }`}
            >
              <td className="py-4 px-4">
                <div className="flex items-center gap-2">
                  {index === 0 && <span className="text-2xl">🥇</span>}
                  {index === 1 && <span className="text-2xl">🥈</span>}
                  {index === 2 && <span className="text-2xl">🥉</span>}
                  {index > 2 && <span className="text-gray-400">{index + 1}</span>}
                </div>
              </td>
              <td className="py-4 px-4">
                <span className="text-white font-medium">{operator.name}</span>
              </td>
              <td className="py-4 px-4 text-center">
                <span className="text-green-400 font-semibold">{operator.completed}</span>
              </td>
              <td className="py-4 px-4 text-center">
                <span className="text-blue-400">{operator.avgTime}</span>
              </td>
              <td className="py-4 px-4 text-center">
                <span className="text-yellow-400 font-semibold">₹{operator.earnings.toLocaleString()}</span>
              </td>
              <td className="py-4 px-4 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="text-yellow-400">⭐</span>
                  <span className="text-white font-medium">{operator.rating}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AnalyticsDashboard;
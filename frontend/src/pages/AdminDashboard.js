import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, userAPI, dashboardAPI } from '../api/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [operators, setOperators] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedOperator, setSelectedOperator] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const loadData = async () => {
    try {
      const [ordersRes, operatorsRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        userAPI.getCadOperators(),
        dashboardAPI.getStats(),
      ]);
      setOrders(ordersRes.data);
      setOperators(operatorsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.land_details.village?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.land_details.survey_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.surveyor_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const handleAssign = async (orderId) => {
    if (!selectedOperator) {
      alert('Please select a CAD operator');
      return;
    }

    try {
      await orderAPI.assignOrder(orderId, selectedOperator);
      alert('✅ Order assigned successfully!');
      setAssignModal(null);
      setSelectedOperator('');
      loadData();
    } catch (error) {
      alert('Failed to assign order');
    }
  };

  const handleApprove = async (orderId) => {
    if (window.confirm('Approve this order?')) {
      try {
        await orderAPI.approveOrder(orderId, '');
        alert('✅ Order approved!');
        loadData();
      } catch (error) {
        alert('Failed to approve order');
      }
    }
  };

  const handleReject = async (orderId) => {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      try {
        await orderAPI.rejectOrder(orderId, reason);
        alert('Order rejected');
        loadData();
      } catch (error) {
        alert('Failed to reject order');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const statCards = [
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: '📊', color: 'from-yellow-400 to-yellow-600', bgGlow: 'bg-yellow-500/10', tooltip: 'Total number of orders in the system' },
    { label: 'Pending Assignment', value: stats?.pending_assignments || 0, icon: '⏳', color: 'from-amber-400 to-orange-500', bgGlow: 'bg-amber-500/10', tooltip: 'Orders waiting to be assigned to CAD operators' },
    { label: 'In Progress', value: stats?.in_progress_orders || 0, icon: '🔄', color: 'from-blue-400 to-blue-600', bgGlow: 'bg-blue-500/10', tooltip: 'Orders currently being worked on' },
    { label: 'Completed', value: stats?.completed_orders || 0, icon: '✅', color: 'from-green-400 to-green-600', bgGlow: 'bg-green-500/10', tooltip: 'Successfully completed orders' },
    { label: 'Revenue', value: `₹${stats?.total_revenue || 0}`, icon: '💰', color: 'from-purple-400 to-purple-600', bgGlow: 'bg-purple-500/10', tooltip: 'Total revenue generated' },
  ];

  const bgClass = darkMode ? 'bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950' : 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900';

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
              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="relative group p-2 rounded-xl bg-white/5 border border-white/10 hover:border-yellow-500/50 transition-all duration-300"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span className="text-xl">{darkMode ? '🌙' : '☀️'}</span>
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
                  {darkMode ? 'Light Mode' : 'Dark Mode'}
                </div>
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
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h2>
              <p className="text-gray-400">Manage orders, operators, and oversee platform operations</p>
            </div>
            <button
              onClick={() => navigate('/admin/analytics')}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-purple-500/50 transform hover:scale-105 font-medium flex items-center gap-2"
            >
              <span>📊</span>
              <span>View Analytics</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            {statCards.map((card, index) => (
              <div
                key={index}
                className={`relative group ${card.bgGlow} backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105 cursor-pointer animate-slide-up`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"></div>
                <div className="relative">
                  <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{card.icon}</div>
                  <p className="text-gray-400 text-sm mb-1">{card.label}</p>
                  <p className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                    {card.value}
                  </p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/0 via-yellow-400/5 to-yellow-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-2 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none shadow-xl border border-yellow-500/30">
                  {card.tooltip}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-6 animate-slide-up" style={{ animationDelay: '500ms' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-400 text-xl">🔍</span>
              </div>
              <input
                type="text"
                placeholder="Search by village, survey number, or surveyor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 focus:bg-white/10"
              />
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-400 text-xl">🎯</span>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 appearance-none cursor-pointer focus:bg-white/10"
              >
                <option value="all" className="bg-slate-900">All Statuses</option>
                <option value="pending" className="bg-slate-900">Pending</option>
                <option value="assigned" className="bg-slate-900">Assigned</option>
                <option value="in_progress" className="bg-slate-900">In Progress</option>
                <option value="submitted" className="bg-slate-900">Submitted</option>
                <option value="approved" className="bg-slate-900">Approved</option>
                <option value="rejected" className="bg-slate-900">Rejected</option>
              </select>
            </div>
          </div>
          
          {/* Search Results Counter */}
          {(searchTerm || statusFilter !== 'all') && (
            <div className="mt-4 text-gray-400 text-sm">
              Showing {filteredOrders.length} of {orders.length} orders
            </div>
          )}
        </div>

        {/* Orders Section */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 animate-slide-up" style={{ animationDelay: '600ms' }}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">All Orders</h3>
              <p className="text-gray-400 text-sm">Manage and assign orders to operators</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-400 border-t-transparent"></div>
              <p className="text-gray-400 mt-4">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-400">{searchTerm || statusFilter !== 'all' ? 'No orders match your filters' : 'No orders yet'}</p>
              {(searchTerm || statusFilter !== 'all') && (
                <button
                  onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
                  className="mt-4 text-yellow-400 hover:text-yellow-300 transition-colors underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order, index) => (
                <div
                  key={order.id}
                  className="bg-gradient-to-br from-white/5 to-white/0 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:border-yellow-500/50 transition-all duration-300 group hover:shadow-xl hover:shadow-yellow-500/10 animate-slide-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-white group-hover:text-yellow-400 transition-colors">
                          {order.land_details.village}, {order.land_details.taluk}
                        </h4>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <p className="text-gray-400">
                          <span className="text-yellow-400 font-medium">Survey No:</span> {order.land_details.survey_number}
                        </p>
                        <p className="text-gray-400">
                          <span className="text-yellow-400 font-medium">Surveyor:</span> {order.surveyor_name}
                        </p>
                        {order.assigned_operator_name && (
                          <p className="text-gray-400">
                            <span className="text-green-400 font-medium">Assigned to:</span> {order.assigned_operator_name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => setAssignModal(order)}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-blue-500/50 transform hover:scale-105"
                      >
                        👥 Assign Operator
                      </button>
                    )}
                    {order.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => handleApprove(order.id)}
                          className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-green-500/50 transform hover:scale-105"
                        >
                          ✅ Approve
                        </button>
                        <button
                          onClick={() => handleReject(order.id)}
                          className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-red-500/50 transform hover:scale-105"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => navigate(`/admin/order/${order.id}`)}
                      className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-4 py-2 rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 text-sm font-medium shadow-lg transform hover:scale-105"
                    >
                      👁️ View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assignment Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-8 max-w-md w-full mx-4 border-2 border-yellow-500/30 shadow-2xl shadow-yellow-500/20 animate-scale-up">
            <h2 className="text-2xl font-bold text-white mb-2">Assign CAD Operator</h2>
            <p className="text-gray-400 text-sm mb-6">
              {assignModal.land_details.village}, Survey No: {assignModal.land_details.survey_number}
            </p>

            <select
              value={selectedOperator}
              onChange={(e) => setSelectedOperator(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 mb-6 transition-all duration-300"
            >
              <option value="" className="bg-slate-900">Select CAD Operator</option>
              {operators.map((op) => (
                <option key={op.id} value={op.id} className="bg-slate-900">
                  {op.name} (Active: {op.active_jobs}, Rating: {op.rating})
                </option>
              ))}
            </select>

            <div className="flex gap-3">
              <button
                onClick={() => handleAssign(assignModal.id)}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
              >
                ✓ Assign
              </button>
              <button
                onClick={() => {
                  setAssignModal(null);
                  setSelectedOperator('');
                }}
                className="px-6 py-3 bg-white/10 border-2 border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900/95 via-blue-950/95 to-slate-900/95 backdrop-blur-xl border-t border-yellow-500/20 mt-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center">
          <p className="text-gray-400 text-sm">
            <span className="text-yellow-400 font-semibold">North-Cot</span> | Secure • Fast • Reliable
          </p>
        </div>
      </footer>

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
        @keyframes scale-up {
          from { 
            opacity: 0;
            transform: scale(0.95);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-up {
          animation: scale-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { bg: 'bg-amber-500/20', border: 'border-amber-500', text: 'text-amber-400', icon: '⏳', tooltip: 'Waiting for assignment' },
    assigned: { bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400', icon: '📋', tooltip: 'Assigned to CAD operator' },
    in_progress: { bg: 'bg-purple-500/20', border: 'border-purple-500', text: 'text-purple-400', icon: '🔄', tooltip: 'Work in progress' },
    submitted: { bg: 'bg-indigo-500/20', border: 'border-indigo-500', text: 'text-indigo-400', icon: '📤', tooltip: 'Submitted for review' },
    approved: { bg: 'bg-green-500/20', border: 'border-green-500', text: 'text-green-400', icon: '✅', tooltip: 'Approved and completed' },
    rejected: { bg: 'bg-red-500/20', border: 'border-red-500', text: 'text-red-400', icon: '❌', tooltip: 'Rejected - needs revision' },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`relative group inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.border} ${config.text}`}>
      <span>{config.icon}</span>
      {status.replace('_', ' ').toUpperCase()}
      
      {/* Tooltip */}
      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none shadow-xl border border-yellow-500/30">
        {config.tooltip}
        <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900"></span>
      </span>
    </span>
  );
};

export default AdminDashboard;

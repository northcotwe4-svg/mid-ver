import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, userAPI, dashboardAPI } from '../api/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [operators, setOperators] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedOperator, setSelectedOperator] = useState('');

  useEffect(() => {
    loadData();
  }, []);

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

  const handleAssign = async (orderId) => {
    if (!selectedOperator) {
      alert('Please select a CAD operator');
      return;
    }

    try {
      await orderAPI.assignOrder(orderId, selectedOperator);
      alert('Order assigned successfully!');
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
        alert('Order approved!');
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b-2 border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img 
              src="/images/logo.jpg" 
              alt="Northcot Logo" 
              className="h-12 w-auto"
            />
            <div>
              <h1 className="text-xl font-bold text-gray-900">North-Cot</h1>
              <p className="text-xs text-gray-600">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700">Welcome, {user?.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Pending Assignment</p>
              <p className="text-3xl font-bold text-orange-600">{stats.pending_assignments}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-blue-600">{stats.in_progress_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-green-600">{stats.completed_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Revenue</p>
              <p className="text-3xl font-bold text-purple-600">₹{stats.total_revenue}</p>
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">All Orders</h2>
          </div>
          <div className="p-6">
            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : orders.length === 0 ? (
              <p className="text-center text-gray-500">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {order.land_details.village}, {order.land_details.taluk}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Survey No: {order.land_details.survey_number}
                        </p>
                        <p className="text-sm text-gray-600">
                          Surveyor: {order.surveyor_name}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    
                    {order.assigned_operator_name && (
                      <p className="text-sm text-gray-600 mb-2">
                        Assigned to: {order.assigned_operator_name}
                      </p>
                    )}

                    <div className="flex gap-2 mt-3">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => setAssignModal(order)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Assign to CAD Operator
                        </button>
                      )}
                      {order.status === 'submitted' && (
                        <>
                          <button
                            onClick={() => handleApprove(order.id)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(order.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => navigate(`/admin/order/${order.id}`)}
                        className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assignment Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Assign CAD Operator</h2>
            <p className="text-sm text-gray-600 mb-4">
              Order: {assignModal.land_details.village}, Survey No: {assignModal.land_details.survey_number}
            </p>
            
            <select
              value={selectedOperator}
              onChange={(e) => setSelectedOperator(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select CAD Operator</option>
              {operators.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.name} (Active: {op.active_jobs}, Rating: {op.rating})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => handleAssign(assignModal.id)}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Assign
              </button>
              <button
                onClick={() => {
                  setAssignModal(null);
                  setSelectedOperator('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const colors = {
    pending: 'bg-orange-100 text-orange-800',
    assigned: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-purple-100 text-purple-800',
    submitted: 'bg-indigo-100 text-indigo-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export default AdminDashboard;

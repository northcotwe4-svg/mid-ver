import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, dashboardAPI, fileAPI } from '../api/api';

const OperatorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        orderAPI.getOrders(),
        dashboardAPI.getStats(),
      ]);
      setOrders(ordersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to upload');
      return;
    }

    try {
      for (const file of selectedFiles) {
        await fileAPI.uploadDrawing(uploadModal.id, file);
      }
      alert('Drawing(s) uploaded successfully!');
      setUploadModal(null);
      setSelectedFiles([]);
      loadData();
    } catch (error) {
      alert('Failed to upload drawings');
    }
  };

  const handleSubmit = async (orderId) => {
    if (window.confirm('Submit this drawing for admin review?')) {
      try {
        await orderAPI.submitDrawing(orderId);
        alert('Drawing submitted for review!');
        loadData();
      } catch (error) {
        alert(error.response?.data?.detail || 'Failed to submit drawing');
      }
    }
  };

  const handleDownloadReference = async (filepath) => {
    try {
      const token = localStorage.getItem('token');
      const downloadUrl = fileAPI.downloadFile(filepath);
      
      // Fetch file with authentication
      const response = await fetch(downloadUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      // Get the blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filepath.split('/').pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file. Please try again.');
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
              <p className="text-xs text-gray-600">CAD Operator Dashboard</p>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Total Jobs</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Active Jobs</p>
              <p className="text-3xl font-bold text-blue-600">{stats.in_progress_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-green-600">{stats.completed_orders}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Earnings</p>
              <p className="text-3xl font-bold text-purple-600">₹{stats.completed_orders * 400}</p>
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">My Assigned Jobs</h2>
          </div>
          <div className="p-6">
            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : orders.length === 0 ? (
              <p className="text-center text-gray-500">No jobs assigned yet</p>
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

                    <div className="text-sm text-gray-600 mb-3">
                      <p>Reference Docs: {order.reference_documents.length} file(s)</p>
                      <p>Payment: ₹400 on completion</p>
                    </div>

                    <div className="flex gap-2">
                      {order.reference_documents.length > 0 && (
                        <button
                          onClick={() => window.open(fileAPI.downloadFile(order.reference_documents[0]), '_blank')}
                          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                        >
                          Download References
                        </button>
                      )}
                      {(order.status === 'assigned' || order.status === 'in_progress') && (
                        <>
                          <button
                            onClick={() => setUploadModal(order)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            Upload Drawing
                          </button>
                          {order.cad_drawings.length > 0 && (
                            <button
                              onClick={() => handleSubmit(order.id)}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              Submit for Review
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {uploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Upload CAD Drawing</h2>
            <p className="text-sm text-gray-600 mb-4">
              Order: {uploadModal.land_details.village}, Survey No: {uploadModal.land_details.survey_number}
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select PDF and DWG files
              </label>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pdf,.dwg"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {selectedFiles.length > 0 && (
                <p className="text-sm text-gray-600 mt-2">
                  {selectedFiles.length} file(s) selected: {selectedFiles.map(f => f.name).join(', ')}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleUpload}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Upload
              </button>
              <button
                onClick={() => {
                  setUploadModal(null);
                  setSelectedFiles([]);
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

export default OperatorDashboard;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI, fileAPI } from '../api/api';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const response = await orderAPI.getOrder(orderId);
      setOrder(response.data);
    } catch (error) {
      console.error('Error loading order:', error);
      alert('Failed to load order');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (filepath) => {
    try {
      const token = localStorage.getItem('token');
      const downloadUrl = fileAPI.downloadFile(filepath);
      
      // Create a temporary anchor with token in URL
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', filepath.split('/').pop());
      
      // Add token to request by using fetch first
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
    } catch (error) {
      console.error('Download error:', error);
      alert(`Failed to download file: ${error.message}`);
    }
  };

  const handleView = async (filepath) => {
    try {
      const token = localStorage.getItem('token');
      const downloadUrl = fileAPI.downloadFile(filepath);
      
      // Fetch with authentication
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      // Open in new window
      const newWindow = window.open(blobUrl, '_blank');
      
      // Clean up after window loads
      if (newWindow) {
        newWindow.onload = () => {
          setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
        };
      }
      
    } catch (error) {
      console.error('View error:', error);
      alert(`Failed to view file: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-blue-600 hover:text-blue-700 flex items-center gap-2"
        >
          ← Back
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
              <p className="text-gray-600">Order ID: {order.id.substring(0, 8)}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {/* Land Details */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Land Details</h2>
            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">District</p>
                <p className="font-medium">{order.land_details.district}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Taluk</p>
                <p className="font-medium">{order.land_details.taluk}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Hobli</p>
                <p className="font-medium">{order.land_details.hobli}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Village</p>
                <p className="font-medium">{order.land_details.village}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Survey Number</p>
                <p className="font-medium">{order.land_details.survey_number}</p>
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Order Information</h2>
            <div className="space-y-2">
              <p className="text-sm"><span className="text-gray-600">Surveyor:</span> {order.surveyor_name}</p>
              {order.assigned_operator_name && (
                <p className="text-sm"><span className="text-gray-600">Assigned Operator:</span> {order.assigned_operator_name}</p>
              )}
              <p className="text-sm"><span className="text-gray-600">Created:</span> {new Date(order.created_at).toLocaleString()}</p>
              <p className="text-sm"><span className="text-gray-600">Payment Status:</span> <span className="font-medium">{order.payment_status}</span></p>
              <p className="text-sm"><span className="text-gray-600">Amount:</span> ₹{order.payment_amount}</p>
            </div>
          </div>

          {/* Reference Documents */}
          {order.reference_documents.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Reference Documents</h2>
              <div className="space-y-2">
                {order.reference_documents.map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-blue-50 px-4 py-3 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">📄</span>
                      <span className="text-blue-700 font-medium">
                        {doc.split('_').pop()}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(doc)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDownload(doc)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CAD Drawings */}
          {order.cad_drawings.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">CAD Drawings</h2>
              <div className="space-y-2">
                {order.cad_drawings.map((drawing, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-green-50 px-4 py-3 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">📐</span>
                      <span className="text-green-700 font-medium">
                        {drawing.split('_').pop()}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(drawing)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDownload(drawing)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Notes */}
          {order.admin_notes && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Admin Notes</h2>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{order.admin_notes}</p>
            </div>
          )}

          {/* Rejection Reason */}
          {order.rejection_reason && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-red-900 mb-3">Rejection Reason</h2>
              <p className="text-red-700 bg-red-50 p-4 rounded-lg">{order.rejection_reason}</p>
            </div>
          )}
        </div>
      </div>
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
    <span className={`px-4 py-2 rounded-full text-sm font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export default OrderDetails;

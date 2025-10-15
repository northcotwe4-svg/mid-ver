import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, fileAPI } from '../api/api';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);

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

  const handleDownload = async (filepath, filename) => {
    try {
      const token = localStorage.getItem('token');
      const downloadUrl = fileAPI.downloadFile(filepath);
      
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename || filepath.split('/').pop();
      document.body.appendChild(link);
      link.click();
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
      
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      setViewModal({ url: blobUrl, filepath });
    } catch (error) {
      console.error('View error:', error);
      alert(`Failed to view file: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-yellow-400 border-t-transparent mb-4"></div>
          <p className="text-gray-400">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const getProgressSteps = () => {
    const steps = [
      { id: 'pending', label: 'Order Created', icon: '📤', status: ['pending', 'assigned', 'in_progress', 'submitted', 'approved', 'rejected'] },
      { id: 'assigned', label: 'Assigned', icon: '👷', status: ['assigned', 'in_progress', 'submitted', 'approved', 'rejected'] },
      { id: 'in_progress', label: 'In Progress', icon: '⚙️', status: ['in_progress', 'submitted', 'approved', 'rejected'] },
      { id: 'completed', label: 'Completed', icon: '✅', status: ['approved'] },
    ];

    return steps.map((step, index) => ({
      ...step,
      isActive: step.status.includes(order.status),
      isLast: index === steps.length - 1,
    }));
  };

  const progressSteps = getProgressSteps();
  const currentStepIndex = progressSteps.findIndex(s => s.id === order.status || (order.status === 'approved' && s.id === 'completed'));

  const getBackPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'cad_operator') return '/operator';
    return '/surveyor';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-8">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(212, 175, 55, 0.15) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Back Button */}
        <button
          onClick={() => navigate(getBackPath())}
          className="mb-6 flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors group animate-fade-in"
        >
          <span className="text-xl group-hover:-translate-x-1 transition-transform duration-300">←</span>
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Header */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-yellow-500/20 p-8 mb-8 animate-slide-up shadow-2xl shadow-yellow-500/10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-2">
                Order Details
              </h1>
              <p className="text-gray-400">Order ID: <span className="text-yellow-400 font-mono">NC-{order.id.substring(0, 8).toUpperCase()}</span></p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-gray-400 text-sm">Review, track, and manage your survey order</p>
        </div>

        {/* Progress Tracker */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl">📈</span>
            <h2 className="text-2xl font-bold text-white">Progress Tracker</h2>
          </div>

          <div className="relative">
            <div className="flex justify-between items-center">
              {progressSteps.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center flex-1 relative">
                  {/* Connector Line */}
                  {!step.isLast && (
                    <div className="absolute top-8 left-1/2 w-full h-1 -z-10">
                      <div className={`h-full transition-all duration-500 ${
                        index < currentStepIndex ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-white/20'
                      }`}></div>
                    </div>
                  )}

                  {/* Step Icon */}
                  <div className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 ${
                    step.isActive 
                      ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg shadow-yellow-500/50 scale-110' 
                      : 'bg-white/10 border-2 border-white/20'
                  }`}>
                    <span className="text-3xl">{step.icon}</span>
                    {step.isActive && (
                      <div className="absolute inset-0 rounded-full bg-yellow-400 animate-ping opacity-20"></div>
                    )}
                  </div>

                  {/* Step Label */}
                  <p className={`mt-3 text-sm font-semibold text-center transition-colors duration-300 ${
                    step.isActive ? 'text-yellow-400' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </p>

                  {/* Date Tooltip (if applicable) */}
                  {step.isActive && order.created_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Section A - Order Summary */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">📍</span>
              <h2 className="text-2xl font-bold text-white">Land Details</h2>
            </div>

            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <p className="text-yellow-400 text-sm font-medium mb-1">District</p>
                <p className="text-white text-lg">{order.land_details.district}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <p className="text-yellow-400 text-sm font-medium mb-1">Taluk</p>
                  <p className="text-white">{order.land_details.taluk}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <p className="text-yellow-400 text-sm font-medium mb-1">Hobli</p>
                  <p className="text-white">{order.land_details.hobli}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <p className="text-yellow-400 text-sm font-medium mb-1">Village</p>
                  <p className="text-white">{order.land_details.village}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <p className="text-yellow-400 text-sm font-medium mb-1">Survey No.</p>
                  <p className="text-white font-mono">{order.land_details.survey_number}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '250ms' }}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">📊</span>
              <h2 className="text-2xl font-bold text-white">Order Info</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-gray-400">Surveyor</span>
                <span className="text-white font-medium">{order.surveyor_name}</span>
              </div>
              {order.assigned_operator_name && (
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <span className="text-gray-400">CAD Operator</span>
                  <span className="text-white font-medium">{order.assigned_operator_name}</span>
                </div>
              )}
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-gray-400">Created</span>
                <span className="text-white font-medium">{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-gray-400">Payment Status</span>
                <span className={`font-semibold ${
                  order.payment_status === 'paid' ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {order.payment_status === 'paid' ? '✅ Paid' : '⏳ Pending'}
                </span>
              </div>
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-sm rounded-xl p-4 border border-yellow-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-yellow-400 font-semibold">Amount</span>
                  <span className="text-2xl font-bold text-yellow-400">₹{order.payment_amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Documents Section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Reference Documents */}
          {order.reference_documents.length > 0 && (
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl">📄</span>
                <h2 className="text-2xl font-bold text-white">Reference Documents</h2>
              </div>

              <div className="space-y-3">
                {order.reference_documents.map((doc, index) => (
                  <div
                    key={index}
                    className="group bg-white/5 backdrop-blur-sm px-4 py-4 rounded-xl border border-blue-500/30 hover:border-blue-500/50 transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">📄</span>
                        <div>
                          <p className="text-blue-400 font-medium text-sm">Document {index + 1}</p>
                          <p className="text-gray-400 text-xs">{doc.split('_').pop()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleView(doc)}
                          className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-blue-500/50 transform hover:scale-105"
                        >
                          👁️ View
                        </button>
                        <button
                          onClick={() => handleDownload(doc, `reference_${index + 1}.pdf`)}
                          className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-green-500/50 transform hover:scale-105"
                        >
                          ⬇️ Download
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CAD Drawings */}
          {order.cad_drawings.length > 0 && (
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '350ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl">📐</span>
                <h2 className="text-2xl font-bold text-white">CAD Drawings</h2>
              </div>

              <div className="space-y-3">
                {order.cad_drawings.map((drawing, index) => (
                  <div
                    key={index}
                    className="group bg-white/5 backdrop-blur-sm px-4 py-4 rounded-xl border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">📐</span>
                        <div>
                          <p className="text-purple-400 font-medium text-sm">Drawing {index + 1}</p>
                          <p className="text-gray-400 text-xs">{drawing.split('_').pop()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleView(drawing)}
                          className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-blue-500/50 transform hover:scale-105"
                        >
                          👁️ View
                        </button>
                        <button
                          onClick={() => handleDownload(drawing, `cad_drawing_${index + 1}.pdf`)}
                          className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-green-500/50 transform hover:scale-105"
                        >
                          ⬇️ Download
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notes Section */}
        {(order.admin_notes || order.rejection_reason) && (
          <div className="mt-8 animate-slide-up" style={{ animationDelay: '400ms' }}>
            {order.admin_notes && (
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-4">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">📝</span>
                  <h2 className="text-2xl font-bold text-white">Admin Notes</h2>
                </div>
                <p className="text-gray-300 bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10">{order.admin_notes}</p>
              </div>
            )}
            {order.rejection_reason && (
              <div className="bg-red-500/10 backdrop-blur-xl rounded-3xl border border-red-500/30 p-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">⚠️</span>
                  <h2 className="text-2xl font-bold text-red-400">Rejection Reason</h2>
                </div>
                <p className="text-red-300 bg-red-500/10 backdrop-blur-sm p-4 rounded-xl border border-red-500/30">{order.rejection_reason}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={() => setViewModal(null)}>
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-6 max-w-4xl w-full mx-4 border-2 border-yellow-500/30 shadow-2xl shadow-yellow-500/20 animate-scale-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-white">Document Preview</h3>
              <button
                onClick={() => setViewModal(null)}
                className="text-gray-400 hover:text-white transition-colors text-3xl"
              >
                ×
              </button>
            </div>
            <div className="bg-white rounded-xl overflow-hidden" style={{ height: '70vh' }}>
              <iframe
                src={viewModal.url}
                className="w-full h-full"
                title="Document Preview"
              />
            </div>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => handleDownload(viewModal.filepath)}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
              >
                ⬇️ Download Document
              </button>
              <button
                onClick={() => setViewModal(null)}
                className="px-6 py-3 bg-white/10 border-2 border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 text-center">
        <p className="text-gray-400 text-sm">
          <span className="text-yellow-400 font-semibold">North-Cot</span> | Secure • Fast • Reliable
        </p>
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
    pending: { bg: 'bg-amber-500/20', border: 'border-amber-500', text: 'text-amber-400', icon: '⏳' },
    assigned: { bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400', icon: '📋' },
    in_progress: { bg: 'bg-purple-500/20', border: 'border-purple-500', text: 'text-purple-400', icon: '🔄' },
    submitted: { bg: 'bg-indigo-500/20', border: 'border-indigo-500', text: 'text-indigo-400', icon: '📤' },
    approved: { bg: 'bg-green-500/20', border: 'border-green-500', text: 'text-green-400', icon: '✅' },
    rejected: { bg: 'bg-red-500/20', border: 'border-red-500', text: 'text-red-400', icon: '❌' },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 ${config.bg} ${config.border} ${config.text}`}>
      <span className="text-xl">{config.icon}</span>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export default OrderDetails;
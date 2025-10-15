import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, paymentAPI } from '../api/api';

// Load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [invoiceGenerated, setInvoiceGenerated] = useState(false);
  const [invoiceId, setInvoiceId] = useState(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    loadOrder();
    // Load Razorpay script on component mount
    loadRazorpayScript().then((loaded) => {
      setRazorpayLoaded(loaded);
      if (!loaded) {
        console.error('Failed to load Razorpay SDK');
      }
    });
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const response = await orderAPI.getOrder(orderId);
      setOrder(response.data);
    } catch (error) {
      console.error('Error loading order:', error);
      setErrorMessage('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      alert('Razorpay SDK not loaded. Please refresh the page and try again.');
      return;
    }

    setProcessing(true);
    setShowError(false);
    setErrorMessage('');

    try {
      // Step 1: Create Razorpay order on backend
      const amountInPaise = Math.round(totalAmount * 100); // Convert to paise
      const orderResponse = await paymentAPI.createOrder({
        order_id: orderId,
        amount: amountInPaise,
        currency: 'INR'
      });

      const { razorpay_order_id, amount, currency } = orderResponse.data;

      // Step 2: Open Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'Northcot CAD On-Demand',
        description: `Payment for Order ${orderId.substring(0, 12).toUpperCase()}`,
        image: '/images/logo.jpg',
        order_id: razorpay_order_id,
        handler: async function (response) {
          // Step 3: Payment successful, verify on backend
          try {
            const verifyResponse = await paymentAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderId
            });

            // Payment verified and invoice generated
            setInvoiceId(verifyResponse.data.invoice_id);
            setInvoiceGenerated(true);
            setShowSuccess(true);
            setProcessing(false);
          } catch (verifyError) {
            console.error('Payment verification failed:', verifyError);
            setErrorMessage('Payment verification failed. Please contact support.');
            setShowError(true);
            setProcessing(false);
          }
        },
        prefill: {
          name: user?.name || '',
          contact: user?.mobile || ''
        },
        notes: {
          order_id: orderId,
          surveyor_id: user?.id
        },
        theme: {
          color: '#d4af37'  // Gold color matching our theme
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        setErrorMessage(`Payment failed: ${response.error.description}`);
        setShowError(true);
        setProcessing(false);
      });
      
      razorpayInstance.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      setErrorMessage(error.response?.data?.detail || 'Failed to initiate payment. Please try again.');
      setShowError(true);
      setProcessing(false);
    }
  };

  const handleDownloadInvoice = () => {
    if (invoiceId) {
      // Open invoice in new tab
      window.open(paymentAPI.getInvoice(invoiceId), '_blank');
    }
  };

  const baseCharge = 500;
  const gst = 0; // Placeholder for future
  const totalAmount = baseCharge + gst;

  const paymentMethods = [
    { id: 'razorpay', name: 'Razorpay', icon: '💳', desc: 'Cards, UPI, Wallets' },
    { id: 'upi', name: 'UPI', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', name: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
    { id: 'netbanking', name: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-yellow-400 border-t-transparent mb-4"></div>
          <p className="text-gray-400">Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-xl blur-md"></div>
              <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 p-2 rounded-xl shadow-lg">
                <img src="/images/logo.jpg" alt="North-Cot" className="h-10 w-auto" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                North-Cot
              </h1>
              <p className="text-xs text-yellow-400/80 font-medium">Your Land Journey Partner</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/surveyor')}
            className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-2"
          >
            <span>←</span>
            <span className="font-medium">Back</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Title */}
        <div className="text-center mb-8 animate-fade-in">
          <h2 className="text-4xl font-bold text-white mb-2">Payment Summary</h2>
          <p className="text-gray-400">Order #{order?.id.substring(0, 12).toUpperCase()}</p>
          <p className="text-gray-500 text-sm mt-1">Complete your payment securely through our gateway</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Summary */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>📋</span>
                Order Details
              </h3>
              <div className="space-y-4">
                <DetailRow label="District" value={order?.land_details.district} />
                <DetailRow label="Taluk" value={order?.land_details.taluk} />
                <DetailRow label="Village" value={order?.land_details.village} />
                <DetailRow label="Survey Number" value={order?.land_details.survey_number} />
                <DetailRow label="Surveyor" value={order?.surveyor_name} />
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>💳</span>
                Payment Method
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                      paymentMethod === method.id
                        ? 'border-yellow-500 bg-yellow-500/10'
                        : 'border-white/10 bg-white/5 hover:border-yellow-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{method.icon}</span>
                      <span className="text-white font-semibold">{method.name}</span>
                    </div>
                    <p className="text-gray-400 text-sm">{method.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Payment Summary */}
          <div className="space-y-6">
            {/* Cost Breakdown */}
            <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-xl rounded-3xl border-2 border-yellow-500/30 p-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>💰</span>
                Cost Breakdown
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-gray-300">
                  <span>Sketch Charge</span>
                  <span className="font-semibold">₹{baseCharge}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>GST (18%)</span>
                  <span className="font-semibold">₹{gst}</span>
                </div>
                <div className="border-t border-yellow-500/30 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-white">Total Amount</span>
                    <span className="text-3xl font-bold text-yellow-400">₹{totalAmount}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={processing || invoiceGenerated}
                className="relative w-full mt-8 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 py-4 px-8 rounded-xl hover:from-yellow-500 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 animate-glow-pulse"></div>
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-900 border-t-transparent"></div>
                      <span>Processing...</span>
                    </>
                  ) : invoiceGenerated ? (
                    <>
                      <span>✅</span>
                      <span>Payment Complete</span>
                    </>
                  ) : (
                    <>
                      <span>💳</span>
                      <span>Pay Now</span>
                    </>
                  )}
                </span>
              </button>

              {invoiceGenerated && (
                <button
                  onClick={handleDownloadInvoice}
                  className="w-full mt-4 bg-white/10 border-2 border-white/20 text-white py-3 px-6 rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                >
                  <span>📄</span>
                  <span>View Invoice</span>
                </button>
              )}
            </div>

            {/* Security Badge */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-green-500/30 p-6 text-center animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className="text-4xl mb-3">🔒</div>
              <p className="text-green-400 font-semibold mb-1">Secure Payment</p>
              <p className="text-gray-400 text-sm">Your payment information is encrypted and secure</p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <PaymentModal
          type="success"
          title="Payment Successful!"
          message="Your invoice has been generated and order payment is complete."
          icon="✅"
          onClose={() => setShowSuccess(false)}
          actions={
            <div className="flex gap-4">
              <button
                onClick={handleDownloadInvoice}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold"
              >
                View Invoice
              </button>
              <button
                onClick={() => navigate('/surveyor')}
                className="px-6 py-3 bg-white/10 border-2 border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white font-semibold"
              >
                Go to Dashboard
              </button>
            </div>
          }
        />
      )}

      {/* Error Modal */}
      {showError && (
        <PaymentModal
          type="error"
          title="Payment Failed"
          message={errorMessage || "There was an issue processing your payment. Please try again."}
          icon="❌"
          onClose={() => {
            setShowError(false);
            setErrorMessage('');
          }}
          actions={
            <button
              onClick={() => {
                setShowError(false);
                setErrorMessage('');
              }}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 font-semibold"
            >
              Try Again
            </button>
          }
        />
      )}

      {/* Processing Overlay */}
      {processing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-8 max-w-md w-full mx-4 border-2 border-yellow-500/30 shadow-2xl text-center">
            <div className="text-6xl mb-4 animate-bounce">⏳</div>
            <h3 className="text-2xl font-bold text-white mb-2">Processing Payment</h3>
            <p className="text-gray-400 mb-6">Please wait while we process your transaction...</p>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-400 border-t-transparent"></div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
          opacity: 0;
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0; }
          50% { opacity: 0.2; }
        }
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="flex justify-between items-center pb-3 border-b border-white/10">
    <span className="text-gray-400">{label}</span>
    <span className="text-white font-medium">{value}</span>
  </div>
);

const PaymentModal = ({ type, title, message, icon, onClose, actions }) => (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
    <div 
      className={`bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-8 max-w-md w-full mx-4 border-2 ${
        type === 'success' ? 'border-green-500/50' : 'border-red-500/50'
      } shadow-2xl animate-scale-up`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">{icon}</div>
        <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
        <p className="text-gray-400 mb-6">{message}</p>
        {actions}
      </div>
    </div>
  </div>
);

export default PaymentPage;
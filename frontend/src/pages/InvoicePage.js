import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI } from '../api/api';

const InvoicePage = () => {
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
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const invoiceNo = `INV-2025-${orderId?.substring(0, 5).toUpperCase()}`;
  const transactionId = `TXN${Date.now().toString().substring(7)}`;
  const invoiceDate = new Date().toLocaleDateString('en-IN', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const baseCharge = 500;
  const gst = 0;
  const total = baseCharge + gst;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-yellow-400 border-t-transparent mb-4"></div>
          <p className="text-gray-400">Loading invoice...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Screen View */}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-8 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate('/surveyor')}
              className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-2"
            >
              <span>←</span>
              <span className="font-medium">Back to Dashboard</span>
            </button>
            <button
              onClick={handlePrint}
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 flex items-center gap-2"
            >
              <span>🖨️</span>
              <span>Print/Download PDF</span>
            </button>
          </div>

          <InvoiceTemplate 
            order={order}
            invoiceNo={invoiceNo}
            invoiceDate={invoiceDate}
            transactionId={transactionId}
            baseCharge={baseCharge}
            gst={gst}
            total={total}
          />
        </div>
      </div>

      {/* Print View */}
      <div className="hidden print:block">
        <InvoiceTemplate 
          order={order}
          invoiceNo={invoiceNo}
          invoiceDate={invoiceDate}
          transactionId={transactionId}
          baseCharge={baseCharge}
          gst={gst}
          total={total}
          printMode
        />
      </div>
    </>
  );
};

const InvoiceTemplate = ({ order, invoiceNo, invoiceDate, transactionId, baseCharge, gst, total, printMode = false }) => (
  <div className={`${
    printMode 
      ? 'bg-white text-gray-900' 
      : 'bg-white/5 backdrop-blur-xl border border-white/10'
  } rounded-3xl overflow-hidden shadow-2xl`}>
    {/* Header */}
    <div className={`${
      printMode
        ? 'bg-gradient-to-r from-slate-900 to-blue-950 text-white'
        : 'bg-gradient-to-r from-slate-900/95 via-blue-950/95 to-slate-900/95 backdrop-blur-xl'
    } p-8 border-b-4 border-yellow-500`}>
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 p-3 rounded-xl">
            <img src="/images/logo.jpg" alt="North-Cot" className="h-12 w-auto" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-yellow-400">North-Cot</h1>
            <p className="text-sm text-yellow-400/80 font-medium">Your Land Journey Partner</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold text-white mb-1">PAYMENT INVOICE</h2>
          <p className="text-yellow-400 font-semibold">{invoiceNo}</p>
        </div>
      </div>
    </div>

    {/* Body */}
    <div className="p-8 space-y-8">
      {/* Invoice Details */}
      <div className="grid grid-cols-2 gap-8">
        <div>
          <h3 className={`text-lg font-bold ${
            printMode ? 'text-gray-900' : 'text-yellow-400'
          } mb-4`}>Invoice Details</h3>
          <div className="space-y-2 text-sm">
            <InfoLine label="Invoice No" value={invoiceNo} printMode={printMode} />
            <InfoLine label="Invoice Date" value={invoiceDate} printMode={printMode} />
            <InfoLine label="Transaction ID" value={transactionId} printMode={printMode} />
            <InfoLine label="Payment Method" value="Razorpay" printMode={printMode} />
          </div>
        </div>
        <div>
          <h3 className={`text-lg font-bold ${
            printMode ? 'text-gray-900' : 'text-yellow-400'
          } mb-4`}>Surveyor Details</h3>
          <div className="space-y-2 text-sm">
            <InfoLine label="Name" value={order?.surveyor_name} printMode={printMode} />
            <InfoLine label="Contact" value="+91 XXXXXXXXXX" printMode={printMode} />
            <InfoLine label="Email" value="surveyor@example.com" printMode={printMode} />
          </div>
        </div>
      </div>

      {/* Order Details */}
      <div>
        <h3 className={`text-lg font-bold ${
          printMode ? 'text-gray-900' : 'text-yellow-400'
        } mb-4`}>Order Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <InfoLine label="District" value={order?.land_details.district} printMode={printMode} />
          <InfoLine label="Taluk" value={order?.land_details.taluk} printMode={printMode} />
          <InfoLine label="Village" value={order?.land_details.village} printMode={printMode} />
          <InfoLine label="Survey Number" value={order?.land_details.survey_number} printMode={printMode} />
        </div>
      </div>

      {/* Itemized Charges */}
      <div>
        <h3 className={`text-lg font-bold ${
          printMode ? 'text-gray-900' : 'text-yellow-400'
        } mb-4`}>Itemized Charges</h3>
        <div className={`overflow-hidden rounded-xl border-2 ${
          printMode ? 'border-gray-300' : 'border-white/20'
        }`}>
          <table className="w-full">
            <thead className={printMode ? 'bg-gray-100' : 'bg-white/5'}>
              <tr>
                <th className={`text-left py-3 px-4 font-semibold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>Description</th>
                <th className={`text-center py-3 px-4 font-semibold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>Qty</th>
                <th className={`text-right py-3 px-4 font-semibold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>Rate</th>
                <th className={`text-right py-3 px-4 font-semibold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className={printMode ? 'border-t border-gray-300' : 'border-t border-white/10'}>
                <td className={`py-3 px-4 ${
                  printMode ? 'text-gray-700' : 'text-white'
                }`}>CAD Sketch Preparation</td>
                <td className={`text-center py-3 px-4 ${
                  printMode ? 'text-gray-700' : 'text-white'
                }`}>1</td>
                <td className={`text-right py-3 px-4 ${
                  printMode ? 'text-gray-700' : 'text-white'
                }`}>₹{baseCharge}</td>
                <td className={`text-right py-3 px-4 font-semibold ${
                  printMode ? 'text-gray-900' : 'text-white'
                }`}>₹{baseCharge}</td>
              </tr>
            </tbody>
            <tfoot className={printMode ? 'bg-gray-100 border-t-2 border-gray-300' : 'bg-white/5 border-t-2 border-yellow-500/30'}>
              <tr>
                <td colSpan="3" className={`py-3 px-4 text-right font-bold ${
                  printMode ? 'text-gray-900' : 'text-white'
                }`}>Subtotal</td>
                <td className={`text-right py-3 px-4 font-bold ${
                  printMode ? 'text-gray-900' : 'text-white'
                }`}>₹{baseCharge}</td>
              </tr>
              <tr>
                <td colSpan="3" className={`py-3 px-4 text-right ${
                  printMode ? 'text-gray-700' : 'text-gray-300'
                }`}>GST (18%)</td>
                <td className={`text-right py-3 px-4 ${
                  printMode ? 'text-gray-700' : 'text-gray-300'
                }`}>₹{gst}</td>
              </tr>
              <tr className={printMode ? 'border-t-2 border-gray-400' : 'border-t-2 border-yellow-500'}>
                <td colSpan="3" className={`py-4 px-4 text-right text-xl font-bold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>Total Amount</td>
                <td className={`text-right py-4 px-4 text-2xl font-bold ${
                  printMode ? 'text-gray-900' : 'text-yellow-400'
                }`}>₹{total}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Payment Status */}
      <div className={`text-center p-6 rounded-xl border-2 ${
        printMode ? 'bg-green-50 border-green-500' : 'bg-green-500/10 border-green-500'
      }`}>
        <div className="flex items-center justify-center gap-3">
          <span className="text-3xl">✅</span>
          <div>
            <p className={`text-xl font-bold ${
              printMode ? 'text-green-700' : 'text-green-400'
            }`}>Payment Successful</p>
            <p className={`text-sm ${
              printMode ? 'text-green-600' : 'text-green-300'
            }`}>Transaction completed on {invoiceDate}</p>
          </div>
        </div>
      </div>
    </div>

    {/* Footer */}
    <div className={`${
      printMode
        ? 'bg-gradient-to-r from-slate-900 to-blue-950 text-white'
        : 'bg-gradient-to-r from-slate-900/95 via-blue-950/95 to-slate-900/95'
    } p-6 border-t-4 border-yellow-500 text-center`}>
      <p className="text-yellow-400 font-semibold text-lg mb-2">
        North-Cot | Secure • Fast • Reliable
      </p>
      <p className="text-gray-400 text-sm">
        For support, contact: support@northcot.com | +91 1800-XXX-XXXX
      </p>
      <p className="text-gray-500 text-xs mt-2">
        This is a computer-generated invoice and does not require a physical signature.
      </p>
    </div>
  </div>
);

const InfoLine = ({ label, value, printMode }) => (
  <div className="flex justify-between">
    <span className={printMode ? 'text-gray-600' : 'text-gray-400'}>{label}:</span>
    <span className={`font-semibold ${
      printMode ? 'text-gray-900' : 'text-white'
    }`}>{value}</span>
  </div>
);

export default InvoicePage;
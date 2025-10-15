import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI, fileAPI } from '../api/api';

// Karnataka data
const karnatakaData = {
  "Bangalore Urban": {
    "North": {
      "Hebbal": ["Yelahanka", "Hebbal", "Rt Nagar", "Ganganagar", "Kacharkanahalli"],
      "Malleshwaram": ["Malleshwaram", "Rajajinagar", "Srirampuram", "Sadashivanagar", "Vyalikaval"],
      "Yeshwanthpur": ["Yeshwanthpur", "Malleswaram", "Rajajinagar", "Gayathrinagar", "Prakashnagar"]
    },
    "South": {
      "Banashankari": ["Banashankari", "Kumaraswamy Layout", "Padmanabhanagar", "Girinagar", "Katriguppe"],
      "JP Nagar": ["JP Nagar", "BTM Layout", "Jayanagar", "Bannerghatta", "Arekere"],
      "Uttarahalli": ["Uttarahalli", "Kengeri", "Vrishabhavathi Nagar", "Nayandhahalli", "Rajarajeshwari Nagar"]
    },
    "East": {
      "Mahadevapura": ["Whitefield", "Marathahalli", "Varthur", "Hoodi", "Bellandur"],
      "KR Puram": ["KR Puram", "Ramamurthy Nagar", "Banaswadi", "Kaggadasapura", "Seegehalli"],
      "Varthur": ["Varthur", "Bellandur", "Kadubeesanahalli", "Marathahalli", "Hagadur"]
    }
  }
};

const CreateOrder = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form data
  const [formData, setFormData] = useState({
    district: '',
    taluk: '',
    hobli: '',
    village: '',
    survey_number: '',
    subdivision: ''
  });
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset dependent fields
    if (name === 'district') {
      setFormData(prev => ({ ...prev, taluk: '', hobli: '', village: '' }));
    } else if (name === 'taluk') {
      setFormData(prev => ({ ...prev, hobli: '', village: '' }));
    } else if (name === 'hobli') {
      setFormData(prev => ({ ...prev, village: '' }));
    }
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
    
    // Create previews
    selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFilePreviews(prev => [...prev, { name: file.name, url: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setFilePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitStep1 = (e) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create order
      const orderResponse = await orderAPI.createOrder({ land_details: formData });
      const orderId = orderResponse.data.id;

      // Upload files
      if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          await fileAPI.uploadReference(orderId, files[i]);
          setUploadProgress(((i + 1) / files.length) * 100);
        }
      }

      alert('✅ Order created successfully!');
      navigate('/surveyor');
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const districts = Object.keys(karnatakaData);
  const taluks = formData.district ? Object.keys(karnatakaData[formData.district]) : [];
  const hoblis = formData.district && formData.taluk ? Object.keys(karnatakaData[formData.district][formData.taluk]) : [];
  const villages = formData.district && formData.taluk && formData.hobli ? karnatakaData[formData.district][formData.taluk][formData.hobli] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 pb-20 lg:pb-8">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-white/10">
        <div className="px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <button
              onClick={() => currentStep === 1 ? navigate('/surveyor') : setCurrentStep(1)}
              className="flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Back</span>
            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg blur-md opacity-75"></div>
                <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 p-1.5 sm:p-2 rounded-lg">
                  <img src="/images/logo.jpg" alt="Northcot" className="h-8 w-auto sm:h-10" />
                </div>
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                  Northcot
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-4 sm:gap-8">
            <StepIndicator number={1} label="Details" active={currentStep === 1} completed={currentStep > 1} />
            <div className={`h-1 w-12 sm:w-24 rounded-full ${currentStep > 1 ? 'bg-yellow-500' : 'bg-white/20'}`}></div>
            <StepIndicator number={2} label="Documents" active={currentStep === 2} completed={false} />
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
            {currentStep === 1 ? '📍 Land Details' : '📎 Upload Documents'}
          </h2>
          <p className="text-sm sm:text-base text-gray-400">
            {currentStep === 1 ? 'Enter survey location information' : 'Add reference documents (optional)'}
          </p>
        </div>

        {/* Step 1: Land Details */}
        {currentStep === 1 && (
          <form onSubmit={handleSubmitStep1} className="space-y-4 sm:space-y-5">
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/10">
              {/* District */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  🏛️ District
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base"
                  required
                >
                  <option value="" className="bg-slate-900">Select District</option>
                  {districts.map(d => (
                    <option key={d} value={d} className="bg-slate-900">{d}</option>
                  ))}
                </select>
              </div>

              {/* Taluk */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  📍 Taluk
                </label>
                <select
                  name="taluk"
                  value={formData.taluk}
                  onChange={handleChange}
                  disabled={!formData.district}
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base disabled:opacity-50"
                  required
                >
                  <option value="" className="bg-slate-900">Select Taluk</option>
                  {taluks.map(t => (
                    <option key={t} value={t} className="bg-slate-900">{t}</option>
                  ))}
                </select>
              </div>

              {/* Hobli */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  🗺️ Hobli
                </label>
                <select
                  name="hobli"
                  value={formData.hobli}
                  onChange={handleChange}
                  disabled={!formData.taluk}
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base disabled:opacity-50"
                  required
                >
                  <option value="" className="bg-slate-900">Select Hobli</option>
                  {hoblis.map(h => (
                    <option key={h} value={h} className="bg-slate-900">{h}</option>
                  ))}
                </select>
              </div>

              {/* Village */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  🏘️ Village
                </label>
                <select
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  disabled={!formData.hobli}
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base disabled:opacity-50"
                  required
                >
                  <option value="" className="bg-slate-900">Select Village</option>
                  {villages.map(v => (
                    <option key={v} value={v} className="bg-slate-900">{v}</option>
                  ))}
                </select>
              </div>

              {/* Survey Number */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  #️⃣ Survey Number
                </label>
                <input
                  type="text"
                  name="survey_number"
                  value={formData.survey_number}
                  onChange={handleChange}
                  placeholder="e.g., 123, 45/2"
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base"
                  required
                />
              </div>

              {/* Subdivision */}
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  ➗ Sub-division (Optional)
                </label>
                <input
                  type="text"
                  name="subdivision"
                  value={formData.subdivision}
                  onChange={handleChange}
                  placeholder="e.g., A, B1, C2"
                  className="w-full h-12 sm:h-14 px-4 bg-white/5 border-2 border-yellow-500/30 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-base"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 sm:h-14 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-yellow-500/50 transform active:scale-95 transition-all"
            >
              Continue to Documents →
            </button>
          </form>
        )}

        {/* Step 2: Document Upload */}
        {currentStep === 2 && (
          <form onSubmit={handleSubmitOrder} className="space-y-4 sm:space-y-5">
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/10">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-yellow-500/50 rounded-xl p-6 sm:p-8 text-center hover:border-yellow-500 transition-all cursor-pointer"
                   onClick={() => document.getElementById('file-input').click()}>
                <div className="text-4xl sm:text-5xl mb-3">📄</div>
                <p className="text-base sm:text-lg font-semibold text-white mb-1">Tap to upload documents</p>
                <p className="text-xs sm:text-sm text-gray-400">PDF, Images, or Documents</p>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* File Previews */}
              {filePreviews.length > 0 && (
                <div className="mt-4 space-y-2">
                  {filePreviews.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-white/5 p-3 rounded-lg">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-2xl">📎</span>
                        <span className="text-sm text-white truncate">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-400 hover:text-red-300 p-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Progress */}
              {loading && uploadProgress > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-400 mb-2">
                    <span>Uploading...</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border-2 border-yellow-500/30">
              <h3 className="text-lg font-bold text-white mb-3">📋 Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Location:</span>
                  <span className="text-white font-medium">{formData.village}, {formData.taluk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Survey #:</span>
                  <span className="text-white font-medium">{formData.survey_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Documents:</span>
                  <span className="text-white font-medium">{files.length} file(s)</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 sm:h-14 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-green-500/50 transform active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Creating Order...
                </span>
              ) : (
                '✅ Submit Order'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// Step Indicator Component
const StepIndicator = ({ number, label, active, completed }) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-base sm:text-lg border-2 transition-all ${
        completed ? 'bg-green-500 border-green-500 text-white' :
        active ? 'bg-yellow-500 border-yellow-500 text-slate-900' :
        'bg-white/10 border-white/30 text-gray-400'
      }`}>
        {completed ? '✓' : number}
      </div>
      <span className={`text-xs sm:text-sm font-medium ${active ? 'text-yellow-400' : 'text-gray-400'}`}>
        {label}
      </span>
    </div>
  );
};

export default CreateOrder;

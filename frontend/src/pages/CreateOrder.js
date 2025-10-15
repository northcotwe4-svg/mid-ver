import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, fileAPI } from '../api/api';

const karnatakaData = {
  'Bagalkot': ['Bagalkot', 'Badami', 'Hungund', 'Jamkhandi', 'Bilgi', 'Mudhol', 'Rabkavi Banhatti'],
  'Ballari': ['Ballari', 'Kampli', 'Sandur', 'Siruguppa', 'Hadagali'],
  'Belagavi': ['Belagavi', 'Bailhongal', 'Gokak', 'Chikkodi', 'Hukeri', 'Khanapur', 'Athani', 'Raybag', 'Ramdurg', 'Saundatti-Yellamma'],
  'Bidar': ['Bidar', 'Humnabad', 'Bhalki', 'Basavakalyan', 'Chitapur'],
  'Bengaluru Urban': ['Bangalore North', 'Bangalore South', 'Bangalore East', 'Dasarahalli', 'Anekal'],
  'Bengaluru Rural': ['Nelamangala', 'Devanahalli', 'Hoskote', 'Doddaballapura'],
  'Chamarajanagar': ['Chamarajanagar', 'Gundlupet', 'Kollegal', 'Yelandur'],
  'Chikkaballapur': ['Chikkaballapur', 'Bagepalli', 'Gauribidanur', 'Gudibande', 'Chintamani', 'Sidlaghatta'],
  'Chikkamagaluru': ['Chikkamagaluru', 'Kadur', 'Tarikere', 'Mudigere', 'Sringeri', 'Narasimharajapura', 'Ajjampura'],
  'Chitradurga': ['Chitradurga', 'Hiriyur', 'Holalkere', 'Challakere', 'Hosadurga', 'Molakalmuru'],
  'Dakshina Kannada': ['Mangaluru', 'Bantwal', 'Puttur', 'Sullia', 'Moodabidri', 'Belthangady', 'Kadaba'],
  'Davanagere': ['Davanagere', 'Harihara', 'Channagiri', 'Honnali', 'Jagalur', 'Harapanahalli'],
  'Dharwad': ['Dharwad', 'Hubballi', 'Kalghatgi', 'Kundgol', 'Navalgund'],
  'Gadag': ['Gadag', 'Ron', 'Shirahatti', 'Nargund', 'Mundargi'],
  'Hassan': ['Hassan', 'Sakleshpur', 'Alur', 'Belur', 'Arasikere', 'Holenarasipura', 'Channarayapatna', 'Arkalgud'],
  'Haveri': ['Haveri', 'Savanur', 'Shiggaon', 'Byadgi', 'Hanagal', 'Ranebennur', 'Hirekerur'],
  'Kalaburagi': ['Kalaburagi', 'Chittapur', 'Sedam', 'Afzalpur', 'Aland', 'Chincholi', 'Jewargi'],
  'Kodagu': ['Madikeri', 'Somwarpet', 'Virajpet'],
  'Kolar': ['Kolar', 'Mulbagal', 'Srinivaspur', 'Bangarpet', 'Malur'],
  'Koppal': ['Koppal', 'Gangavati', 'Kushtagi', 'Yelburga'],
  'Mandya': ['Mandya', 'Maddur', 'Malavalli', 'Srirangapatna', 'Pandavapura', 'Krishnarajpet', 'Nagamangala'],
  'Mysuru': ['Mysuru', 'Nanjangud', 'T.Narasipura', 'Hunsur', 'Periyapatna', 'H.D. Kote'],
  'Raichur': ['Raichur', 'Manvi', 'Devadurga', 'Sindhanur', 'Lingsugur'],
  'Ramanagara': ['Ramanagara', 'Kanakapura', 'Channapatna', 'Magadi'],
  'Shivamogga': ['Shivamogga', 'Sagara', 'Bhadravati', 'Tirthahalli', 'Shikaripura', 'Soraba', 'Hosanagara'],
  'Tumakuru': ['Tumakuru', 'Kunigal', 'Madhugiri', 'Chiknayakanahalli', 'Sira', 'Gubbi', 'Tiptur', 'Turuvekere', 'Koratagere', 'Pavagada'],
  'Udupi': ['Udupi', 'Kundapura', 'Karkala', 'Byndoor'],
  'Uttara Kannada': ['Karwar', 'Kumta', 'Honnavar', 'Sirsi', 'Siddapur', 'Bhatkal', 'Ankola', 'Yellapur', 'Mundgod', 'Joida', 'Haliyal'],
  'Vijayapura': ['Vijayapura', 'Basavana Bagewadi', 'Indi', 'Sindagi', 'Muddebihal', 'Tikota', 'Chadchan', 'Talikoti'],
  'Yadgir': ['Yadgir', 'Shorapur', 'Shahpur', 'Gurmitkal'],
  'Vijayanagara': ['Hosapete', 'Hagaribommanahalli', 'Kottur', 'Hoovina Hadagali', 'Harapanahalli', 'Kudligi'],
};

const CreateOrder = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    district: '',
    taluk: '',
    hobli: '',
    village: '',
    survey_number: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const districts = Object.keys(karnatakaData);
  const taluks = formData.district ? karnatakaData[formData.district] : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'district') {
      setFormData({ ...formData, district: value, taluk: '', hobli: '', village: '' });
    } else if (name === 'taluk') {
      setFormData({ ...formData, taluk: value, hobli: '', village: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setUploadProgress(0);

    try {
      const orderRes = await orderAPI.createOrder({
        land_details: formData,
      });

      if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          await fileAPI.uploadReference(orderRes.data.id, files[i]);
          setUploadProgress(Math.round(((i + 1) / files.length) * 100));
        }
      }

      setShowSuccess(true);
      setTimeout(() => {
        navigate('/surveyor');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const orderCost = 500;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-8 relative overflow-hidden">
      {/* Grid Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(212, 175, 55, 0.15) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Compass Watermark */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
        <svg width="600" height="600" viewBox="0 0 200 200" className="animate-slow-spin">
          {/* Outer Circle */}
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-yellow-400"/>
          <circle cx="100" cy="100" r="85" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-yellow-400"/>
          
          {/* Cardinal Directions */}
          <line x1="100" y1="10" x2="100" y2="30" stroke="currentColor" strokeWidth="1" className="text-yellow-400"/>
          <line x1="100" y1="170" x2="100" y2="190" stroke="currentColor" strokeWidth="1" className="text-yellow-400"/>
          <line x1="10" y1="100" x2="30" y2="100" stroke="currentColor" strokeWidth="1" className="text-yellow-400"/>
          <line x1="170" y1="100" x2="190" y2="100" stroke="currentColor" strokeWidth="1" className="text-yellow-400"/>
          
          {/* Diagonal Lines */}
          <line x1="29" y1="29" x2="41" y2="41" stroke="currentColor" strokeWidth="0.5" className="text-yellow-400"/>
          <line x1="159" y1="29" x2="171" y2="41" stroke="currentColor" strokeWidth="0.5" className="text-yellow-400"/>
          <line x1="29" y1="171" x2="41" y2="159" stroke="currentColor" strokeWidth="0.5" className="text-yellow-400"/>
          <line x1="159" y1="171" x2="171" y2="159" stroke="currentColor" strokeWidth="0.5" className="text-yellow-400"/>
          
          {/* Inner Star/Compass Rose */}
          <polygon points="100,40 105,95 100,90 95,95" fill="currentColor" className="text-yellow-400"/>
          <polygon points="100,160 95,105 100,110 105,105" fill="currentColor" className="text-yellow-400"/>
          <polygon points="40,100 95,95 90,100 95,105" fill="currentColor" className="text-yellow-400"/>
          <polygon points="160,100 105,105 110,100 105,95" fill="currentColor" className="text-yellow-400"/>
          
          {/* Center Circle */}
          <circle cx="100" cy="100" r="8" fill="none" stroke="currentColor" strokeWidth="1" className="text-yellow-400"/>
          <circle cx="100" cy="100" r="3" fill="currentColor" className="text-yellow-400"/>
          
          {/* Direction Letters */}
          <text x="100" y="25" textAnchor="middle" fontSize="12" fill="currentColor" className="text-yellow-400 font-bold">N</text>
          <text x="100" y="185" textAnchor="middle" fontSize="12" fill="currentColor" className="text-yellow-400 font-bold">S</text>
          <text x="20" y="105" textAnchor="middle" fontSize="12" fill="currentColor" className="text-yellow-400 font-bold">W</text>
          <text x="180" y="105" textAnchor="middle" fontSize="12" fill="currentColor" className="text-yellow-400 font-bold">E</text>
        </svg>
      </div>

      {/* CAD Grid Lines (Subtle) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(212, 175, 55, 0.3)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Back Button */}
        <button
          onClick={() => navigate('/surveyor')}
          className="mb-6 flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors group animate-fade-in"
        >
          <span className="text-xl group-hover:-translate-x-1 transition-transform duration-300">←</span>
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Header */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-yellow-500/20 p-8 mb-8 animate-slide-up shadow-2xl shadow-yellow-500/10">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-xl blur-md"></div>
              <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 p-2 rounded-xl">
                <img src="/images/logo.jpg" alt="North-Cot" className="h-14 w-auto" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                Create New Survey Order
              </h1>
              <p className="text-gray-400 mt-1">Upload your survey reference documents and details to generate a new order</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section A - Basic Details */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">📍</span>
              <h2 className="text-2xl font-bold text-white">Land Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group">
                <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
                  <span>📍</span> District *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 appearance-none cursor-pointer"
                  required
                >
                  <option value="" className="bg-slate-900">Select District</option>
                  {districts.map((district) => (
                    <option key={district} value={district} className="bg-slate-900">
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
                  <span>📌</span> Taluk *
                </label>
                <select
                  name="taluk"
                  value={formData.taluk}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.district}
                >
                  <option value="" className="bg-slate-900">Select Taluk</option>
                  {taluks.map((taluk) => (
                    <option key={taluk} value={taluk} className="bg-slate-900">
                      {taluk}
                    </option>
                  ))}
                </select>
                {!formData.district && (
                  <p className="text-xs text-gray-500 mt-1">Select district first</p>
                )}
              </div>

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
                  <span>🏘️</span> Hobli *
                </label>
                <input
                  type="text"
                  name="hobli"
                  value={formData.hobli}
                  onChange={handleChange}
                  placeholder="Enter Hobli name"
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.taluk}
                />
                {!formData.taluk && (
                  <p className="text-xs text-gray-500 mt-1">Select taluk first</p>
                )}
              </div>

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
                  <span>🏡</span> Village *
                </label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="Enter Village name"
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.hobli}
                />
                {!formData.hobli && (
                  <p className="text-xs text-gray-500 mt-1">Enter hobli first</p>
                )}
              </div>

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-medium text-yellow-400 mb-2">
                  <span>📐</span> Survey Number *
                </label>
                <input
                  type="text"
                  name="survey_number"
                  value={formData.survey_number}
                  onChange={handleChange}
                  placeholder="e.g., 123/A"
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/50 transition-all duration-300"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section B - Document Upload */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">📄</span>
              <h2 className="text-2xl font-bold text-white">Reference Documents</h2>
            </div>

            <p className="text-gray-400 mb-6">Upload survey reference documents (Tippani, RR Book, Atlas, Akarbandh, RTC)</p>

            <div className="border-2 border-dashed border-yellow-500/30 rounded-2xl p-8 hover:border-yellow-500/50 transition-all duration-300 bg-white/5 backdrop-blur-sm group">
              <label className="cursor-pointer">
                <div className="text-center">
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">📎</div>
                  <p className="text-yellow-400 font-semibold mb-2">Click to upload or drag and drop</p>
                  <p className="text-gray-400 text-sm mb-4">PDF, JPG, PNG (Max 10MB per file)</p>
                  <div className="inline-block bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 transition-all duration-300">
                    Select Files
                  </div>
                </div>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                />
              </label>
            </div>

            {files.length > 0 && (
              <div className="mt-6 space-y-3">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 bg-white/5 backdrop-blur-sm px-4 py-3 rounded-xl border border-green-500/30">
                    <span className="text-2xl">✅</span>
                    <span className="text-green-400 font-medium flex-1">{file.name}</span>
                    <span className="text-gray-400 text-sm">{(file.size / 1024).toFixed(0)} KB</span>
                  </div>
                ))}
              </div>
            )}

            {loading && uploadProgress > 0 && (
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Section C - Order Summary */}
          <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 backdrop-blur-xl rounded-3xl border-2 border-yellow-500/30 p-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">💰</span>
              <h2 className="text-2xl font-bold text-white">Order Summary</h2>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Location:</span>
                <span className="text-white font-medium">
                  {formData.village || '—'}, {formData.taluk || '—'}
                </span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Survey Number:</span>
                <span className="text-white font-medium">{formData.survey_number || '—'}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Documents:</span>
                <span className="text-white font-medium">{files.length} file(s)</span>
              </div>
              <div className="border-t border-yellow-500/30 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-yellow-400">Total Cost:</span>
                  <span className="text-3xl font-bold text-yellow-400">₹{orderCost}</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="relative flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 py-4 px-8 rounded-xl hover:from-yellow-500 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105 flex items-center justify-center gap-2 overflow-hidden group"
              >
                {/* Glowing Background Animation */}
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 animate-glow-pulse"></div>
                
                {/* Shine Effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
                
                <span className="relative z-10">
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-900 border-t-transparent"></div>
                      <span>Creating Order...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-2xl animate-bounce">🚀</span>
                      <span>Submit Order</span>
                    </div>
                  )}
                </span>
                
                {/* Corner Glows */}
                {!loading && (
                  <>
                    <div className="absolute top-0 left-0 w-20 h-20 bg-yellow-300 rounded-full blur-xl opacity-50 animate-pulse"></div>
                    <div className="absolute bottom-0 right-0 w-20 h-20 bg-yellow-300 rounded-full blur-xl opacity-50 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/surveyor')}
                disabled={loading}
                className="px-8 py-4 bg-white/10 border-2 border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-8 max-w-md w-full mx-4 border-2 border-green-500/50 shadow-2xl shadow-green-500/20 animate-scale-up text-center">
            <div className="text-6xl mb-4 animate-bounce">✅</div>
            <h2 className="text-3xl font-bold text-white mb-2">Order Created Successfully!</h2>
            <p className="text-gray-400 mb-6">Redirecting to dashboard...</p>
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-yellow-400 border-t-transparent"></div>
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
        @keyframes glow-pulse {
          0%, 100% {
            opacity: 0;
            box-shadow: 0 0 20px rgba(251, 191, 36, 0.3);
          }
          50% {
            opacity: 0.2;
            box-shadow: 0 0 40px rgba(251, 191, 36, 0.6), 0 0 60px rgba(251, 191, 36, 0.4);
          }
        }
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        @keyframes slow-spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-slow-spin {
          animation: slow-spin 120s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default CreateOrder;
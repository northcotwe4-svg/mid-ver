import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, fileAPI } from '../api/api';

// Karnataka Official Government Data - All 31 Districts with Complete Taluks
// Source: Karnataka Government Land Records Portal & Wikipedia (2024)
// Note: Hobli and Village are text input fields for flexibility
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
    applicant_name: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get available options based on selections
  const districts = Object.keys(karnatakaData);
  const taluks = formData.district ? karnatakaData[formData.district] : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset dependent fields when parent changes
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

    try {
      // Create order
      const orderRes = await orderAPI.createOrder({
        land_details: formData,
      });

      // Upload files
      for (const file of files) {
        await fileAPI.uploadReference(orderRes.data.id, file);
      }

      alert('Order created successfully!');
      navigate('/surveyor');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <button
          onClick={() => navigate('/surveyor')}
          className="mb-4 text-blue-600 hover:text-blue-700 flex items-center gap-2"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center gap-4 mb-6">
            <img 
              src="/images/logo.jpg" 
              alt="Northcot Logo" 
              className="h-16 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Order</h1>
              <p className="text-gray-600">Fill in the land details and upload reference documents</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  District *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select District</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taluk *
                </label>
                <select
                  name="taluk"
                  value={formData.taluk}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.district}
                >
                  <option value="">Select Taluk</option>
                  {taluks.map((taluk) => (
                    <option key={taluk} value={taluk}>
                      {taluk}
                    </option>
                  ))}
                </select>
                {!formData.district && (
                  <p className="text-xs text-gray-500 mt-1">Select district first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hobli *
                </label>
                <input
                  type="text"
                  name="hobli"
                  value={formData.hobli}
                  onChange={handleChange}
                  placeholder="Enter Hobli name (e.g., Kasaba, Hebbal)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={!formData.taluk}
                />
                {!formData.taluk && (
                  <p className="text-xs text-gray-500 mt-1">Select taluk first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Village *
                </label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="Enter Village name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={!formData.hobli}
                />
                {!formData.hobli && (
                  <p className="text-xs text-gray-500 mt-1">Enter hobli first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Survey Number *
                </label>
                <input
                  type="text"
                  name="survey_number"
                  value={formData.survey_number}
                  onChange={handleChange}
                  placeholder="e.g., 123/A"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Applicant Name *
                </label>
                <input
                  type="text"
                  name="applicant_name"
                  value={formData.applicant_name}
                  onChange={handleChange}
                  placeholder="e.g., John Doe"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reference Documents
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Upload Tippanis, RR Book, Atlas, or other survey documents
              </p>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {files.length > 0 && (
                <p className="text-sm text-gray-600 mt-2">
                  {files.length} file(s) selected
                </p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? 'Creating...' : 'Create Order'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/surveyor')}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateOrder;

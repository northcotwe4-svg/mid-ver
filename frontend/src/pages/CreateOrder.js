import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, fileAPI } from '../api/api';

// Karnataka administrative data structure
const karnatakaData = {
  'Bangalore Urban': {
    'Bangalore North': {
      'Hebbal': ['Yelahanka', 'Kogilu', 'Vidyaranyapura', 'Jakkur'],
      'Dasarahalli': ['Hesaraghatta', 'Peenya', 'Jalahalli'],
    },
    'Bangalore South': {
      'Anekal': ['Jigani', 'Sarjapur', 'Attibele'],
      'Bangalore South': ['Bannerghatta', 'Gottigere', 'Hulimavu'],
    },
  },
  'Bangalore Rural': {
    'Devanahalli': {
      'Devanahalli': ['Devanahalli Town', 'Anugondanahalli', 'Bettahalsur'],
      'Hoskote': ['Hoskote', 'Sulibele', 'Jadigenahalli'],
    },
    'Doddaballapura': {
      'Doddaballapura': ['Doddaballapura Town', 'Tubugere', 'Nandi'],
    },
  },
  'Mysuru': {
    'Mysuru': {
      'Mysuru City': ['Chamundi Hill', 'Vijayanagar', 'Kuvempunagar'],
      'K.R. Nagar': ['K.R. Nagar Town', 'Sinduvalli', 'Hadinaru'],
    },
    'Nanjangud': {
      'Nanjangud': ['Nanjangud Town', 'Hullahalli', 'Vajamangala'],
    },
  },
  'Mangaluru': {
    'Mangaluru': {
      'Mangaluru City': ['Kankanady', 'Surathkal', 'Ullal'],
      'Bantwal': ['Bantwal Town', 'Vittal', 'Panemangalore'],
    },
  },
  'Hubballi-Dharwad': {
    'Hubballi': {
      'Hubballi City': ['Unkal', 'Vidyanagar', 'Rayapur'],
    },
    'Dharwad': {
      'Dharwad': ['Dharwad Town', 'Amminbhavi', 'Navalur'],
    },
  },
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
  const taluks = formData.district ? Object.keys(karnatakaData[formData.district]) : [];
  const hoblis = formData.district && formData.taluk ? Object.keys(karnatakaData[formData.district][formData.taluk]) : [];
  const villages = formData.district && formData.taluk && formData.hobli ? karnatakaData[formData.district][formData.taluk][formData.hobli] : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset dependent fields when parent changes
    if (name === 'district') {
      setFormData({ ...formData, district: value, taluk: '', hobli: '', village: '' });
    } else if (name === 'taluk') {
      setFormData({ ...formData, taluk: value, hobli: '', village: '' });
    } else if (name === 'hobli') {
      setFormData({ ...formData, hobli: value, village: '' });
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
                <select
                  name="hobli"
                  value={formData.hobli}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.taluk}
                >
                  <option value="">Select Hobli</option>
                  {hoblis.map((hobli) => (
                    <option key={hobli} value={hobli}>
                      {hobli}
                    </option>
                  ))}
                </select>
                {!formData.taluk && (
                  <p className="text-xs text-gray-500 mt-1">Select taluk first</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Village *
                </label>
                <select
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!formData.hobli}
                >
                  <option value="">Select Village</option>
                  {villages.map((village) => (
                    <option key={village} value={village}>
                      {village}
                    </option>
                  ))}
                </select>
                {!formData.hobli && (
                  <p className="text-xs text-gray-500 mt-1">Select hobli first</p>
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

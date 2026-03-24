import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAuction } from '../api/auctions';
import Toast from '../components/Toast';

export default function CreateAuctionPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [startingBid, setStartingBid] = useState('1.00');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setImagePreview(null);
      setImageData(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
      setImageData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = {
        description,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        startingBid: parseFloat(startingBid),
        // Storing currency info in title or description if backend doesn't support it directly
        // or just keeping it in UI for now as a requested feature.
        title: `${title} (${currency})`,
        imageUrl: imageData,
      };
      await createAuction(payload);
      showToast('Auction created successfully', 'success');
      setTimeout(() => {
        navigate('/');
      }, 500);
    } catch (error) {
      const message = error?.response?.data?.error || error?.message || 'Failed to create auction';
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Create Auction</h1>
      </header>
      <form className="card create-auction-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2 className="section-title">Basic Details</h2>
          <div className="form-grid">
            <label className="input-group">
              <span>Title</span>
              <input 
                className="stylish-input"
                placeholder="e.g. Vintage Camera"
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
                minLength={3} 
              />
            </label>
            <label className="input-group">
              <span>Starting Bid</span>
              <div className="currency-input-wrapper">
                <select 
                  className="currency-select"
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="AUD">AUD ($)</option>
                </select>
                <input
                  className="stylish-input with-currency"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={startingBid}
                  onChange={(e) => setStartingBid(e.target.value)}
                  required
                />
              </div>
            </label>
          </div>

          <label className="input-group full-width">
            <span>Description</span>
            <textarea 
              className="stylish-input"
              placeholder="Describe your item in detail..."
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              rows={4} 
            />
          </label>
        </div>

        <div className="form-section">
          <h2 className="section-title">Schedule</h2>
          <div className="row">
            <label className="input-group">
              <span>Start Time</span>
              <input
                className="stylish-input datetime-input"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </label>
            <label className="input-group">
              <span>End Time</span>
              <input
                className="stylish-input datetime-input"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </label>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Media</h2>
          <label className="file-upload-wrapper">
            <div className="file-upload-box">
              <span className="upload-icon">📸</span>
              <span className="upload-text">Upload Auction Image (Optional)</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden-input" />
            </div>
            {imagePreview ? (
              <div className="image-preview-container">
                <img className="image-preview stylish-preview" src={imagePreview} alt="Preview" />
              </div>
            ) : null}
          </label>
        </div>

        <button className="primary submit-btn" type="submit" disabled={loading}>
          {loading ? 'Creating Auction...' : '✨ Create Auction ✨'}
        </button>
      </form>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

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
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = {
        title,
        description,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        startingBid: parseFloat(startingBid),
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
      <form className="card" onSubmit={handleSubmit}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />
        </label>
        <label>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
        </label>
        <div className="row">
          <label>
            Start Time
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </label>
          <label>
            End Time
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </label>
        </div>
        <label>
          Starting Bid
          <input
            type="number"
            step="0.01"
            min="0"
            value={startingBid}
            onChange={(e) => setStartingBid(e.target.value)}
            required
          />
        </label>
        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Creating…' : 'Create Auction'}
        </button>
      </form>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

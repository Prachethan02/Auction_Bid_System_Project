import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const extractCurrency = (title) => {
  const match = title?.match(/\((USD|EUR|GBP|INR|JPY|AUD)\)$/i);
  if (match) {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', AUD: 'A$' };
    return symbols[match[1].toUpperCase()] || '$';
  }
  return '$';
};

export default function MyAuctionsPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchAuctions();
        if (cancelled) return;
        setAuctions(data);
      } catch (error) {
        const message = error?.response?.data?.error || error?.message || 'Failed to load auctions';
        setToast({ message, type: 'error' });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const myAuctions = auctions.filter((auction) => auction.createdBy === user);

  const renderStatus = (auction) => {
    const now = dayjs();
    const end = dayjs(auction.endTime);
    if (now.isAfter(end)) return 'Closed';
    if (now.isBefore(dayjs(auction.startTime))) return 'Upcoming';
    return 'Live';
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>My Auctions</h1>
      </header>
      {loading ? (
        <div className="loader">Loading your auctions…</div>
      ) : myAuctions.length === 0 ? (
        <div className="empty-state">You haven’t created any auctions yet.</div>
      ) : (
        <div className="grid">
          {myAuctions.map((auction) => (
            <div key={auction.id} className="auction-card">
              {auction.imageUrl ? <img className="auction-thumb" src={auction.imageUrl} alt={auction.title} /> : null}
              <div className="auction-header">
                <h3>{auction.title}</h3>
                <span className={`auction-badge ${renderStatus(auction).toLowerCase()}`}>
                  {renderStatus(auction)}
                </span>
              </div>
              <div className="auction-meta">
                <div>
                  <strong>Current</strong>
                  <div className="auction-value">{extractCurrency(auction.title)}{auction.currentBid?.toFixed(2)}</div>
                </div>
                <div>
                  <strong>Ends</strong>
                  <div className="auction-value">{dayjs(auction.endTime).format('MMM D, YYYY')}</div>
                </div>
              </div>
              <button className="secondary" onClick={() => navigate(`/auction/${auction.id}`)}>
                View
              </button>
            </div>
          ))}
        </div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

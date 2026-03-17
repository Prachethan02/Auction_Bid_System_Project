import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';

export default function DashboardPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchAuctions();
        if (!cancelled) {
          setAuctions(data);
        }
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

  const renderAuction = (auction) => {
    const now = new Date();
    const endsAt = new Date(auction.endTime);
    const isEnded = now > endsAt;
    const countdown = Math.max(0, endsAt - now);
    const seconds = Math.floor(countdown / 1000) % 60;
    const minutes = Math.floor(countdown / 1000 / 60) % 60;
    const hours = Math.floor(countdown / 1000 / 60 / 60);

    return (
      <div key={auction.id} className="auction-card">
        <div className="auction-header">
          <h3>{auction.title}</h3>
          <span className="auction-badge">{isEnded ? 'Ended' : 'Live'}</span>
        </div>
        <p className="auction-desc">{auction.description}</p>
        <div className="auction-meta">
          <div>
            <strong>Current bid</strong>
            <div className="auction-value">${auction.currentBid?.toFixed(2)}</div>
          </div>
          <div>
            <strong>Ends in</strong>
            <div className="auction-value">
              {isEnded ? '—' : `${hours}h ${minutes}m ${seconds}s`}
            </div>
          </div>
        </div>
        <button className="primary" onClick={() => navigate(`/auction/${auction.id}`)}>
          Join Auction
        </button>
      </div>
    );
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Live Auctions</h1>
      </header>
      {loading ? (
        <div className="loader">Loading auctions…</div>
      ) : auctions.length === 0 ? (
        <div className="empty-state">No auctions yet. Create one to get started.</div>
      ) : (
        <div className="grid">{auctions.map(renderAuction)}</div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

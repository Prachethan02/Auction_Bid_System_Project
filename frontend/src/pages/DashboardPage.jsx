import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

const extractCurrency = (title) => {
  const match = title?.match(/\((USD|EUR|GBP|INR|JPY|AUD)\)$/i);
  if (match) {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', AUD: 'A$' };
    return symbols[match[1].toUpperCase()] || '$';
  }
  return '$';
};

export default function DashboardPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('live');
  const navigate = useNavigate();

  const loadAuctions = async () => {
    setLoading(true);
    try {
      const data = await fetchAuctions(search, 'endTime', 'asc');
      setAuctions(data);
    } catch (error) {
      const message = error?.response?.data?.error || error?.message || 'Failed to load auctions';
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchAuctions(search, 'endTime', 'asc');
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
  }, [search]);

  const now = new Date();

  const filteredAuctions = auctions.filter((auction) => {
    const endsAt = new Date(auction.endTime);
    const startsAt = new Date(auction.startTime);
    const isLive = now >= startsAt && now <= endsAt;
    const isEnded = now > endsAt;
    const isUpcoming = now < startsAt;

    if (filter === 'live') return isLive;
    if (filter === 'ended') return isEnded;
    if (filter === 'upcoming') return isUpcoming;
    return true;
  });

  const renderAuction = (auction) => {
    const endsAt = new Date(auction.endTime);
    const startsAt = new Date(auction.startTime);
    const isEnded = now > endsAt;
    const isLive = now >= startsAt && now <= endsAt;
    const isUpcoming = now < startsAt;
    const countdown = Math.max(0, endsAt - now);
    const seconds = Math.floor(countdown / 1000) % 60;
    const minutes = Math.floor(countdown / 1000 / 60) % 60;
    const hours = Math.floor(countdown / 1000 / 60 / 60);

    return (
      <div key={auction.id} className="auction-card">
        {auction.imageUrl ? <img className="auction-thumb" src={auction.imageUrl} alt={auction.title} /> : null}
        <div className="auction-header">
          <h3>{auction.title}</h3>
          <span className={`auction-badge ${isEnded ? 'ended' : isLive ? 'live' : 'upcoming'}`}>
            {isEnded ? 'Ended' : isLive ? 'Live' : 'Upcoming'}
          </span>
        </div>
        <p className="auction-desc">{auction.description}</p>
        <div className="auction-meta">
          <div>
            <strong>Current bid</strong>
            <div className="auction-value">{extractCurrency(auction.title)}{auction.currentBid?.toFixed(2)}</div>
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
        <h1>Auctions</h1>
      </header>

      <div className="filters">
        <div className="filter-group">
          <input
            type="search"
            placeholder="Search auctions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="secondary" onClick={loadAuctions} disabled={loading}>
            Refresh
          </button>
        </div>
        <div className="filter-group">
          <label>
            Status
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="live">Live</option>
              <option value="upcoming">Upcoming</option>
              <option value="ended">Ended</option>
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="loader">Loading auctions…</div>
      ) : filteredAuctions.length === 0 ? (
        <div className="empty-state">No auctions match your filters.</div>
      ) : (
        <div className="grid">{filteredAuctions.map(renderAuction)}</div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

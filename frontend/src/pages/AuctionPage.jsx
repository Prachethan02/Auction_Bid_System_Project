import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import { fetchAuctionById } from '../api/auctions';
import { fetchBids, placeBid } from '../api/bids';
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

export default function AuctionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [newBid, setNewBid] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [toast, setToast] = useState(null);
  const stompRef = useRef(null);

  const endTime = useMemo(() => (auction ? dayjs(auction.endTime) : null), [auction]);
  const [now, setNow] = useState(dayjs());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(dayjs());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [auctionData, bidData] = await Promise.all([fetchAuctionById(id), fetchBids(id)]);
        if (cancelled) return;
        setAuction(auctionData);
        setBids(bidData);
      } catch (error) {
        const message = error?.response?.data?.error || error?.message || 'Failed to load auction';
        showToast(message, 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 5000,
    });

    client.onConnect = () => {
      client.subscribe(`/topic/auctions/${id}`, (message) => {
        try {
          const payload = JSON.parse(message.body);
          setAuction((prev) => (prev ? { ...prev, currentBid: payload.amount } : prev));
          setBids((prev) => [...prev, { id: Date.now(), amount: payload.amount, bidder: payload.bidder, createdAt: payload.timestamp }]);
        } catch (e) {
          console.warn('Invalid payload', e);
        }
      });
    };

    client.activate();
    stompRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [id]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleBidSubmit = async (event) => {
    event.preventDefault();
    if (!newBid) {
      showToast('Enter a bid amount', 'error');
      return;
    }
    const amount = parseFloat(newBid);
    if (isNaN(amount) || amount <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }
    setPlacing(true);
    try {
      await placeBid(parseInt(id, 10), amount);
      setNewBid('');
      showToast('Bid placed successfully', 'success');
      const updatedBids = await fetchBids(id);
      setBids(updatedBids);
    } catch (error) {
      const message = error?.response?.data?.error || error?.message || 'Failed to place bid';
      showToast(message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  const isEnded = auction && now.isAfter(endTime);

  return (
    <div className="page">
      <header className="page-header">
        <button className="link-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>{auction?.title || 'Auction'}</h1>
      </header>

      {loading ? (
        <div className="loader">Loading auction...</div>
      ) : auction ? (
        <div className="auction-room">
          <section className="auction-overview">
            {auction.imageUrl ? <img className="auction-thumb" src={auction.imageUrl} alt={auction.title} /> : null}
            <div className="auction-info">
              <p>{auction.description}</p>
              <div className="auction-details">
                <div>
                  <strong>Current bid</strong>
                  <div className="auction-value">{extractCurrency(auction.title)}{auction.currentBid?.toFixed(2)}</div>
                </div>
                <div>
                  <strong>Ends</strong>
                  <div className="auction-value">
                    {isEnded
                      ? 'Ended'
                      : `${endTime.diff(now, 'hour')}h ${endTime.diff(now, 'minute') % 60}m ${endTime.diff(now, 'second') % 60}s`}
                  </div>
                </div>
              </div>
              {isEnded && (
                <div className="winner-alert" style={{ marginTop: '16px', padding: '16px', borderRadius: '12px', background: '#ecfdf5', border: '1px solid #10b981', color: '#065f46' }}>
                  <h3 style={{ margin: '0 0 8px 0' }}>🎉 Auction Ended</h3>
                  {bids.length > 0 ? (
                    <p style={{ margin: 0 }}>
                   Winner: <strong>{bids.reduce((max, bid) => bid.amount > max.amount ? bid : max, bids[0]).bidder}</strong> with a bid of <strong>{extractCurrency(auction.title)}{auction.currentBid?.toFixed(2)}</strong>!
                    </p>
                  ) : (
                    <p style={{ margin: 0 }}>No bids were placed. Item remained unsold.</p>
                  )}
                </div>
              )}
            </div>
            <form className="bid-form" onSubmit={handleBidSubmit}>
              <label>
                Your bid
                <input
                  type="number"
                  step="0.01"
                  min={auction?.currentBid ? auction.currentBid + 0.01 : 0.01}
                  placeholder={auction?.currentBid ? `> ${auction.currentBid.toFixed(2)}` : '0.00'}
                  value={newBid}
                  onChange={(e) => setNewBid(e.target.value)}
                  disabled={isEnded}
                />
              </label>
              <button className="primary" type="submit" disabled={placing || isEnded}>
                {placing ? 'Placing…' : isEnded ? 'Auction ended' : 'Place Bid'}
              </button>
            </form>
          </section>
          <section className="bid-history">
            <h2>Bid History</h2>
            {bids.length === 0 ? (
              <p className="empty-state">No bids yet. Be the first one.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Bidder</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bids
                    .slice()
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .map((bid) => (
                      <tr key={bid.id}>
                        <td>{dayjs(bid.createdAt).format('MMM D, YYYY HH:mm:ss')}</td>
                        <td>{bid.bidder}</td>
                        <td>${bid.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      ) : (
        <div className="empty-state">Auction not found.</div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

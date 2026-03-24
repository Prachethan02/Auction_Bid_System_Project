import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

export default function MyBidsPage() {
  const { user } = useContext(AuthContext);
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
        const message = error?.response?.data?.error || error?.message || 'Failed to load bids';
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

  const bids = useMemo(() => {
    if (!user) return [];
    const list = [];
    auctions.forEach((auction) => {
      const matching = (auction.bids || []).filter((b) => b.bidder === user);
      matching.forEach((bid) => {
        list.push({
          auctionId: auction.id,
          auctionTitle: auction.title,
          amount: bid.amount,
          createdAt: bid.createdAt,
          status:
            auction.currentBid === bid.amount
              ? auction.endTime && dayjs().isAfter(dayjs(auction.endTime))
                ? 'Won'
                : 'Winning'
              : 'Outbid',
        });
      });
    });
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [auctions, user]);

  return (
    <div className="page">
      <header className="page-header">
        <h1>My Bids</h1>
      </header>
      {loading ? (
        <div className="loader">Loading bids…</div>
      ) : bids.length === 0 ? (
        <div className="empty-state">You haven’t placed any bids yet.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Auction</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((bid, idx) => (
                <tr key={`${bid.auctionId}-${bid.createdAt}-${idx}`}>
                  <td>{dayjs(bid.createdAt).format('MMM D, YYYY HH:mm')}</td>
                  <td>{bid.auctionTitle}</td>
                  <td>${bid.amount.toFixed(2)}</td>
                  <td className={`status-badge status-${bid.status.toLowerCase()}`}>{bid.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

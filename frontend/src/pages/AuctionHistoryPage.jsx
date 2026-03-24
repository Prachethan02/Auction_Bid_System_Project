import React, { useEffect, useState } from 'react';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

export default function AuctionHistoryPage() {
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
        const message = error?.response?.data?.error || error?.message || 'Failed to load history';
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

  const finished = auctions
    .filter((auction) => dayjs().isAfter(dayjs(auction.endTime)))
    .sort((a, b) => new Date(b.endTime) - new Date(a.endTime));

  const findWinner = (auction) => {
    if (!auction.bids || auction.bids.length === 0) return null;
    const highest = [...auction.bids].sort((a, b) => b.amount - a.amount)[0];
    return highest?.bidder;
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Auction History</h1>
      </header>
      {loading ? (
        <div className="loader">Loading history…</div>
      ) : finished.length === 0 ? (
        <div className="empty-state">No completed auctions yet.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Auction</th>
                <th>Ended</th>
                <th>Final Price</th>
                <th>Winner</th>
              </tr>
            </thead>
            <tbody>
              {finished.map((auction) => (
                <tr key={auction.id}>
                  <td>{auction.title}</td>
                  <td>{dayjs(auction.endTime).format('MMM D, YYYY')}</td>
                  <td>${auction.currentBid?.toFixed(2)}</td>
                  <td>{findWinner(auction) || '—'}</td>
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

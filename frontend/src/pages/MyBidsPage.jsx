import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import AuctionCard from '../components/AuctionCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';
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
        const auctionArray = Array.isArray(data) ? data : [];
        setAuctions(auctionArray);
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
    const auctionArray = Array.isArray(auctions) ? auctions : [];
    auctionArray.forEach((auction) => {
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bids</h1>
        <p className="text-gray-600">Track all your bidding activity and auction status</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : bids.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No bids yet</h3>
          <p className="text-gray-600 mb-6">You haven't placed any bids on auctions yet.</p>
          <Button onClick={() => window.location.href = '/'}>
            Browse Auctions
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-soft border border-gray-200 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Auction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bids.map((bid, index) => (
                  <motion.tr
                    key={`${bid.auctionId}-${bid.createdAt}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {dayjs(bid.createdAt).format('MMM DD, YYYY HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => (window.location.href = `/auction/${bid.auctionId}`)}
                        className="text-primary-600 hover:text-primary-900 font-medium text-sm"
                      >
                        {bid.auctionTitle}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${bid.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          bid.status === 'Won'
                            ? 'bg-success-100 text-success-800'
                            : bid.status === 'Winning'
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-warning-100 text-warning-800'
                        }`}
                      >
                        {bid.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </motion.div>
  );
}

import React, { useEffect, useState } from 'react';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import AuctionCard from '../components/AuctionCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';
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
        const auctionArray = Array.isArray(data) ? data : [];
        setAuctions(auctionArray);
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

  const endedAuctions = (Array.isArray(auctions) ? auctions : []).filter(
    (auction) => dayjs().isAfter(dayjs(auction.endTime))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Auction History</h1>
        <p className="text-gray-600">Browse past auctions and their results</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : endedAuctions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">📜</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No auction history yet</h3>
          <p className="text-gray-600 mb-6">No auctions have ended yet.</p>
          <Button onClick={() => window.location.href = '/'}>
            Browse Active Auctions
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {endedAuctions.map((auction, index) => (
            <motion.div
              key={auction.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <AuctionCard auction={auction} />
            </motion.div>
          ))}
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

import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { fetchAuctions } from '../api/auctions';
import Toast from '../components/Toast';
import { useNavigate } from 'react-router-dom';
import AuctionCard from '../components/AuctionCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';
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
        const auctionArray = Array.isArray(data) ? data : [];
        setAuctions(auctionArray);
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

  const myAuctions = (Array.isArray(auctions) ? auctions : []).filter((auction) => auction.createdBy === user);

  const renderStatus = (auction) => {
    const now = dayjs();
    const end = dayjs(auction.endTime);
    if (now.isAfter(end)) return 'Closed';
    if (now.isBefore(dayjs(auction.startTime))) return 'Upcoming';
    return 'Live';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Auctions</h1>
        <p className="text-gray-600">Manage and track all auctions you've created</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : myAuctions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">🏪</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No auctions created</h3>
          <p className="text-gray-600 mb-6">You haven't created any auctions yet.</p>
          <Button onClick={() => navigate('/create')}>
            Create Your First Auction
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {myAuctions.map((auction, index) => (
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

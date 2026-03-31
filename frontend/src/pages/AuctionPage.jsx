import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import { fetchAuctionById } from '../api/auctions';
import { fetchBids, placeBid } from '../api/bids';
import Toast from '../components/Toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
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
          showToast('New bid placed!', 'success');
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
    if (auction && amount <= auction.currentBid) {
      showToast('Bid must be higher than current bid', 'error');
      return;
    }
    
    setPlacing(true);
    try {
      await placeBid(parseInt(id, 10), amount);
      setNewBid('');
      showToast('Bid placed successfully!', 'success');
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
  const isLive = auction && now.isAfter(dayjs(auction.startTime)) && !isEnded;

  const formatCountdown = () => {
    if (!endTime || isEnded) return 'Ended';
    
    const diff = endTime.diff(now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    return `${minutes}m ${seconds}s`;
  };

  const getCurrentBidder = () => {
    if (bids.length === 0) return 'No bids yet';
    const highestBid = bids.reduce((max, bid) => bid.amount > max.amount ? bid : max, bids[0]);
    return highestBid.bidder;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardBody className="text-center py-12">
            <div className="text-6xl mb-4">😞</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Auction not found</h3>
            <p className="text-gray-600 mb-6">The auction you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/')}>Back to Dashboard</Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white shadow-soft border-b border-gray-100 sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              icon="←"
            >
              Back
            </Button>
            <div className="flex items-center space-x-4">
              <Badge variant={isEnded ? 'default' : isLive ? 'success' : 'warning'}>
                {isEnded ? 'Ended' : isLive ? 'Live' : 'Upcoming'}
              </Badge>
              {isLive && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-red-600">LIVE</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Auction Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Image */}
            <Card>
              {auction.imageUrl ? (
                <div className="aspect-w-16 aspect-h-9">
                  <img
                    src={auction.imageUrl}
                    alt={auction.title}
                    className="w-full h-64 lg:h-96 object-cover rounded-t-2xl"
                  />
                </div>
              ) : (
                <div className="w-full h-64 lg:h-96 bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-2xl flex items-center justify-center">
                  <div className="text-gray-400 text-6xl">🎨</div>
                </div>
              )}
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{auction.title}</h1>
                    <p className="text-gray-600 leading-relaxed">{auction.description}</p>
                  </div>

                  {/* Auction Info */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-500 uppercase tracking-wide mb-1">Current Bid</div>
                      <div className="text-2xl font-bold text-primary-600">
                        {extractCurrency(auction.title)}
                        {auction.currentBid?.toFixed(2) || '0.00'}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        by {getCurrentBidder()}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-500 uppercase tracking-wide mb-1">
                        {isEnded ? 'Ended' : 'Ends In'}
                      </div>
                      <div className={`text-2xl font-bold ${isEnded ? 'text-gray-400' : 'text-warning-600'}`}>
                        {formatCountdown()}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {endTime && endTime.format('MMM D, YYYY HH:mm')}
                      </div>
                    </div>
                  </div>

                  {/* Winner Announcement */}
                  {isEnded && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-success-50 border border-success-200 rounded-lg p-6"
                    >
                      <div className="text-center">
                        <div className="text-4xl mb-2">🎉</div>
                        <h3 className="text-lg font-semibold text-success-800 mb-2">Auction Ended!</h3>
                        {bids.length > 0 ? (
                          <div>
                            <p className="text-success-700">
                              Winner: <span className="font-bold">{getCurrentBidder()}</span>
                            </p>
                            <p className="text-success-700 mt-1">
                              Final bid: <span className="font-bold">
                                {extractCurrency(auction.title)}{auction.currentBid?.toFixed(2)}
                              </span>
                            </p>
                          </div>
                        ) : (
                          <p className="text-success-700">No bids were placed. Item remained unsold.</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* Bid Form */}
            {!isEnded && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-bold text-gray-900">Place Your Bid</h2>
                </CardHeader>
                <CardBody>
                  <form onSubmit={handleBidSubmit} className="space-y-4">
                    <Input
                      label="Your Bid Amount"
                      type="number"
                      step="0.01"
                      min={auction?.currentBid ? auction.currentBid + 0.01 : 0.01}
                      placeholder={auction?.currentBid ? `> ${auction.currentBid.toFixed(2)}` : '0.00'}
                      value={newBid}
                      onChange={(e) => setNewBid(e.target.value)}
                      helperText={`Minimum bid: ${extractCurrency(auction.title)}${(auction?.currentBid || 0) + 0.01}`}
                      icon="💰"
                    />
                    <Button
                      type="submit"
                      disabled={placing || isEnded}
                      loading={placing}
                      className="w-full"
                      size="lg"
                    >
                      {placing ? 'Placing Bid...' : 'Place Bid'}
                    </Button>
                  </form>
                </CardBody>
              </Card>
            )}
          </motion.div>

          {/* Bid History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <Card className="sticky top-24">
              <CardHeader>
                <h2 className="text-xl font-bold text-gray-900">Bid History</h2>
                <Badge variant="secondary">{bids.length} bids</Badge>
              </CardHeader>
              <CardBody>
                <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                  <AnimatePresence>
                    {bids.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="text-4xl mb-2">🤝</div>
                        <p className="text-gray-500">No bids yet. Be the first!</p>
                      </div>
                    ) : (
                      bids
                        .slice()
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .map((bid, index) => (
                          <motion.div
                            key={bid.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={`flex items-center justify-between p-3 rounded-lg ${
                              index === 0 ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold">
                                {bid.bidder?.charAt(0)?.toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{bid.bidder}</div>
                                <div className="text-xs text-gray-500">
                                  {dayjs(bid.createdAt).format('MMM D, HH:mm')}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-primary-600">
                                {extractCurrency(auction.title)}{bid.amount.toFixed(2)}
                              </div>
                              {index === 0 && (
                                <Badge variant="success" size="sm">Leading</Badge>
                              )}
                            </div>
                          </motion.div>
                        ))
                    )}
                  </AnimatePresence>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchAuctions } from '../api/auctions';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';
import AuctionCard from '../components/AuctionCard';
import StatsCard from '../components/StatsCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function DashboardPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('live');
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  // Real stats data calculated from API
  const [stats, setStats] = useState({
    totalAuctions: 0,
    activeAuctions: 0,
    myBids: 0,
    totalValue: 0,
  });

  // Calculate real bids count for the current user
  const calculateMyBidsCount = (auctionData, currentUser) => {
    if (!currentUser) return 0;
    
    const auctionArray = Array.isArray(auctionData) ? auctionData : [];
    let bidCount = 0;
    
    auctionArray.forEach(auction => {
      if (auction.bids) {
        const userBids = auction.bids.filter(bid => bid.bidder === currentUser);
        bidCount += userBids.length;
      }
    });
    
    return bidCount;
  };

  const loadAuctions = async () => {
    setLoading(true);
    try {
      const data = await fetchAuctions(search, 'endTime', 'asc');
      setAuctions(data);
      
      // Update stats based on fetched data
      const now = new Date();
      const auctionArray = Array.isArray(data) ? data : [];
      const active = auctionArray.filter(a => {
        const startsAt = new Date(a.startTime);
        const endsAt = new Date(a.endTime);
        return now >= startsAt && now <= endsAt;
      });
      
      setStats({
        totalAuctions: auctionArray.length,
        activeAuctions: active.length,
        myBids: calculateMyBidsCount(data, user),
        totalValue: auctionArray.reduce((sum, a) => sum + (a.currentBid || 0), 0),
      });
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
          
          // Update stats
          const now = new Date();
          const auctionArray = Array.isArray(data) ? data : [];
          const active = auctionArray.filter(a => {
            const startsAt = new Date(a.startTime);
            const endsAt = new Date(a.endTime);
            return now >= startsAt && now <= endsAt;
          });
          
          setStats({
            totalAuctions: auctionArray.length,
            activeAuctions: active.length,
            myBids: calculateMyBidsCount(data, user),
            totalValue: auctionArray.reduce((sum, a) => sum + (a.currentBid || 0), 0),
          });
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

  const filteredAuctions = (Array.isArray(auctions) ? auctions : []).filter((auction) => {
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

  const filterOptions = [
    { value: 'all', label: 'All Auctions', count: auctions.length },
    { value: 'live', label: 'Live Now', count: filteredAuctions.filter(a => {
      const startsAt = new Date(a.startTime);
      const endsAt = new Date(a.endTime);
      return now >= startsAt && now <= endsAt;
    }).length },
    { value: 'upcoming', label: 'Upcoming', count: filteredAuctions.filter(a => now < new Date(a.startTime)).length },
    { value: 'ended', label: 'Ended', count: filteredAuctions.filter(a => now > new Date(a.endTime)).length },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Auction Dashboard</h1>
          <p className="text-gray-600 mt-1">Discover and participate in live auctions</p>
        </div>
        <Button onClick={() => navigate('/create')} icon="➕">
          Create Auction
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatsCard
          title="Total Auctions"
          value={stats.totalAuctions}
          change={12}
          icon="🏪"
          color="primary"
          loading={loading}
        />
        <StatsCard
          title="Live Now"
          value={stats.activeAuctions}
          change={8}
          icon="🔴"
          color="success"
          loading={loading}
        />
        <StatsCard
          title="My Bids"
          value={stats.myBids}
          change={-3}
          icon="💰"
          color="warning"
          loading={loading}
        />
        <StatsCard
          title="Total Value"
          value={`$${stats.totalValue.toFixed(0)}`}
          change={24}
          icon="📈"
          color="primary"
          loading={loading}
        />
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-soft p-6"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search auctions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  filter === option.value
                    ? 'bg-primary-500 text-white shadow-medium'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option.label}
                <Badge variant={filter === option.value ? 'default' : 'secondary'} size="sm" className="ml-2">
                  {option.count}
                </Badge>
              </button>
            ))}
          </div>
          <Button variant="ghost" onClick={loadAuctions} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : '🔄'}
          </Button>
        </div>
      </motion.div>

      {/* Auctions Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card">
                <Skeleton variant="card" />
                <div className="p-6 space-y-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                  <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No auctions found</h3>
            <p className="text-gray-600 mb-6">
              {search ? 'Try adjusting your search terms' : 'No auctions match your current filters'}
            </p>
            {search && (
              <Button onClick={() => setSearch('')}>
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAuctions.map((auction, index) => (
              <AuctionCard key={auction.id} auction={auction} index={index} />
            ))}
          </div>
        )}
      </motion.div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

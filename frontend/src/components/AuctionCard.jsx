import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Badge from './ui/Badge';
import dayjs from 'dayjs';

const AuctionCard = ({ auction, index }) => {
  const navigate = useNavigate();
  const now = new Date();
  
  const endsAt = new Date(auction.endTime);
  const startsAt = new Date(auction.startTime);
  const isEnded = now > endsAt;
  const isLive = now >= startsAt && now <= endsAt;
  const isUpcoming = now < startsAt;
  
  const countdown = Math.max(0, endsAt - now);
  const days = Math.floor(countdown / (1000 * 60 * 60 * 24));
  const hours = Math.floor((countdown % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((countdown % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((countdown % (1000 * 60)) / 1000);

  const extractCurrency = (title) => {
    const match = title?.match(/\((USD|EUR|GBP|INR|JPY|AUD)\)$/i);
    if (match) {
      const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', AUD: 'A$' };
      return symbols[match[1].toUpperCase()] || '$';
    }
    return '$';
  };

  const formatCountdown = () => {
    if (isEnded) return 'Ended';
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m ${seconds}s`;
  };

  const getStatusBadge = () => {
    if (isEnded) return { variant: 'default', text: 'Ended' };
    if (isLive) return { variant: 'success', text: 'Live' };
    return { variant: 'warning', text: 'Upcoming' };
  };

  const status = getStatusBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="card-hover cursor-pointer group"
      onClick={() => navigate(`/auction/${auction.id}`)}
    >
      {/* Image */}
      <div className="relative overflow-hidden rounded-t-2xl">
        {auction.imageUrl ? (
          <div className="aspect-w-16 aspect-h-9 bg-gray-100">
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <div className="text-gray-400 text-4xl">🎨</div>
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-4 right-4">
          <Badge variant={status.variant} size="sm">
            {status.text}
          </Badge>
        </div>

        {/* Live indicator */}
        {isLive && (
          <div className="absolute top-4 left-4 flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-white bg-red-500 px-2 py-1 rounded-full">
              LIVE
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {auction.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {auction.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Current Bid</div>
            <div className="text-xl font-bold text-primary-600">
              {extractCurrency(auction.title)}
              {auction.currentBid?.toFixed(2) || '0.00'}
            </div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              {isEnded ? 'Ended' : 'Ends In'}
            </div>
            <div className={`text-xl font-bold ${isEnded ? 'text-gray-400' : 'text-warning-600'}`}>
              {formatCountdown()}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium">
              {auction.createdBy?.charAt(0)?.toUpperCase()}
            </div>
            <span>{auction.createdBy}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/auction/${auction.id}`);
            }}
            className="btn-primary text-sm px-4 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            {isEnded ? 'View Details' : 'Join Auction'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default AuctionCard;

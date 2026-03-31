import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardBody } from './ui/Card';

const StatsCard = ({ title, value, change, icon, color = 'primary', loading = false }) => {
  const colorClasses = {
    primary: {
      bg: 'bg-primary-50',
      text: 'text-primary-600',
      icon: 'bg-primary-100 text-primary-600',
    },
    success: {
      bg: 'bg-success-50',
      text: 'text-success-600',
      icon: 'bg-success-100 text-success-600',
    },
    danger: {
      bg: 'bg-danger-50',
      text: 'text-danger-600',
      icon: 'bg-danger-100 text-danger-600',
    },
    warning: {
      bg: 'bg-warning-50',
      text: 'text-warning-600',
      icon: 'bg-warning-100 text-warning-600',
    },
  };

  const colors = colorClasses[color];

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16"></div>
            </div>
            <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="hover:shadow-large transition-shadow duration-300">
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              {change && (
                <div className="flex items-center mt-2">
                  <span className={`text-sm font-medium ${colors.text}`}>
                    {change > 0 ? '+' : ''}{change}%
                  </span>
                  <span className="text-xs text-gray-500 ml-1">from last week</span>
                </div>
              )}
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colors.icon}`}>
              <span className="text-xl">{icon}</span>
            </div>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
};

export default StatsCard;

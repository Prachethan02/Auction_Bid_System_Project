import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Toast({ message, type = 'info', onClose }) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onClose?.();
    }, 4000);
    return () => clearTimeout(timeout);
  }, [onClose]);

  const typeStyles = {
    success: 'bg-success-500 text-white',
    error: 'bg-danger-500 text-white',
    warning: 'bg-warning-500 text-white',
    info: 'bg-info-500 text-white',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className={`fixed top-4 right-4 z-50 max-w-sm p-4 rounded-lg shadow-lg ${typeStyles[type]} flex items-center justify-between`}
        role="status"
      >
        <div className="flex items-center">
          {type === 'success' && <span className="mr-2">✅</span>}
          {type === 'error' && <span className="mr-2">❌</span>}
          {type === 'warning' && <span className="mr-2">⚠️</span>}
          {type === 'info' && <span className="mr-2">ℹ️</span>}
          <span className="font-medium">{message}</span>
        </div>
        <button
          className="ml-4 text-white hover:text-gray-200 transition-colors"
          onClick={onClose}
        >
          ×
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

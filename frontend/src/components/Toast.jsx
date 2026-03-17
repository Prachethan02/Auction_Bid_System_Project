import React, { useEffect } from 'react';
import './Toast.css';

export default function Toast({ message, type = 'info', onClose }) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onClose?.();
    }, 4000);
    return () => clearTimeout(timeout);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`} role="status">
      {message}
      <button className="toast-close" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

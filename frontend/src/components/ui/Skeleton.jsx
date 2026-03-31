import React from 'react';

const Skeleton = ({ className = '', variant = 'default' }) => {
  const variantClasses = {
    default: 'h-4 w-full',
    text: 'h-4 w-full',
    circular: 'h-12 w-12 rounded-full',
    rectangular: 'h-24 w-full',
    card: 'h-48 w-full rounded-2xl',
    avatar: 'h-10 w-10 rounded-full',
    button: 'h-10 w-20 rounded-lg',
  };

  return (
    <div className={`skeleton ${variantClasses[variant]} ${className}`} />
  );
};

export default Skeleton;

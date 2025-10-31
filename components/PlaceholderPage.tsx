
import React from 'react';

const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => {
  return (
    <div className="flex items-center justify-center h-full p-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-light-text dark:text-dark-text">{title}</h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
          This page is under construction. Check back soon!
        </p>
      </div>
    </div>
  );
};

export default PlaceholderPage;


import React from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'increase' | 'decrease';
}

const KPICard: React.FC<KPICardProps> = ({ title, value, icon, change, changeType }) => {
  const changeColor = changeType === 'increase' ? 'text-green-500' : 'text-red-500';

  return (
    <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md flex items-center justify-between transition-transform hover:scale-105">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</p>
        <p className="text-3xl font-bold text-light-text dark:text-dark-text mt-1">{value}</p>
        {change && (
          <p className={`text-sm mt-2 ${changeColor}`}>
            {changeType === 'increase' ? '▲' : '▼'} {change}
          </p>
        )}
      </div>
      <div className="bg-primary/10 text-primary p-4 rounded-full">
        {icon}
      </div>
    </div>
  );
};

export default KPICard;

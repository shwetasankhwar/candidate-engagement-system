import React from 'react';
import './StatCard.css';

const StatCard = ({ title, value, icon: Icon, trend, trendType, color }) => {
  return (
    <div className="stat-card glass-card">
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        <div className="stat-icon" style={{ backgroundColor: `rgba(${color}, 0.1)`, color: `rgb(${color})` }}>
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-main">
        <span className="stat-value">{value}</span>
        {trend && (
          <span className={`stat-trend ${trendType}`}>
            {trendType === 'up' ? '↑' : '↓'} {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;

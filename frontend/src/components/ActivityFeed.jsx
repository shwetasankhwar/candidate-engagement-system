import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, MessageSquare, AlertCircle, Trash2, MoreHorizontal, RotateCcw, Filter } from 'lucide-react';
import './ActivityFeed.css';

const ActivityFeed = ({ activities = [] }) => {
  const [activeDropdown, setActiveDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'followup':
      case 'followup_sent': return <MessageSquare size={16} className="icon-followup" />;
      case 'response':
      case 'candidate_responded': return <CheckCircle2 size={16} className="icon-success" />;
      case 'unresponsive':
      case 'candidate_unresponsive': return <AlertCircle size={16} className="icon-warning" />;
      case 'candidate_registered': return <CheckCircle2 size={16} className="icon-followup" />;
      case 'dropped': return <Trash2 size={16} className="icon-danger" />;
      default: return <MessageSquare size={16} />;
    }
  };

  return (
    <div className="activity-feed glass-card">
      <div className="feed-header">
        <h3 className="feed-title">Real-Time Activity</h3>
        <div className="relative" ref={dropdownRef}>
          <button 
            className={`btn-icon ${activeDropdown ? 'active' : ''}`}
            onClick={() => setActiveDropdown(!activeDropdown)}
          >
            <MoreHorizontal size={18} />
          </button>
          
          {activeDropdown && (
            <div className="feed-dropdown animate-in fade-in slide-in-from-top-1">
              <button className="dropdown-item">
                <RotateCcw size={14} /> Refresh Feed
              </button>
              <button className="dropdown-item">
                <Filter size={14} /> Only Responses
              </button>
              <div className="h-px bg-dark-border my-1" />
              <button className="dropdown-item text-status-danger">
                <Trash2 size={14} /> Clear History
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="feed-list">
        {activities.length === 0 ? (
          <div className="empty-state">No recent activities</div>
        ) : (
          activities.map((activity, index) => (
            <div key={index} className="feed-item">
              <div className="feed-icon-wrapper">
                {getIcon(activity.type)}
              </div>
              <div className="feed-content">
                <p className="feed-message">
                  <span className="feed-subject">{activity.subject}</span> {activity.action}
                </p>
                <span className="feed-time">{activity.time}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;

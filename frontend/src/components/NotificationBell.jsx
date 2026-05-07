import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, Clock, AlertCircle, MessageSquare, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getNotifications, markNotificationsRead } from '../utils/api';
import useStore from '../store/useStore';
import './NotificationBell.css';

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const { recruiter } = useStore();
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        if (!recruiter?.isLoggedIn) return;
        try {
            const data = await getNotifications();
            setNotifications(data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        
        // Polling as a fallback for now, though Socket.io is preferred
        const interval = setInterval(fetchNotifications, 30000);

        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            clearInterval(interval);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await markNotificationsRead();
            setNotifications([]);
            setIsOpen(false);
        } catch (error) {
            console.error('Failed to mark notifications read:', error);
        }
    };

    const getIcon = (type, priority) => {
        if (priority === 'HIGH') return <AlertCircle size={16} className="text-status-danger" />;
        switch (type) {
            case 'candidate_responded': return <MessageSquare size={16} className="text-primary" />;
            case 'followup_sent': return <Clock size={16} className="text-status-active" />;
            default: return <Bell size={16} className="text-dark-muted" />;
        }
    };

    return (
        <div className="notification-bell-container" ref={dropdownRef}>
            <button 
                className={`bell-button ${notifications.length > 0 ? 'has-unread' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell size={20} />
                {notifications.length > 0 && (
                    <span className="unread-badge">{notifications.length}</span>
                )}
            </button>

            {isOpen && (
                <div className="notification-dropdown glass-effect animate-in fade-in slide-in-from-top-1">
                    <div className="dropdown-header">
                        <h3>Notifications</h3>
                        {notifications.length > 0 && (
                            <button onClick={handleMarkAllRead} className="mark-read-btn">
                                <Check size={14} /> Mark all read
                            </button>
                        )}
                    </div>
                    <div className="notification-list">
                        {notifications.length === 0 ? (
                            <div className="empty-notifications">
                                <Bell size={32} />
                                <p>No new notifications</p>
                            </div>
                        ) : (
                            notifications.map(n => (
                                <div key={n._id} className={`notification-item ${n.priority === 'HIGH' ? 'urgent' : ''}`}>
                                    <div className="notification-icon">
                                        {getIcon(n.type, n.priority)}
                                    </div>
                                    <div className="notification-content">
                                        <p className="notification-msg">
                                            <span className="subject">{n.subject}</span> {n.action}
                                        </p>
                                        <span className="notification-time">
                                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="dropdown-footer">
                        <Link to="/activity" className="view-all-link" onClick={() => setIsOpen(false)}>
                            View all activity <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;

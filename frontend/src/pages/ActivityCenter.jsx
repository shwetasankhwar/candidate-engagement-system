import React, { useState, useEffect } from 'react';
import { Filter, Calendar, Search, ArrowRight, MessageSquare, User, Clock, AlertTriangle, Zap, Home } from 'lucide-react';
import { getActivityCenter } from '../utils/api';
import useStore from '../store/useStore';
import './ActivityCenter.css';

const ActivityCenter = () => {
    const [activities, setActivities] = useState([]);
    const [filter, setFilter] = useState({ type: '', priority: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const { recruiter } = useStore();
    const [isLoading, setIsLoading] = useState(true);

    const fetchActivities = async () => {
        if (!getActivityCenter || !recruiter?.isLoggedIn) return;
        setIsLoading(true);
        try {
            const data = await getActivityCenter(filter);
            setActivities(data.activities);
        } catch (error) {
            console.error('Failed to fetch activity center:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, [filter]);

    const groupActivitiesByDate = (items) => {
        const groups = {};
        items.forEach(item => {
            const date = new Date(item.timestamp).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
            if (!groups[date]) groups[date] = [];
            groups[date].push(item);
        });
        return groups;
    };

    const grouped = groupActivitiesByDate(
        activities.filter(a => 
            a.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.action.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    return (
        <div className="activity-center animate-in fade-in slide-in-from-bottom-2 duration-500">
            <header className="activity-header">
                <div className="header-title">
                    <h1>Activity Log</h1>
                    <p>Track every candidate interaction and AI decision in real-time history.</p>
                </div>
                
                <div className="activity-filters glass-effect">
                    <div className="search-box">
                        <Search size={18} />
                        <input 
                            type="text" 
                            placeholder="Search history..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            autoComplete="off"
                        />
                    </div>
                    <select 
                        value={filter.type} 
                        onChange={(e) => setFilter({...filter, type: e.target.value})}
                        className="filter-select"
                    >
                        <option value="">All Types</option>
                        <option value="candidate_responded">Responses</option>
                        <option value="followup_sent">Follow-ups</option>
                        <option value="candidate_unresponsive">Unresponsive</option>
                        <option value="candidate_registered">New Candidates</option>
                    </select>
                    <select 
                        value={filter.priority} 
                        onChange={(e) => setFilter({...filter, priority: e.target.value})}
                        className="filter-select"
                    >
                        <option value="">All Priorities</option>
                        <option value="HIGH">High Priority</option>
                        <option value="MEDIUM">Medium Priority</option>
                        <option value="LOW">Low Priority</option>
                    </select>
                </div>
            </header>

            <div className="activity-timeline">
                {isLoading ? (
                    <div className="loading-state">Loading history...</div>
                ) : Object.keys(grouped).length === 0 ? (
                    <div className="empty-history">
                        <Calendar size={48} />
                        <h3>No activity matches your filters</h3>
                        <p>Try adjusting your search or filters to see more history.</p>
                    </div>
                ) : (
                    Object.entries(grouped).map(([date, items]) => (
                        <section key={date} className="timeline-group">
                            <h2 className="timeline-date">{date}</h2>
                            <div className="timeline-items">
                                {items.map(item => (
                                    <div key={item._id} className={`timeline-card ${item.priority.toLowerCase()}`}>
                                        <div className="card-icon">
                                            {item.priority === 'HIGH' ? <AlertTriangle size={20} className="text-warning" /> : <MessageSquare size={20} className="text-primary" />}
                                        </div>
                                        <div className="card-content">
                                            <div className="card-header">
                                                <div className="candidate-info">
                                                    <span className="candidate-name">{item.subject}</span>
                                                    <span className="meta">{item.candidateId?.jobRole || 'Candidate'}</span>
                                                </div>
                                                <span className="timestamp">
                                                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="card-action">{item.action}</p>
                                            {item.metadata?.intent && (
                                                <div className="intent-tag">
                                                    Intent: <strong>{item.metadata.intent}</strong>
                                                </div>
                                            )}
                                        </div>
                                        <div className="card-footer">
                                            <span className={`priority-badge ${item.priority.toLowerCase()}`}>
                                                {item.priority}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))
                )}
            </div>
        </div>
    );
};

export default ActivityCenter;

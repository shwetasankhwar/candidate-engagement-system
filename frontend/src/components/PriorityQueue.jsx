import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, AlertTriangle, ArrowRight, Sun, User } from 'lucide-react';
import './PriorityQueue.css';

const PriorityQueue = ({ candidates = [] }) => {
    const navigate = useNavigate();
    
    // Sort logic: Replies first, then unresponsive
    const priorityItems = Array.isArray(candidates) 
        ? [...candidates]
            .filter(c => c.status === 'interested' || c.status === 'unresponsive' || c.status === 'warm')
            .sort((a, b) => {
                if (a.status === 'interested' && b.status !== 'interested') return -1;
                if (a.status !== 'interested' && b.status === 'interested') return 1;
                return new Date(b.lastResponseTime) - new Date(a.lastResponseTime);
            })
            .slice(0, 5)
        : [];

    return (
        <div className="priority-queue glass-card">
            <div className="queue-header">
                <div>
                    <h3 className="queue-title">Priority Action Queue</h3>
                    <p className="queue-subtitle">Candidates requiring immediate focus</p>
                </div>
                <button className="view-all-btn" onClick={() => navigate('/pipeline')}>
                    Pipeline <ArrowRight size={14} />
                </button>
            </div>

            <div className="priority-list">
                {priorityItems.length === 0 ? (
                    <div className="empty-queue">
                        <Zap size={32} />
                        <p>No urgent actions required</p>
                    </div>
                ) : (
                    priorityItems.map((candidate) => (
                        <div key={candidate._id} className="priority-item">
                            <div className="candidate-basic">
                                <div className="avatar small">
                                    <User size={18} />
                                </div>
                                <div className="info">
                                    <span className="name">{candidate.name}</span>
                                    <span className="role">{candidate.jobRole}</span>
                                </div>
                            </div>
                            
                            <div className="status-indicator">
                                {candidate.status === 'interested' ? (
                                    <span className="status-pill highlight">
                                        <Zap size={12} /> Interested
                                    </span>
                                ) : (
                                    <span className="status-pill warning">
                                        <AlertTriangle size={12} /> Unresponsive
                                    </span>
                                )}
                            </div>

                            <button className="action-btn" onClick={() => navigate('/inbox')}>
                                Action
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PriorityQueue;

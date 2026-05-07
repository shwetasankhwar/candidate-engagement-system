import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import './ActionQueue.css';

const ActionQueue = ({ candidates = [] }) => {
  return (
    <div className="action-queue glass-card">
      <div className="queue-header">
        <h3 className="queue-title">Priority Action Queue</h3>
        <button className="btn-icon"><MoreHorizontal size={18} /></button>
      </div>

      <div className="queue-list">
        {candidates.slice(0, 5).map((candidate) => (
          <div key={candidate._id} className="queue-item">
            <div className="candidate-avatar">
              {candidate.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="candidate-info">
              <span className="candidate-name">{candidate.name}</span>
              <span className="candidate-issue">Last contacted {new Date(candidate.lastContactedTime).toLocaleDateString()}</span>
            </div>
            <div className="candidate-badge">
              <span className={`badge ${candidate.status}`}>{candidate.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActionQueue;

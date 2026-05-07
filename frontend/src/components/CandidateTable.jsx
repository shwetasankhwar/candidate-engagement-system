import React from 'react';
import { 
  MoreHorizontal, Zap, Clock, ArrowRight, User, Trash2
} from 'lucide-react';

const CandidateTable = ({ 
  candidates = [], 
  onSync, 
  onNudge,
  onDelete, 
  onAction,
  onRowClick,
  selectedIds = [],
  toggleSelection,
  toggleSelectAll
}) => {

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const getStatusStyle = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-status-active/10 text-status-active border-status-active/20';
      case 'interested': return 'bg-primary/10 text-primary border-primary/20';
      case 'at risk': 
      case 'unresponsive': return 'bg-status-danger/10 text-status-danger border-status-danger/20';
      case 'warm': return 'bg-status-warning/10 text-status-warning border-status-warning/20';
      default: return 'bg-dark-muted/10 text-dark-muted border-dark-border';
    }
  };

  const getPriorityInfo = (score) => {
    if (score >= 80) return { label: 'Peak Potential', icon: <Zap size={14} />, color: 'text-status-warning' };
    if (score >= 50) return { label: 'Partial Generation', icon: <Clock size={14} />, color: 'text-primary' };
    return { label: 'Maintenance Mode', icon: <ArrowRight size={14} />, color: 'text-dark-muted' };
  };

  const allSelected = candidates.length > 0 && selectedIds.length === candidates.length;

  return (
    <div className="glass-panel overflow-hidden border-dark-border/50">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-dark-border/50 bg-dark-bg/30">
              <th className="p-4 w-12 text-center">
                <input 
                  type="checkbox" 
                  className="rounded border-dark-border bg-dark-bg text-primary focus:ring-primary h-4 w-4"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted">Candidate</th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted">Status</th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted">Priority</th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted">Engagement Score</th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted">Last Activity</th>
              <th className="p-4 text-[11px] font-bold uppercase tracking-wider text-dark-muted text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border/30">
            {candidates.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-12 text-center text-dark-muted">
                  <div className="flex flex-col items-center gap-3">
                    <Zap size={32} className="opacity-20" />
                    <p className="text-sm">No site nodes found matching filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              candidates.map((c) => (
                <tr 
                  key={c._id} 
                  className={`group transition-colors rounded-xl overflow-hidden hover:bg-dark-card/30 ${selectedIds.includes(c._id) ? 'bg-primary/5' : ''}`}
                >
                  <td className="p-4 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-dark-border bg-dark-bg text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                      checked={selectedIds.includes(c._id)}
                      onChange={() => toggleSelection(c._id)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-center text-primary group-hover:border-primary/30 transition-colors shadow-[0_0_10px_rgba(255,179,0,0.1)]">
                        <User size={18} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-dark-main leading-none mb-1.5">{c.name}</span>
                        <span className="text-[10px] text-dark-muted flex items-center gap-1 font-medium">
                          ID: {(c._id || '').slice(-6).toUpperCase()} • {c.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-bold">
                    <span className={`badge border ${getStatusStyle(c.status)} px-2 py-0.5 rounded-md`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs">
                    {(() => {
                      const score = c.engagementScore || 0;
                      let p = { label: 'Low Priority', icon: <ArrowRight size={14} />, color: 'text-dark-muted' };
                      if (score >= 80) p = { label: 'High Priority', icon: <Zap size={14} />, color: 'text-status-warning' };
                      else if (score >= 50) p = { label: 'Medium Priority', icon: <Clock size={14} />, color: 'text-primary' };
                      
                      return (
                        <div className={`flex items-center gap-1.5 font-semibold ${p.color}`}>
                          {p.icon} <span>{p.label}</span>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1.5 w-24">
                      <div className="flex justify-between text-[10px] font-bold text-dark-muted">
                        <span>{c.engagementScore}% Score</span>
                      </div>
                      <div className="h-1.5 bg-dark-bg rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={`h-full rounded-full shadow-[0_0_10px_rgba(255,179,0,0.4)] ${c.engagementScore > 70 ? 'bg-primary' : c.engagementScore > 40 ? 'bg-accent' : 'bg-status-danger'}`}
                          style={{ width: `${c.engagementScore}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-dark-muted font-medium">
                      <Clock size={12} className="text-accent" />
                      <span className="text-[11px]">
                        {c.lastResponseTime ? new Date(c.lastResponseTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No Activity'}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-3 px-2">
                      <button 
                        className="bg-dark-bg hover:bg-primary/10 text-dark-main hover:text-primary p-1.5 rounded-lg transition-all border border-dark-border flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold whitespace-nowrap shadow-sm hover:shadow-primary/20"
                        onClick={() => onNudge(c._id)}
                        title="Send AI Follow-up"
                      >
                        <Zap size={13} className="text-primary" /> AI Nudge
                      </button>
                      
                      <button 
                        className="p-2 rounded-lg text-dark-muted hover:text-red-500 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(c._id);
                        }}
                        title="Remove Candidate"
                      >
                        <Trash2 size={16} />
                      </button>

                      <button 
                        className="p-2 rounded-lg text-dark-muted hover:text-primary hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20"
                        onClick={() => onAction(c, 'view')}
                        title="View Full Profile & Details"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidateTable;

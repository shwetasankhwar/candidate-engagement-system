import React from 'react';
import { Search, Filter, Plus, Users, MessageSquareWarning, Zap } from 'lucide-react';

const ControlBar = ({ 
  searchTerm, 
  setSearchTerm, 
  statusFilter, 
  setStatusFilter, 
  engagementRange, 
  setEngagementRange, 
  onAddClick,
  stats 
}) => {
  return (
    <div className="glass-panel p-6 mb-8 flex flex-col gap-6">
      {/* Top row: Search and Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[300px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-muted" size={18} />
          <input 
            type="text" 
            placeholder="Search candidates by name, role or email..." 
            className="w-full bg-dark-bg border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" size={16} />
            <select 
              className="bg-dark-bg border border-dark-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-primary outline-none appearance-none cursor-pointer hover:bg-dark-card transition-colors min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Interested">Interested</option>
              <option value="Unresponsive">Unresponsive</option>
              <option value="Warm">Warm</option>
              <option value="Dropped">Dropped</option>
            </select>
          </div>
          
          <button 
            onClick={onAddClick}
            className="btn bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl shadow-lg shadow-primary/20 flex items-center gap-2 text-sm transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Bottom row: Filter Stats */}
      <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-dark-border/50">
        <div className="flex items-center gap-8 flex-1">
          <div className="flex gap-6 items-center overflow-x-auto no-scrollbar">
            <StatItem icon={<Users size={16} />} label="Active" count={stats.active} color="text-status-active" />
            <StatItem icon={<MessageSquareWarning size={16} />} label="Unresponsive" count={stats.unresponsive} color="text-status-danger" />
            <StatItem icon={<Zap size={16} />} label="High Intent" count={stats.highIntent} color="text-status-warning" />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatItem = ({ icon, label, count, color }) => (
  <div className="flex flex-col gap-1 min-w-[100px]">
    <span className="text-[10px] font-bold uppercase tracking-widest text-dark-muted flex items-center gap-1.5">
      {icon} {label}
    </span>
    <span className={`text-lg font-outfit font-bold ${color}`}>
      {count || 0}
    </span>
  </div>
);

export default ControlBar;

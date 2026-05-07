import React from 'react';
import { Bot, Zap, History, Filter, Loader2, Target, CheckCircle2, AlertCircle, TrendingUp, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { fetchAIStatus } from '../utils/api';
import { formatDistanceToNow } from 'date-fns';
import useStore from '../store/useStore';
import './AIActivities.css';

const AIActivities = () => {
  const { recruiter } = useStore();
  const { data, isLoading, error } = useQuery({
    queryKey: ['aiStatus'],
    queryFn: fetchAIStatus,
    refetchInterval: 30000, // Refetch every 30 seconds
    enabled: !!recruiter?.isLoggedIn
  });

  if (isLoading) {
    return (
      <div className="ai-activities-page loading-state">
        <div className="loader-container">
          <Loader2 className="animate-spin text-primary" size={48} />
          <p className="text-dark-muted font-medium mt-4">Syncing AI Intelligence Layer...</p>
        </div>
      </div>
    );
  }

  const activities = data?.activities || [];
  const stats = data?.stats || { accuracy: '100%', automatedActions: 0 };

  // Grouping activities by candidate for a cleaner view
  const groupedTasks = activities.reduce((acc, log) => {
    if (!acc[log.candidate]) acc[log.candidate] = [];
    acc[log.candidate].push(log);
    return acc;
  }, {});

  return (
    <div className="ai-activities-page animate-in fade-in duration-500">
      <header className="page-header relative">
        <div className="header-info">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">Live Monitoring</span>
            <span className="w-1.5 h-1.5 rounded-full bg-status-active animate-pulse" />
          </div>
          <h1 className="text-4xl font-outfit font-extrabold text-white">AI Status</h1>
          <p className="text-dark-muted max-w-2xl mt-2 font-medium">
            Real-time orchestration of candidate engagement, intent classification, and pipeline optimization.
          </p>
        </div>
      </header>

      <div className="activities-layout">
        <main className="content-main">
          <section className="dashboard-section glass-panel overflow-hidden">
            <div className="section-header">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <History size={18} />
                </div>
                <div>
                  <h3 className="section-title">Operational Stream</h3>
                  <p className="section-subtitle">Chronological record of automated decisions and data updates.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="px-3 py-1 bg-status-active/10 text-status-active text-[10px] font-bold rounded-lg border border-status-active/20 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-status-active" /> Live
                </div>
              </div>
            </div>
            
            <div className="stream-container">
              {activities.length === 0 ? (
                <div className="empty-state">
                  <Bot size={48} className="text-dark-muted/20" />
                  <p className="text-dark-muted font-medium mt-4">AI is currently in observational mode.</p>
                </div>
              ) : (
                <div className="stream-list">
                  {activities.map((log, index) => (
                    <div key={index} className="stream-item group">
                      <div className="stream-marker">
                        <div className={`marker-dot ${log.type === 'Follow-up' ? 'bg-primary' : 'bg-status-active'}`} />
                        {index < activities.length - 1 && <div className="marker-line" />}
                      </div>
                      <div className="stream-content glass-panel-sm group-hover:border-primary/30 transition-all">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className={`type-icon ${log.type === 'Follow-up' ? 'text-primary' : 'text-status-active'}`}>
                              {log.type === 'Follow-up' ? <Target size={16} /> : <CheckCircle2 size={16} />}
                            </div>
                            <div>
                              <span className="candidate-name">{log.candidate}</span>
                              <p className="activity-reason">{log.reason}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="timestamp">{formatDistanceToNow(new Date(log.time), { addSuffix: true })}</span>
                            <div className={`impact-badge ${log.impact === 'Interested' ? 'pos' : 'neu'}`}>
                              {log.impact}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>

        <aside className="content-sidebar space-y-6">
          <div className="sidebar-card glass-panel p-6">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-dark-muted mb-6">Efficiency Pulse</h4>
            <div className="space-y-6">
              <StatItem 
                icon={<Target className="text-primary" />} 
                label="Intent Accuracy" 
                value={stats.accuracy} 
                trend="+2.4% vs last week"
              />
              <div className="h-px bg-dark-border/50" />
              <StatItem 
                icon={<Bot className="text-status-active" />} 
                label="Automated Actions" 
                value={stats.automatedActions} 
                trend="Last 24 hours"
              />
            </div>
          </div>

          <div className="sidebar-card glass-panel p-6 bg-primary/5 border-primary/20">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
              <Zap size={14} /> AI Reasoning Layer
            </h4>
            <p className="text-xs text-dark-muted leading-relaxed font-medium">
              The agent is currently prioritizing <span className="text-primary font-bold">Interested</span> candidates using the <span className="text-dark-main">Natural Language Intent Model v2</span>. 
            </p>
            <div className="mt-4 pt-4 border-t border-primary/10 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold text-dark-muted uppercase tracking-tighter">System Load</p>
                <div className="h-1 w-24 bg-dark-bg mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-status-active w-[12%]" />
                </div>
              </div>
              <span className="text-[10px] font-bold text-status-active">Nominal</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const StatItem = ({ icon, label, value, trend }) => (
  <div className="stat-item flex gap-4">
    <div className="w-10 h-10 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-dark-muted">{label}</span>
      <span className="text-2xl font-outfit font-bold text-dark-main">{value}</span>
      <span className="text-[10px] font-bold text-status-active flex items-center gap-1">
        <TrendingUp size={10} /> {trend}
      </span>
    </div>
  </div>
);

export default AIActivities;

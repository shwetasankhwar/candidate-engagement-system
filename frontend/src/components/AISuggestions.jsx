import React from 'react';
import { Sparkles, MessageCircle, AlertTriangle, ArrowUpRight, ChevronRight } from 'lucide-react';

const AISuggestions = ({ candidates = [], onAction }) => {
  // Derive suggestions from candidate data
  const suggestions = React.useMemo(() => {
    const list = [];
    
    // 1. High Intent but needs action
    const highIntent = candidates
      .filter(c => c.engagementScore > 80 && c.status !== 'interested')
      .slice(0, 2);
    highIntent.forEach(c => list.push({
      id: `hi-${c._id}`,
      candidate: c,
      type: 'intent',
      title: `High Intent: ${c.name}`,
      description: `${c.name} is highly engaged. Move them to 'Interested'?`,
      icon: <Sparkles className="text-primary" size={16} />,
      actionText: 'Mark Interested',
      actionType: 'mark_interested'
    }));

    // 2. Needs Follow-up (Unresponsive for a bit)
    const needsFollowUp = candidates
      .filter(c => c.status === 'active' && c.followUpCount < 5)
      .slice(0, 1);
    needsFollowUp.forEach(c => list.push({
      id: `fu-${c._id}`,
      candidate: c,
      type: 'followup',
      title: `Nudge ${c.name.split(' ')[0]}`,
      description: `No reply in 48h. Send a personalized AI follow-up?`,
      icon: <MessageCircle className="text-status-warning" size={16} />,
      actionText: 'Send Nudge',
      actionType: 'nudge'
    }));

    // 3. At Risk (Low engagement)
    const atRisk = candidates
      .filter(c => c.engagementScore < 30 && c.status === 'active')
      .slice(0, 1);
    atRisk.forEach(c => list.push({
      id: `ar-${c._id}`,
      candidate: c,
      type: 'risk',
      title: `Candidate at Risk`,
      description: `${c.name}'s engagement is dropping. Re-engage or drop?`,
      icon: <AlertTriangle className="text-status-danger" size={16} />,
      actionText: 'Review Profile',
      actionType: 'view'
    }));

    return list;
  }, [candidates]);

  if (suggestions.length === 0) return null;

  return (
    <div className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-primary" size={18} />
        <h2 className="text-sm font-bold uppercase tracking-widest text-dark-muted">AI Suggested Actions</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suggestions.map((s) => (
          <div key={s.id} className="glass-panel p-5 hover-lift cursor-default group border-l-4 border-l-primary/30">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2 bg-dark-bg rounded-lg">
                {s.icon}
              </div>
              <button 
                onClick={() => onAction(s.candidate, s.actionType)}
                className="text-[10px] font-bold uppercase tracking-wider text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
              >
                {s.actionText} <ArrowUpRight size={12} />
              </button>
            </div>
            
            <h3 className="text-sm font-semibold text-dark-main mb-1">{s.title}</h3>
            <p className="text-xs text-dark-muted leading-relaxed line-clamp-2">{s.description}</p>
            
            <div className="mt-4 pt-4 border-t border-dark-border/30 flex items-center justify-between text-[10px] text-dark-muted font-medium uppercase tracking-tight">
              <span>Suggested by AI Engine</span>
              <button onClick={() => onAction(s.candidate, 'view')} className="group-hover:text-primary transition-colors flex items-center gap-0.5">
                Details <ChevronRight size={10} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AISuggestions;

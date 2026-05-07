import { Briefcase, Zap, MessageSquare, Users } from 'lucide-react';
import './KPIStats.css';

const KPIStats = ({ stats }) => {
    const kpis = [
        { 
            label: 'Total Campaigns', 
            value: stats?.totalFollowups || 0, 
            icon: Briefcase, 
            color: 'blue' 
        },
        { 
            label: 'AI Responses', 
            value: stats?.totalReplies || 0, 
            icon: MessageSquare, 
            color: 'green' 
        },
        { 
            label: 'Pending Follow-ups', 
            value: stats?.unresponsiveCount || 0, 
            icon: Zap, 
            color: 'orange' 
        },
        { 
            label: 'Active Candidates', 
            value: stats?.totalCandidates || 0, 
            icon: Users, 
            color: 'purple' 
        },
    ];

    return (
        <div className="kpi-grid">
            {kpis.map((kpi, idx) => (
                <div key={idx} className="kpi-card glass-panel group hover:border-primary/40 transition-all">
                    <div className={`kpi-icon-wrapper ${kpi.color}`}>
                        <kpi.icon size={20} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-label">{kpi.label}</span>
                        <div className="flex items-end gap-2">
                            <span className="kpi-value">{kpi.value}</span>
                            <span className="kpi-trend">+12%</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default KPIStats;

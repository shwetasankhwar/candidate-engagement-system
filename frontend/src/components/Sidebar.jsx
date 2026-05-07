import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BarChart3, Briefcase, MessageSquare, Zap, 
  Cpu, Settings, HelpCircle, Sun, Activity
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: BarChart3 },
    { name: 'Pipeline', path: '/pipeline', icon: Briefcase },
    { name: 'Inbox', path: '/inbox', icon: MessageSquare },
    { name: 'Activity Log', path: '/activity', icon: Zap },
    { name: 'AI Status', path: '/ai-activities', icon: Activity },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon"><Sun size={24} className="text-primary animate-pulse" /></div>
        <span className="logo-text" style={{ fontSize: '0.9rem', lineHeight: '1.2' }}>
          Candidate Engagement <br />
          <span className="accent">and Pipeline Agent</span>
        </span>
      </div>

      <nav className="nav-list">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span className="nav-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/help"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <HelpCircle size={20} />
          <span className="nav-text">Help Center</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;

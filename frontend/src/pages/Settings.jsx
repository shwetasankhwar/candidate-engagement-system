import React, { useState, useEffect } from 'react';
import { 
  Save, Bell, Shield, Cpu, Mail, User, Lock, Key, 
  CheckCircle2, AlertCircle, RefreshCw, ExternalLink, 
  ChevronRight, Info
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import useStore from '../store/useStore';
import * as api from '../utils/api';
import './Settings.css';

const SettingsCard = ({ title, icon: Icon, children, onSave, isPending, isDirty, description }) => (
  <div className={`settings-card glass-card ${isDirty ? 'dirty' : ''}`}>
    <div className="card-header">
      <div className="header-main">
        <div className="icon-wrapper">
          <Icon size={20} />
        </div>
        <div className="header-text">
          <h3>{title}</h3>
          {description && <p className="card-desc">{description}</p>}
        </div>
      </div>
      <button 
        className={`btn btn-save ${isDirty ? 'btn-primary' : 'btn-disabled'}`}
        onClick={onSave}
        disabled={!isDirty || isPending}
      >
        {isPending ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
        <span>{isPending ? 'Saving...' : 'Save Changes'}</span>
      </button>
    </div>
    <div className="card-content">
      {children}
    </div>
  </div>
);

const Settings = () => {
  const { recruiter, setRecruiter, addToast } = useStore();
  
  // Section States
  const [profileData, setProfileData] = useState({
    name: recruiter.name || '',
    email: recruiter.email || '',
    password: ''
  });

  const [emailData, setEmailData] = useState({
    smtpPassword: '',
    email: recruiter.email || ''
  });

  const [engagementData, setEngagementData] = useState(recruiter.settings?.engagement || {
    threshold: 48,
    maxAttempts: 5,
    autoDrop: true
  });

  const [aiData, setAiData] = useState(recruiter.settings?.ai || {
    tone: 'Professional',
    contextWindow: 'Last 10 messages'
  });

  const [notifData, setNotifData] = useState(recruiter.settings?.notifications || {
    candidateReplies: true,
    dailySummary: true,
    followUpAlerts: true
  });

  // Original States for Dirty Checking
  const [originalData, setOriginalData] = useState({
    profile: { ...profileData },
    engagement: { ...engagementData },
    ai: { ...aiData },
    notifications: { ...notifData }
  });

  // Mutations
  const profileMut = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (data) => {
      setRecruiter({ ...recruiter, ...data.recruiter });
      setOriginalData(prev => ({ ...prev, profile: { ...profileData, password: '' } }));
      setProfileData(prev => ({ ...prev, password: '' }));
      addToast('Profile updated successfully', 'success');
    },
    onError: (err) => addToast(err.response?.data?.error || 'Update failed', 'error')
  });

  const emailMut = useMutation({
    mutationFn: api.updateEmailSettings,
    onSuccess: () => {
      setEmailData(prev => ({ ...prev, smtpPassword: '' }));
      addToast('Email connected successfully', 'success');
    },
    onError: (err) => addToast(err.response?.data?.error || 'Connection failed', 'error')
  });

  const engagementMut = useMutation({
    mutationFn: api.updateEngagementSettings,
    onSuccess: (data) => {
      setOriginalData(prev => ({ ...prev, engagement: { ...data.settings } }));
      addToast('Engagement rules saved', 'success');
    }
  });

  const aiMut = useMutation({
    mutationFn: api.updateAISettings,
    onSuccess: (data) => {
      setOriginalData(prev => ({ ...prev, ai: { ...data.settings } }));
      addToast('AI configuration saved', 'success');
    }
  });

  const notifMut = useMutation({
    mutationFn: api.updateNotificationSettings,
    onSuccess: (data) => {
      setOriginalData(prev => ({ ...prev, notifications: { ...data.settings } }));
      addToast('Notification preferences saved', 'success');
    }
  });

  // Dirty Checks
  const isProfileDirty = profileData.name !== originalData.profile.name || 
                        profileData.email !== originalData.profile.email || 
                        profileData.password !== '';
  
  const isEmailDirty = emailData.smtpPassword !== '';
  
  const isEngagementDirty = JSON.stringify(engagementData) !== JSON.stringify(originalData.engagement);
  const isAIDirty = JSON.stringify(aiData) !== JSON.stringify(originalData.ai);
  const isNotifDirty = JSON.stringify(notifData) !== JSON.stringify(originalData.notifications);

  return (
    <div className="settings-container">
      <header className="settings-header">
        <div className="title-area">
          <h1>Control Center</h1>
          <p>Configure your personal identity, AI behavior, and automation rules.</p>
        </div>
        <div className="status-badge connected">
          <div className="pulse-dot"></div>
          <span>System Online</span>
        </div>
      </header>

      <div className="settings-grid-layout">
        {/* Profile Card */}
        <SettingsCard 
          title="Recruiter Profile" 
          icon={User} 
          description="Manage your professional identity and login credentials."
          isDirty={isProfileDirty}
          isPending={profileMut.isPending}
          onSave={() => profileMut.mutate(profileData)}
        >
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                value={profileData.name} 
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Work Email</label>
              <input 
                type="email" 
                value={profileData.email} 
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Update Password</label>
            <div className="input-with-icon">
              <Lock size={16} />
              <input 
                type="password" 
                placeholder="Leave blank to keep current"
                value={profileData.password}
                onChange={(e) => setProfileData({...profileData, password: e.target.value})}
              />
            </div>
          </div>
        </SettingsCard>

        {/* Email Integration Card */}
        <SettingsCard 
          title="Email Integration" 
          icon={Mail} 
          description="Connect your Gmail to allow the agent to send follow-ups on your behalf."
          isDirty={isEmailDirty}
          isPending={emailMut.isPending}
          onSave={() => emailMut.mutate(emailData)}
        >
          <div className="email-status-box">
            <div className="provider-info">
              <img src="https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg" alt="Gmail" width="20" />
              <span>Gmail Workspace</span>
            </div>
            <div className="badge success">Active Connection</div>
          </div>
          
          <div className="form-group highlight-input">
            <label>Gmail App Password (16-char)</label>
            <div className="input-with-icon">
              <Key size={16} />
              <input 
                type="text" 
                placeholder="abcd efgh ijkl mnop"
                value={emailData.smtpPassword}
                onChange={(e) => setEmailData({...emailData, smtpPassword: e.target.value})}
              />
            </div>
            <div className="helper-alert">
              <Info size={14} />
              <span>Require a <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">Google App Password</a>. Normal passwords will NOT work.</span>
            </div>
          </div>
        </SettingsCard>

        {/* Engagement Rules */}
        <SettingsCard 
          title="Engagement Rules" 
          icon={Shield} 
          description="Define the boundaries for automated candidate follow-ups."
          isDirty={isEngagementDirty}
          isPending={engagementMut.isPending}
          onSave={() => engagementMut.mutate(engagementData)}
        >
          <div className="form-row">
            <div className="form-group">
              <label>Follow-up Threshold</label>
              <div className="input-suffix">
                <input 
                  type="number" 
                  value={engagementData.threshold}
                  onChange={(e) => setEngagementData({...engagementData, threshold: parseInt(e.target.value)})}
                />
                <span>Hours</span>
              </div>
            </div>
            <div className="form-group">
              <label>Max Attempts</label>
              <input 
                type="number" 
                value={engagementData.maxAttempts}
                onChange={(e) => setEngagementData({...engagementData, maxAttempts: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <div className="toggle-group">
            <div className="toggle-label">
              <span className="main-label">Auto-drop Unresponsive</span>
              <span className="sub-label">Automatically archive candidates after max attempts fail.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={engagementData.autoDrop}
                onChange={(e) => setEngagementData({...engagementData, autoDrop: e.target.checked})}
              />
              <span className="slider"></span>
            </label>
          </div>
        </SettingsCard>

        {/* AI Config */}
        <SettingsCard 
          title="AI Intelligence" 
          icon={Cpu} 
          description="Customize the AI personality and memory window."
          isDirty={isAIDirty}
          isPending={aiMut.isPending}
          onSave={() => aiMut.mutate(aiData)}
        >
          <div className="form-group">
            <label>AI Response Tone</label>
            <select 
              value={aiData.tone}
              onChange={(e) => setAiData({...aiData, tone: e.target.value})}
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Direct</option>
              <option>Casual</option>
            </select>
          </div>
          <div className="form-group">
            <label>Memory Context Window</label>
            <select 
              value={aiData.contextWindow}
              onChange={(e) => setAiData({...aiData, contextWindow: e.target.value})}
            >
              <option>Last 10 messages</option>
              <option>Last 20 messages</option>
              <option>Full Conversation History</option>
            </select>
          </div>
        </SettingsCard>

        {/* Notifications */}
        <SettingsCard 
          title="Notification Center" 
          icon={Bell} 
          description="Stay updated on candidate actions and system status."
          isDirty={isNotifDirty}
          isPending={notifMut.isPending}
          onSave={() => notifMut.mutate(notifData)}
        >
          <div className="toggle-list">
            <div className="toggle-item">
              <div className="toggle-info">
                <span className="item-title">Candidate Replies</span>
                <span className="item-desc">Get instant alerts when a candidate responds to an email.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={notifData.candidateReplies}
                  onChange={(e) => setNotifData({...notifData, candidateReplies: e.target.checked})}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="toggle-item">
              <div className="toggle-info">
                <span className="item-title">Daily Summary</span>
                <span className="item-desc">Receive a morning digest of your pipeline performance.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={notifData.dailySummary}
                  onChange={(e) => setNotifData({...notifData, dailySummary: e.target.checked})}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="toggle-item">
              <div className="toggle-info">
                <span className="item-title">Follow-up Alerts</span>
                <span className="item-desc">Notify when a candidate is approaching the threshold.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={notifData.followUpAlerts}
                  onChange={(e) => setNotifData({...notifData, followUpAlerts: e.target.checked})}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default Settings;

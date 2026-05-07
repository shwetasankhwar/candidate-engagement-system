import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Users, Send, TrendingUp, AlertTriangle } from 'lucide-react';
import PieChartWidget from '../components/PieChartWidget';
import KPIStats from '../components/KPIStats';
import PriorityQueue from '../components/PriorityQueue';
import { getAnalytics, getCandidates } from '../utils/api';
import useSocket from '../hooks/useSocket';
import useStore from '../store/useStore';
import './Dashboard.css';

const Dashboard = () => {
  const queryClient = useQueryClient();
  const socket = useSocket();
  const { recruiter, addToast } = useStore();

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalytics,
    refetchInterval: 30000,
    enabled: !!recruiter?.isLoggedIn
  });

  const { data: candidates, isLoading: isCandidatesLoading } = useQuery({
    queryKey: ['candidates'],
    queryFn: getCandidates,
    enabled: !!recruiter?.isLoggedIn
  });

  useEffect(() => {
    if (socket) {
      const handleActivity = (payload, type) => {
        queryClient.invalidateQueries({ queryKey: ['analytics'] });
        queryClient.invalidateQueries({ queryKey: ['candidates'] });
        
        let message = '';
        if (type === 'followup') message = `AI follow-up sent to ${payload.name}`;
        if (type === 'response') message = `New response from ${payload.name}!`;
        if (type === 'unresponsive') message = `${payload.name} is now unresponsive`;

        addToast(message, type === 'response' ? 'success' : 'info');
      };

      socket.on('followup.sent', (data) => handleActivity(data, 'followup'));
      socket.on('candidate.responded', (data) => handleActivity(data, 'response'));
      socket.on('candidate.unresponsive', (data) => handleActivity(data, 'unresponsive'));
      
      return () => {
        socket.off('followup.sent');
        socket.off('candidate.responded');
        socket.off('candidate.unresponsive');
      };
    }
  }, [socket, queryClient, addToast]);

  if (isStatsLoading || isCandidatesLoading) {
    return <div className="loading-state">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page animate-in fade-in duration-700">
      <div className="page-header">
        <div className="header-info">
          <h1>Dashboard Overview</h1>
          <p>Intelligent candidate engagement tracking and pipeline optimization.</p>
        </div>
      </div>
 
      <KPIStats stats={stats} />
      
      <div className="dashboard-grid">
        <div className="grid-left h-full">
          <h2 className="grid-section-title">Strategic Focus</h2>
          <PriorityQueue candidates={candidates} />
        </div>
        <div className="grid-right h-full">
          <h2 className="grid-section-title">Engagement Distribution</h2>
          <PieChartWidget stats={stats} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

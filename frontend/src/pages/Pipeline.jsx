import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Mail, Sparkles, Trash2 } from 'lucide-react';
import useStore from '../store/useStore';
import { 
  getCandidates, 
  syncPipeline, 
  nudgeCandidate, 
  deleteCandidate, 
  bulkDeleteCandidates,
  updateCandidate, 
  addNote,
  updateNote,
  deleteNote,
  pollInbox
} from '../utils/api';

// New Redesigned Components
import ControlBar from '../components/ControlBar';
import AISuggestions from '../components/AISuggestions';
import CandidateTable from '../components/CandidateTable';
import CandidateDrawer from '../components/CandidateDrawer';
import ConfirmModal from '../components/ConfirmModal';

const HeaderActionButton = ({ onClick, icon, label, loading }) => (
  <button 
    className="btn bg-dark-card hover:bg-dark-border text-dark-main border border-dark-border px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-50"
    onClick={onClick}
    disabled={loading}
  >
    <div className={loading ? 'animate-spin' : ''}>{icon}</div>
    <span>{loading ? 'Processing...' : label}</span>
  </button>
);

const Pipeline = () => {
  const queryClient = useQueryClient();
  const setAddModalOpen = useStore((state) => state.setAddModalOpen);
  const addToast = useStore((state) => state.addToast);
  
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [engagementRange, setEngagementRange] = useState([0, 100]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeCandidate, setActiveCandidate] = useState(null);
  const [confirmConfig, setConfirmConfig] = useState({ 
    isOpen: false, 
    onConfirm: () => {}, 
    title: '', 
    message: '',
    confirmText: 'Delete'
  });

  const recruiter = useStore((state) => state.recruiter);

  // Queries
  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['candidates'],
    queryFn: getCandidates,
    enabled: !!recruiter?.isLoggedIn
  });

  // Mutations
  const syncMutation = useMutation({
    mutationFn: syncPipeline,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast(`Sync complete! ${data.synced} candidates updated.`, 'success');
    },
    onError: () => addToast('Pipeline sync failed', 'error')
  });

  const nudgeMutation = useMutation({
    mutationFn: nudgeCandidate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('AI Nudge sent successfully!', 'success');
    },
    onError: (err) => addToast(err.response?.data?.error || 'Failed to send nudge', 'error')
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCandidate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Candidate removed', 'success');
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: bulkDeleteCandidates,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Selected candidates removed', 'success');
      setSelectedIds([]);
    },
    onError: () => addToast('Bulk deletion failed', 'error')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateCandidate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Status updated', 'success');
    }
  });

  const pollMutation = useMutation({
    mutationFn: pollInbox,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Checked for new replies!', 'success');
    },
    onError: () => addToast('Failed to check inbox', 'error')
  });

  const noteMutation = useMutation({
    mutationFn: ({ id, content }) => {
      console.log('noteMutation called', { id, content });
      return addNote(id, content);
    },
    onSuccess: (data, variables) => {
      console.log('noteMutation success', data);
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Note added successfully', 'success');
      if (activeCandidate && activeCandidate._id === variables.id) {
        setActiveCandidate(data);
      }
    },
    onError: (err) => {
      console.error('noteMutation error', err);
      addToast('Failed to add note', 'error');
    }
  });

  const updateNoteMutation = useMutation({
    mutationFn: ({ candidateId, noteId, content }) => {
      console.log('updateNoteMutation called', { candidateId, noteId, content });
      return updateNote(candidateId, noteId, content);
    },
    onSuccess: (data, variables) => {
      console.log('updateNoteMutation success', data);
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Note updated', 'success');
      if (activeCandidate && activeCandidate._id === variables.candidateId) {
        setActiveCandidate(data);
      }
    },
    onError: (err) => {
      console.error('updateNoteMutation error', err);
      addToast('Failed to update note', 'error');
    }
  });

  const deleteNoteMutation = useMutation({
    mutationFn: ({ candidateId, noteId }) => {
      console.log('deleteNoteMutation called', { candidateId, noteId });
      return deleteNote(candidateId, noteId);
    },
    onSuccess: (data, variables) => {
      console.log('deleteNoteMutation success', data);
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      addToast('Note deleted', 'success');
      if (activeCandidate && activeCandidate._id === variables.candidateId) {
        setActiveCandidate(data);
      }
    },
    onError: (err) => {
      console.error('deleteNoteMutation error', err);
      addToast('Failed to delete note', 'error');
    }
  });

  // Derived Data
  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      const name = c.name || '';
      const email = c.email || '';
      const role = c.jobRole || '';
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           role.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || c.status.toLowerCase() === statusFilter.toLowerCase();
      const score = c.engagementScore || 0;
      const matchesEngagement = score >= engagementRange[0] && score <= engagementRange[1];
      
      return matchesSearch && matchesStatus && matchesEngagement;
    });
  }, [candidates, searchTerm, statusFilter, engagementRange]);

  const stats = useMemo(() => ({
    total: candidates.length,
    active: candidates.filter(c => c.status.toLowerCase() === 'active').length,
    unresponsive: candidates.filter(c => c.status.toLowerCase() === 'unresponsive').length,
    highIntent: candidates.filter(c => (c.engagementScore || 0) > 80).length,
  }), [candidates]);

  // Handlers
  const toggleSelection = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === filteredCandidates.length ? [] : filteredCandidates.map(c => c._id));
  };

  const handleRowAction = (candidate, action) => {
    if (action === 'view') setActiveCandidate(candidate);
    if (action === 'mark_interested') updateMutation.mutate({ id: candidate._id, data: { status: 'interested' } });
    if (action === 'mark_unresponsive') updateMutation.mutate({ id: candidate._id, data: { status: 'unresponsive' } });
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-main font-inter">
      <div className="container-main max-w-[1440px] px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-outfit font-extrabold tracking-tight text-white mb-2">Candidate Pipeline</h1>
            <p className="text-dark-muted font-medium">Automated engagement tracking for {stats.total} candidates.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <HeaderActionButton 
              onClick={() => syncMutation.mutate()} 
              icon={<RefreshCw size={16} />} 
              label="Sync Pipeline" 
              loading={syncMutation.isPending}
            />
          </div>
        </div>

        <ConfirmModal 
          isOpen={confirmConfig.isOpen}
          onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
          onConfirm={confirmConfig.onConfirm}
          title={confirmConfig.title}
          message={confirmConfig.message}
          confirmText={confirmConfig.confirmText}
        />

        {/* AI Suggestions Section */}
        <AISuggestions 
          candidates={candidates} 
          onAction={(c, action) => {
            if (action === 'nudge') nudgeMutation.mutate(c._id);
            else if (action === 'mark_interested') updateMutation.mutate({ id: c._id, data: { status: 'interested' } });
            else if (action === 'view') setActiveCandidate(c);
          }} 
        />

        {/* Unified Control Bar */}
        <ControlBar 
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          engagementRange={engagementRange}
          setEngagementRange={setEngagementRange}
          onAddClick={() => setAddModalOpen(true)}
          stats={stats}
        />

        {/* Main Candidate Table */}
        {isLoading ? (
          <div className="glass-panel p-20 flex flex-col items-center justify-center gap-4 text-dark-muted">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <span className="text-sm font-semibold tracking-wide">Syncing operational data...</span>
          </div>
        ) : (
          <CandidateTable 
            candidates={filteredCandidates} 
            onSync={(id) => syncMutation.mutate(id)} 
            onNudge={(id) => nudgeMutation.mutate(id)}
            onDelete={(id) => {
              const candidate = candidates.find(c => c._id === id);
              setConfirmConfig({
                isOpen: true,
                title: 'Remove Candidate',
                message: `Are you sure you want to remove ${candidate?.name}? Their history and notes will be archived.`,
                confirmText: 'Remove',
                onConfirm: () => deleteMutation.mutate(id)
              });
            }}
            onRowClick={(c) => setActiveCandidate(c)}
            onAction={handleRowAction}
            selectedIds={selectedIds}
            toggleSelection={toggleSelection}
            toggleSelectAll={toggleSelectAll}
          />
        )}

        {/* Drawer Component */}
        {activeCandidate && (
          <CandidateDrawer 
            candidate={activeCandidate} 
            onClose={() => setActiveCandidate(null)}
            onAddNote={(content) => noteMutation.mutate({ id: activeCandidate._id, content })}
            onUpdateNote={(noteId, content) => updateNoteMutation.mutate({ candidateId: activeCandidate._id, noteId, content })}
            onDeleteNote={(noteId) => deleteNoteMutation.mutate({ candidateId: activeCandidate._id, noteId })}
          />
        )}

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-dark-card border border-primary/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] rounded-2xl px-6 py-4 flex items-center gap-8 backdrop-blur-xl ring-1 ring-white/5">
              <div className="flex items-center gap-3 pr-8 border-r border-dark-border">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                  {selectedIds.length}
                </div>
                <span className="text-sm font-bold tracking-tight text-white">Candidates Selected</span>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedIds([])}
                  className="px-4 py-2 text-sm font-bold text-dark-muted hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setConfirmConfig({
                      isOpen: true,
                      title: 'Delete Multiple Candidates',
                      message: `Are you sure you want to remove ${selectedIds.length} candidates? Their data will be archived and hidden from the pipeline.`,
                      confirmText: 'Remove Selected',
                      onConfirm: () => bulkDeleteMutation.mutate(selectedIds)
                    });
                  }}
                  className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-red-500/20 active:scale-95"
                  disabled={bulkDeleteMutation.isPending}
                >
                  <Trash2 size={16} />
                  {bulkDeleteMutation.isPending ? 'Removing...' : 'Delete Selected'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export default Pipeline;

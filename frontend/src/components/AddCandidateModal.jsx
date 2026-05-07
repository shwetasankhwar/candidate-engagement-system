import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addCandidate } from '../utils/api';
import useStore from '../store/useStore';
import './Modal.css';

const AddCandidateModal = () => {
  const queryClient = useQueryClient();
  const { isAddModalOpen, setAddModalOpen, addToast, recruiter } = useStore();
  const [formData, setFormData] = useState({ name: '', email: '', jobRole: '' });

  const mutation = useMutation({
    mutationFn: addCandidate,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      addToast(`Candidate ${data.name} onboarded!`, 'success');
      setAddModalOpen(false);
      setFormData({ name: '', email: '', jobRole: '' });
    },
    onError: (error) => {
      addToast(error.response?.data?.error || 'Failed to add candidate', 'error');
    }
  });

  if (!isAddModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      ...formData,
      ownedBy: recruiter.id
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-card">
        <div className="modal-header">
          <h3>Onboard New Candidate</h3>
          <button className="btn-close" onClick={() => setAddModalOpen(false)}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group-modal">
            <label>Full Name</label>
            <input 
              type="text" 
              required 
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="form-group-modal">
            <label>Email Address</label>
            <input 
              type="email" 
              required 
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value.trim()})}
            />
            {formData.email && formData.email.toLowerCase() === useStore.getState().recruiter.email.toLowerCase() && (
              <p className="field-error-hint" style={{ color: '#ff4d4d', fontSize: '11px', marginTop: '4px' }}>
                ⚠️ This is your recruiter email. Candidates should use a different ID.
              </p>
            )}
          </div>
          <div className="form-group-modal">
            <label>Job Role</label>
            <input 
              type="text" 
              required 
              placeholder="Senior Backend Engineer"
              value={formData.jobRole}
              onChange={(e) => setFormData({...formData, jobRole: e.target.value})}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setAddModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Onboarding...' : 'Register Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCandidateModal;

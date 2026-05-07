import React from 'react';
import { X, Mail, Phone, Calendar, MessageSquare, Clock, ArrowUpRight, ArrowDownRight, Edit2, Trash2, PlusCircle, Send, Zap, Check, RotateCcw } from 'lucide-react';

const CandidateDrawer = ({ candidate, onClose, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [isAddingNote, setIsAddingNote] = React.useState(false);
  const [noteContent, setNoteContent] = React.useState('');
  const [editingNoteId, setEditingNoteId] = React.useState(null);
  const [editContent, setEditContent] = React.useState('');

  if (!candidate) return null;

  const handleSubmitNote = async () => {
    if (!noteContent.trim()) return;
    await onAddNote(noteContent);
    setNoteContent('');
    setIsAddingNote(false);
  };

  const handleUpdateNote = async (noteId) => {
    if (!editContent.trim()) return;
    await onUpdateNote(noteId, editContent);
    setEditingNoteId(null);
    setEditContent('');
  };
  
  const engagementFactors = [
    { label: 'Response Recency', value: 'High', score: 85 },
    { label: 'Follow-up Efficiency', value: 'Moderate', score: 62 },
    { label: 'Interaction Depth', value: 'High', score: 90 },
  ];

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] animate-in fade-in duration-300" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-dark-card border-l border-dark-border z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
        <div className="p-6 border-b border-dark-border relative bg-dark-bg/20">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[10px] font-bold uppercase tracking-widest text-dark-muted">Candidate ID: {candidate._id.substring(candidate._id.length - 6)}</span>
            <button className="p-2 hover:bg-dark-bg rounded-lg text-dark-muted hover:text-dark-main transition-colors" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-dark-bg border border-dark-border flex items-center justify-center text-2xl font-bold text-dark-muted border-primary/20">
              {candidate.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-outfit font-bold text-dark-main mb-1">{candidate.name}</h2>
              <p className="text-primary text-sm font-medium mb-3">{candidate.jobRole}</p>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                candidate.status === 'active' ? 'bg-status-active/10 text-status-active border-status-active/20' : 
                candidate.status === 'interested' ? 'bg-primary/10 text-primary border-primary/20' : 
                'bg-dark-muted/10 text-dark-muted border-dark-border'
              }`}>
                {candidate.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-8">
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-dark-muted mb-4 px-1">Contact Info</h3>
            <div className="grid grid-cols-1 gap-3">
              <InfoRow icon={<Mail size={14} />} label={candidate.email} />
              <InfoRow icon={<Phone size={14} />} label={candidate.phone || 'No phone provided'} />
              <InfoRow icon={<Calendar size={14} />} label={`Added ${new Date(candidate.createdAt).toLocaleDateString()}`} />
            </div>
          </section>

          <section>
            <div className="flex justify-between items-center mb-4 px-1">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-dark-muted">Engagement Analysis</h3>
              <div className={`flex items-center gap-1 text-xs font-bold ${candidate.engagementTrend >= 0 ? 'text-status-active' : 'text-status-danger'}`}>
                {candidate.engagementTrend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(candidate.engagementTrend)}%
              </div>
            </div>
            <div className="bg-dark-bg/50 border border-dark-border rounded-2xl p-5">
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-outfit font-bold text-dark-main">{candidate.engagementScore}</span>
                <span className="text-dark-muted text-sm font-medium">/ 100</span>
              </div>
              <div className="space-y-4">
                {engagementFactors.map((f, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-dark-muted font-medium">{f.label}</span>
                      <span className="text-dark-main font-bold">{f.value}</span>
                    </div>
                    <div className="h-1.5 bg-dark-bg rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${f.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <div className="flex justify-between items-center mb-4 px-1">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-dark-muted">Recruiter Notes</h3>
              {!isAddingNote && (
                <button 
                  onClick={() => setIsAddingNote(true)}
                  className="text-[10px] font-bold text-primary flex items-center gap-1.5 hover:underline"
                >
                  <PlusCircle size={14} /> Add Note
                </button>
              )}
            </div>

            {isAddingNote && (
              <div className="mb-4 space-y-3 animate-in fade-in slide-in-from-top-2">
                <textarea 
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-4 text-sm text-dark-main outline-none focus:border-primary transition-all min-h-[100px]"
                  placeholder="Type your note here..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button 
                    onClick={handleSubmitNote}
                    className="btn bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold"
                  >
                    Save Note
                  </button>
                  <button 
                    onClick={() => setIsAddingNote(false)}
                    className="btn bg-dark-bg text-dark-muted px-4 py-2 rounded-lg text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {candidate.notes?.length > 0 ? (
                [...candidate.notes].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).map((note, i) => (
                  <div key={note._id || i} className="group bg-dark-bg/30 border border-dark-border/50 rounded-xl p-4 relative transition-all hover:border-primary/30">
                    {editingNoteId === note._id ? (
                      <div className="space-y-3">
                        <textarea 
                          className="w-full bg-dark-bg border border-primary/50 rounded-lg p-3 text-sm text-dark-main outline-none min-h-[80px]"
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button onClick={() => handleUpdateNote(note._id)} className="p-1 px-2 bg-primary/20 text-primary rounded text-[10px] font-bold flex items-center gap-1 hover:bg-primary/30">
                            <Check size={12} /> Save
                          </button>
                          <button onClick={() => setEditingNoteId(null)} className="p-1 px-2 bg-dark-bg text-dark-muted rounded text-[10px] font-bold hover:bg-dark-border">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between items-start mb-2">
                           <p className="text-sm text-dark-main leading-relaxed pr-8">{note.content}</p>
                           <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => {
                                 setEditingNoteId(note._id);
                                 setEditContent(note.content);
                               }}
                               className="p-1.5 hover:bg-dark-bg rounded text-dark-muted hover:text-primary transition-colors"
                             >
                               <Edit2 size={12} />
                             </button>
                             <button 
                               onClick={() => onDeleteNote(note._id)}
                               className="p-1.5 hover:bg-dark-bg rounded text-dark-muted hover:text-status-danger transition-colors"
                             >
                               <Trash2 size={12} />
                             </button>
                           </div>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-dark-muted font-medium">
                          <span className="text-dark-main">{note.author}</span>
                          <span>•</span>
                          <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                        </div>
                      </>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 border border-dashed border-dark-border rounded-xl text-dark-muted text-xs">
                  No notes recorded for this candidate.
                </div>
              )}
            </div>
          </section>

          <section className="pb-8">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-dark-muted mb-4 px-1">Activity Highlights</h3>
            <div className="space-y-4 px-1">
              <TimelineItem 
                icon={<Send size={12} />} 
                title="AI Nudge Sent" 
                time={candidate.lastContactedTime} 
                type="sent" 
              />
              <TimelineItem 
                icon={<MessageSquare size={12} />} 
                title="Direct Response Received" 
                time={candidate.lastResponseTime} 
                type="response" 
              />
            </div>
          </section>
        </div>

        {/* Action buttons removed per user request to simplify UI */}
      </div>
    </>
  );
};

const InfoRow = ({ icon, label }) => (
  <div className="flex items-center gap-3 text-sm text-dark-main bg-dark-bg/30 border border-dark-border/30 rounded-xl p-3">
    <div className="text-dark-muted">{icon}</div>
    <span className="font-medium">{label}</span>
  </div>
);

const TimelineItem = ({ icon, title, time, type }) => (
  <div className="flex gap-4 relative">
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 z-10 ${
      type === 'sent' ? 'bg-primary/20 text-primary border border-primary/20' : 'bg-status-active/20 text-status-active border border-status-active/20'
    }`}>
      {icon}
    </div>
    <div className="flex flex-col gap-0.5 pt-0.5">
      <h4 className="text-xs font-bold text-dark-main">{title}</h4>
      <span className="text-[10px] text-dark-muted font-medium">
        {time ? new Date(time).toLocaleString() : 'Not recorded'}
      </span>
    </div>
  </div>
);

export default CandidateDrawer;

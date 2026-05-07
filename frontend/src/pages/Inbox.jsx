import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, User, Sun, Pause, Play, MoreVertical, MessageSquare, Clock, Zap, ChevronLeft, Search as SearchIcon, RefreshCw } from 'lucide-react';
import { getInbox, getThread, sendReply, getAISuggestion, pollInbox } from '../utils/api';
import useStore from '../store/useStore';
import io from 'socket.io-client';
import './Inbox.css';

const Inbox = () => {
    const { recruiter, addToast } = useStore();
    const [conversations, setConversations] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [replyText, setReplyText] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const chatEndRef = useRef(null);
    const socketRef = useRef(null);

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await pollInbox();
            addToast('Syncing inbox...', 'info');
            // Socket will handle the refresh when poll finds something
            // But we can also refresh manually after a short delay
            setTimeout(fetchInbox, 2000);
        } catch (error) {
            addToast('Sync failed', 'error');
        } finally {
            setIsSyncing(false);
        }
    };

    const fetchInbox = async () => {
        if (!recruiter?.isLoggedIn) return;
        try {
            const data = await getInbox();
            setConversations(data);
        } catch (error) {
            console.error('Failed to fetch inbox:', error);
        }
    };

    const fetchThread = async (id) => {
        if (!recruiter?.isLoggedIn) return;
        setIsLoading(true);
        try {
            const data = await getThread(id);
            setMessages(data);
            scrollToBottom();
        } catch (error) {
            console.error('Failed to fetch thread:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Socket.io Setup
    useEffect(() => {
        socketRef.current = io(window.location.origin.replace('3001', '3000')); // Adjust if proxying
        
        socketRef.current.on('MESSAGE_RECEIVED', (message) => {
            // Update thread if open
            if (message.candidateId === selectedId) {
                setMessages(prev => [...prev.filter(m => m._id !== message._id), message]);
                scrollToBottom();
            }
            // Refresh sidebar
            fetchInbox();
        });

        socketRef.current.on('MESSAGES_READ', ({ candidateId }) => {
            setConversations(prev => prev.map(c => 
                c._id === candidateId ? { ...c, unreadCount: 0 } : c
            ));
        });

        return () => socketRef.current.disconnect();
    }, [selectedId]);

    useEffect(() => {
        fetchInbox();
    }, []);

    useEffect(() => {
        if (selectedId) {
            fetchThread(selectedId);
        }
    }, [selectedId]);

    const scrollToBottom = () => {
        setTimeout(() => {
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!replyText.trim() || !selectedId) return;

        try {
            const optimisticMsg = {
                _id: Date.now().toString(),
                text: replyText,
                sender: 'RECRUITER',
                timestamp: new Date().toISOString()
            };
            setMessages(prev => [...prev, optimisticMsg]);
            setReplyText('');
            scrollToBottom();

            await sendReply({ candidateId: selectedId, text: replyText });
            fetchInbox();
        } catch (error) {
            addToast('Failed to send message', 'error');
            console.error('Failed to send reply:', error);
        }
    };

    const handleGenerateAI = async () => {
        if (!selectedId) return;
        setIsGenerating(true);
        try {
            const { suggestion } = await getAISuggestion(selectedId);
            setReplyText(suggestion);
        } catch (error) {
            addToast('Failed to generate AI suggestion', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const selectedCandidate = conversations.find(c => c._id === selectedId);

    const formatTime = (date) => {
        if (!date) return '';
        const now = new Date();
        const d = new Date(date);
        if (now.toDateString() === d.toDateString()) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className="inbox-layout">
            <div className="inbox-sidebar glass-effect">
                <div className="sidebar-header">
                    <div className="header-top">
                        <h2>Inbox</h2>
                        <div className="flex items-center gap-2">
                            <span className="count-badge">{conversations.length} total</span>
                            <button 
                                onClick={handleSync}
                                disabled={isSyncing}
                                className={`p-2 rounded-lg bg-white/5 hover:bg-primary/10 text-dark-muted hover:text-primary transition-all border border-white/10 ${isSyncing ? 'animate-spin text-primary' : ''}`}
                                title="Force Sync Inbox"
                            >
                                <RefreshCw size={14} />
                            </button>
                        </div>
                    </div>
                    <div className="search-container">
                        <SearchIcon size={16} className="search-icon" />
                        <input 
                            type="text" 
                            placeholder="Search conversations..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="sidebar-list custom-scrollbar">
                    {conversations
                        .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
                        .map(c => (
                        <div 
                            key={c._id} 
                            className={`sidebar-item ${selectedId === c._id ? 'selected' : ''} ${c.unreadCount > 0 ? 'is-unread' : ''}`}
                            onClick={() => setSelectedId(c._id)}
                        >
                            <div className="item-avatar">
                                <User size={18} />
                                {c.unreadCount > 0 && <span className="unread-dot"></span>}
                            </div>
                            <div className="item-details">
                                <div className="item-row">
                                    <span className="item-name">{c.name}</span>
                                    <span className="item-time">
                                        {formatTime(c.lastMessage?.timestamp)}
                                    </span>
                                </div>
                                <div className="item-row">
                                    <p className="item-preview">
                                        {c.lastMessage?.sender === 'RECRUITER' ? 'Me: ' : ''}
                                        {c.lastMessage ? c.lastMessage.text : 'No messages yet'}
                                    </p>
                                    {c.unreadCount > 0 && <span className="unread-badge">{c.unreadCount}</span>}
                                </div>
                            </div>
                        </div>
                    ))}
                    {conversations.length === 0 && (
                        <div className="empty-sidebar">
                            <MessageSquare size={32} />
                            <p>No conversations found</p>
                        </div>
                    )}
                </div>
            </div>
 
            <div className="chat-area">
                {selectedId ? (
                    <div className="chat-container">
                        <div className="chat-header glass-effect">
                            <div className="header-left">
                                <button className="mobile-back" onClick={() => setSelectedId(null)}>
                                    <ChevronLeft size={24} />
                                </button>
                                <div className="header-avatar site-avatar">
                                    <User size={20} />
                                </div>
                                <div className="header-info">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-1.5 py-0.5 rounded">Candidate Profile</span>
                                    </div>
                                    <h3>{selectedCandidate?.name}</h3>
                                    <p>{selectedCandidate?.jobRole} • Recruiting Pipeline</p>
                                </div>
                            </div>
                            <div className="header-actions">
                                {/* Placeholders removed for cleaner UI as per user request */}
                            </div>
                        </div>

                        <div className="chat-messages custom-scrollbar">
                            {isLoading ? (
                                <div className="loading-state">
                                    <div className="spinner"></div>
                                    <p>Loading conversation...</p>
                                </div>
                            ) : (
                                <>
                                    <div className="chat-start-badge">
                                        <span>Beginning of conversation with {selectedCandidate?.name}</span>
                                    </div>
                                    {messages.map((m, idx) => (
                                        <div key={idx} className={`msg-group ${m.sender.toLowerCase()}`}>
                                            <div className="msg-bubble">
                                                <div className="msg-text">{m.text}</div>
                                                <div className="msg-meta">
                                                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={chatEndRef} />
                                </>
                            )}
                        </div>

                        <div className="chat-footer glass-effect">
                            <div className="footer-toolbar">
                                <button 
                                    className={`ai-suggest-btn ${isGenerating ? 'loading' : ''}`}
                                    onClick={handleGenerateAI}
                                    disabled={isGenerating}
                                >
                                    <Zap size={16} className="text-primary" />
                                    {isGenerating ? 'Generating...' : '⚡ AI Suggest Reply'}
                                </button>
                            </div>
                            <form onSubmit={handleSend} className="chat-input-row">
                                <textarea 
                                    rows="1"
                                    placeholder={`Write a message to ${selectedCandidate?.name.split(' ')[0]}...`}
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSend(e);
                                        }
                                    }}
                                />
                                <button type="submit" className="send-btn" disabled={!replyText.trim()}>
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className="empty-chat-state">
                        <div className="empty-art glass-effect shadow-[0_0_50px_rgba(255,179,0,0.1)]">
                            <MessageSquare size={48} className="icon-main text-primary animate-pulse" />
                            <div className="pulse-dots">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                        <h2>Your Inbox</h2>
                        <p>Select a candidate from the list to view the conversation history or start a new coordination.</p>
                        <div className="empty-stats">
                            <div className="stat">
                                <strong>{conversations.length}</strong>
                                <span>Active Chats</span>
                            </div>
                            <div className="stat">
                                <strong>{conversations.reduce((acc, curr) => acc + (curr.unreadCount || 0), 0)}</strong>
                                <span>Unread</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Inbox;

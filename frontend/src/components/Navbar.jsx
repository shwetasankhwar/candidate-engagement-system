import React, { useState, useEffect } from 'react';
import { Bell, Search, User, Briefcase, MessageSquare, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { globalSearch } from '../utils/api';
import NotificationBell from './NotificationBell';
import useStore from '../store/useStore';
import './Navbar.css';

const Navbar = () => {
    const { recruiter, setLoginModalOpen } = useStore();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length >= 2) {
                setIsSearching(true);
                try {
                    const data = await globalSearch(searchQuery);
                    setSearchResults(data);
                } catch (error) {
                    console.error('Search failed:', error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults(null);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    return (
        <nav className="navbar glass-effect">
            <div className="navbar-left">
                {/* Global Search Bar removed for cleaner UI as per user request */}
            </div>
            <div className="navbar-right">
                <NotificationBell />
                <div className="user-profile" onClick={() => setLoginModalOpen(true)}>
                    <div className="user-info">
                        <span className="user-name">{recruiter.isLoggedIn ? recruiter.name : 'Recruiter Mode'}</span>
                        <span className="user-role">{recruiter.isLoggedIn ? (recruiter.company || recruiter.email) : 'Click to Login'}</span>
                    </div>
                    <div className="user-avatar">
                        <User size={20} />
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

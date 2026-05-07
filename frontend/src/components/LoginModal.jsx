import React, { useState } from 'react';
import { X, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import useStore from '../store/useStore';
import { registerRecruiter, loginRecruiter } from '../utils/api';
import './LoginModal.css';

const LoginModal = () => {
    const { isLoginModalOpen, setLoginModalOpen, setRecruiter, recruiter, addToast } = useStore();
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: recruiter.name !== 'Sign In' ? recruiter.name : '',
        email: recruiter.email || '',
        password: ''
    });

    const loginMutation = useMutation({
        mutationFn: loginRecruiter,
        onSuccess: (data) => {
            setRecruiter({
                id: data.recruiter.id,
                name: data.recruiter.name,
                email: data.recruiter.email,
                company: data.recruiter.company,
                settings: data.recruiter.settings,
                token: data.token,
                isLoggedIn: true
            });
            addToast(`Welcome back, ${data.recruiter.name}!`, 'success');
            setLoginModalOpen(false);
            setFormData(prev => ({ ...prev, password: '' }));
        },
        onError: (err) => {
            addToast(err.response?.data?.error || 'Login failed', 'error');
        }
    });

    const registerMutation = useMutation({
        mutationFn: registerRecruiter,
        onSuccess: (data) => {
            setRecruiter({
                id: data.recruiter.id,
                name: data.recruiter.name,
                email: data.recruiter.email,
                company: data.recruiter.company,
                token: data.token,
                isLoggedIn: true
            });
            addToast('Registration successful! Session started.', 'success');
            setLoginModalOpen(false);
            setIsRegisterMode(false);
        },
        onError: (err) => {
            addToast(err.response?.data?.error || 'Registration failed', 'error');
        }
    });

    if (!isLoginModalOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isRegisterMode) {
            registerMutation.mutate(formData);
        } else {
            loginMutation.mutate({ 
                email: formData.email, 
                password: formData.password 
            });
        }
    };

    const handleLogout = () => {
        useStore.getState().logout();
        setIsRegisterMode(false);
        setFormData({ name: '', email: '', password: '' });
    };

    return (
        <div className="modal-overlay" onClick={() => setLoginModalOpen(false)}>
            <div className="modal-content login-modal glass-effect animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="title-area">
                        <div className="icon-badge">
                            <User size={24} />
                        </div>
                        <div>
                            <h2>{isRegisterMode ? 'Recruiter Registration' : 'Recruiter Login'}</h2>
                            <p>{isRegisterMode ? 'Create your professional account.' : 'Enter your credentials to access the portal.'}</p>
                        </div>
                    </div>
                    <button className="close-btn" onClick={() => setLoginModalOpen(false)}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {isRegisterMode && (
                        <div className="form-group animate-in slide-in-from-top-2">
                            <label>Full Name</label>
                            <div className="input-with-icon">
                                <User size={18} className="input-icon" />
                                <input 
                                    type="text" 
                                    placeholder="e.g. recruiters@company.com"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Work Email</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="input-icon" />
                            <input 
                                type="email" 
                                placeholder="recruiter@company.com"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input 
                                type={showPassword ? "text" : "password"} 
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                required
                            />
                            <button 
                                type="button" 
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="auth-mode-toggle">
                        <p>
                            {isRegisterMode ? 'Already have an account?' : (recruiter.isLoggedIn ? 'Want to use another account?' : "Don't have an account?")}
                            {!isRegisterMode && recruiter.isLoggedIn ? (
                                <button type="button" onClick={handleLogout} className="logout-toggle-btn">
                                    Logout Current Session
                                </button>
                            ) : (
                                <button type="button" onClick={() => setIsRegisterMode(!isRegisterMode)}>
                                    {isRegisterMode ? 'Login here' : 'Register here'}
                                </button>
                            )}
                        </p>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={() => setLoginModalOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loginMutation.isPending || registerMutation.isPending}>
                            {isRegisterMode 
                                ? (registerMutation.isPending ? 'Registering...' : 'Create Account') 
                                : (loginMutation.isPending ? 'Connecting...' : 'Access Portal')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginModal;

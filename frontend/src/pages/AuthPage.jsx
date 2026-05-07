import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus, Briefcase, ArrowRight } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import useStore from '../store/useStore';
import { registerRecruiter, loginRecruiter } from '../utils/api';
import './AuthPage.css';

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setRecruiter, addToast } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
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
      addToast(`Access granted. Welcome, ${data.recruiter.name}.`, 'success');
    },
    onError: (err) => {
      addToast(err.response?.data?.error || 'Authentication failed', 'error');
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
      addToast('Profile created. Welcome to Central Command.', 'success');
    },
    onError: (err) => {
      addToast(err.response?.data?.error || 'Registration failed', 'error');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegister) {
      registerMutation.mutate(formData);
    } else {
      loginMutation.mutate({ email: formData.email, password: formData.password });
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="auth-page">
      <div className="glow-background"></div>
      
      <div className="auth-card glass-card animate-in fade-in zoom-in duration-500">
        <div className="auth-branding">
          <div className="auth-logo">
            <Briefcase size={32} />
          </div>
          <h1>ENGAGE AI</h1>
          <p>{isRegister ? 'Initialize your recruiter profile' : 'Access the recruitment terminal'}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-field">
              <label>OPERATOR NAME</label>
              <div className="auth-input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-field">
            <label>COMMUNICATION EMAIL</label>
            <div className="auth-input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                placeholder="operator@system.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label>ACCESS KEY</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button className="auth-btn-primary" type="submit" disabled={isPending}>
            {isPending ? (
              <span className="animate-spin">...</span>
            ) : isRegister ? (
              <><UserPlus size={20} /> REGISTER PROFILE</>
            ) : (
              <><LogIn size={20} /> LOGIN</>
            )}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister ? (
            <p>Already have local clearance? <button onClick={() => setIsRegister(false)}>Authenticate here</button></p>
          ) : (
            <p>New operator? <button onClick={() => setIsRegister(true)}>Initialize profile</button></p>
          )}
        </div>
      </div>

      <div className="auth-footer">
        ENGAGE.AI // SECURE ACCESS PORTAL V2.0
      </div>
    </div>
  );
};

export default AuthPage;

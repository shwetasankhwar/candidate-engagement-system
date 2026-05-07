import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import './ConfirmModal.css';

const ConfirmModal = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title, 
    message, 
    confirmText = 'Delete', 
    cancelText = 'Cancel',
    type = 'danger' 
}) => {
    if (!isOpen) return null;

    return (
        <div className="confirm-modal-overlay">
            <div className="confirm-modal-container glass-effect animate-in zoom-in duration-200">
                <button className="close-btn" onClick={onClose}>
                    <X size={20} />
                </button>
                
                <div className="modal-icon-container">
                    <div className={`modal-icon ${type}`}>
                        <AlertCircle size={32} />
                    </div>
                </div>

                <div className="modal-content">
                    <h2 className="modal-title font-outfit">{title}</h2>
                    <p className="modal-message">{message}</p>
                </div>

                <div className="modal-footer">
                    <button className="btn-cancel" onClick={onClose}>
                        {cancelText}
                    </button>
                    <button 
                        className={`btn-confirm ${type}`} 
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;

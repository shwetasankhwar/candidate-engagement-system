class NotificationService {
    async notifyRecruiter(message, priority = 'normal') {
        const prefix = priority === 'high' ? '🚨 [HIGH PRIORITY ALERT]' : '🔔 [NOTIFICATION]';
        console.log(`${prefix} ${message}`);
        
        // In a real application, this could send an Email or Socket.io event
        // triggerAlert(message, priority); 
    }

    async logStatusChange(candidateName, oldStatus, newStatus) {
        console.log(`[ALERT] Candidate ${candidateName} status changed: ${oldStatus} -> ${newStatus}`);
    }
}

module.exports = new NotificationService();

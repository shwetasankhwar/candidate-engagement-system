const API_BASE = '/api';

// UI State & Elements
const pipelineBody = document.getElementById('pipeline-body');
const toastContainer = document.getElementById('toast-container');

// Utilities
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'check-circle' : (type === 'error' ? 'exclamation-circle' : 'info-circle');
    toast.innerHTML = `
        <i class="fas fa-${icon}" style="color: var(--${type === 'info' ? 'primary' : type})"></i>
        <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function getAvatar(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

function renderScoreRing(score) {
    const radius = 16;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    
    return `
        <div class="score-ring">
            <svg width="36" height="36">
                <circle class="score-circle score-bg" cx="18" cy="18" r="${radius}"></circle>
                <circle class="score-circle score-bar" cx="18" cy="18" r="${radius}" 
                    style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}; stroke: ${score > 70 ? 'var(--success)' : (score > 40 ? 'var(--warning)' : 'var(--danger)')}">
                </circle>
            </svg>
            <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 0.6rem; font-weight: 700;">
                ${score}
            </div>
        </div>
    `;
}

// Core Functions
async function refreshDashboard() {
    try {
        // Fetch Analytics
        const analyticsRes = await fetch(`${API_BASE}/analytics`);
        if (!analyticsRes.ok) throw new Error('Fetch analytics failed');
        const stats = await analyticsRes.json();
        
        document.getElementById('val-total').innerText = stats.total;
        document.getElementById('val-index').innerText = Math.round(stats.avgEngagementScore) + '%';
        document.getElementById('index-bar').style.width = stats.avgEngagementScore + '%';
        
        // Simulating Nudge Count (usually from a detailed logs API)
        document.getElementById('val-nudges').innerText = stats.total * 2 + 5; 

        // Fetch Candidates
        const candidatesRes = await fetch(`${API_BASE}/candidates`);
        if (!candidatesRes.ok) throw new Error('Fetch candidates failed');
        const candidates = await candidatesRes.json();
        
        pipelineBody.innerHTML = '';
        candidates.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div class="candidate-info">
                        <div class="avatar">${getAvatar(c.name)}</div>
                        <div>
                            <div style="font-weight: 600;">${c.name}</div>
                            <div style="color: var(--text-muted); font-size: 0.75rem;">${c.jobRole}</div>
                        </div>
                    </div>
                </td>
                <td><span class="status-tag tag-${c.status}">${c.status}</span></td>
                <td>${renderScoreRing(c.engagementScore)}</td>
                <td>
                    <div style="font-size: 0.85rem;">${new Date(c.lastResponseTime).toLocaleDateString()}</div>
                    <div style="color: var(--text-muted); font-size: 0.7rem;">${new Date(c.lastResponseTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                </td>
                <td>
                    <div style="font-weight: 600;">${c.followUpCount} <span style="color: var(--text-muted); font-weight: 400;">/ 5</span></div>
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-action" onclick="openReplyModal('${c._id}')" title="Simulate Response"><i class="fas fa-reply"></i></button>
                        <button class="btn-action" title="View Profile"><i class="fas fa-external-link-alt"></i></button>
                    </div>
                </td>
            `;
            pipelineBody.appendChild(row);
        });
    } catch (err) {
        showToast('Failed to sync dashboard data', 'error');
    }
}

// Event Listeners
document.getElementById('btn-sync').addEventListener('click', async () => {
    const btn = document.getElementById('btn-sync');
    btn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i>';
    try {
        const res = await fetch(`${API_BASE}/send-followup`, { method: 'POST' });
        if (!res.ok) throw new Error('Follow-up trigger failed');
        showToast('AI Monitoring Engine synced and process completed.', 'success');
        await refreshDashboard();
    } finally {
        btn.innerHTML = '<i class="fas fa-sync-alt"></i>';
    }
});

// Modals
const modalAdd = document.getElementById('modal-add');
const modalReply = document.getElementById('modal-reply');

document.getElementById('btn-add-plus').addEventListener('click', () => modalAdd.style.display = 'flex');
document.getElementById('btn-cancel-can').addEventListener('click', () => modalAdd.style.display = 'none');

document.getElementById('btn-save-can').addEventListener('click', async () => {
    const name = document.getElementById('inp-name').value;
    const email = document.getElementById('inp-email').value;
    const jobRole = document.getElementById('inp-role').value;

    if (!name || !email) return showToast('Please fill required fields', 'error');

    try {
        const res = await fetch(`${API_BASE}/add-candidate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, jobRole })
        });
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to add candidate');
        }
        modalAdd.style.display = 'none';
        showToast(`Candidate ${name} onboarded successfully!`, 'success');
        refreshDashboard();
    } catch (err) {
        showToast('Failed to add candidate', 'error');
    }
});

window.openReplyModal = (id) => {
    document.getElementById('reply-id').value = id;
    modalReply.style.display = 'flex';
};

document.getElementById('btn-cancel-reply').addEventListener('click', () => modalReply.style.display = 'none');

document.getElementById('btn-confirm-reply').addEventListener('click', async () => {
    const id = document.getElementById('reply-id').value;
    const reply = document.getElementById('reply-text').value;

    if (!reply) return showToast('Message cannot be empty', 'error');

    try {
        const res = await fetch(`${API_BASE}/receive-response`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ candidateId: id, reply })
        });
        if (!res.ok) throw new Error('Failed to process response');
        modalReply.style.display = 'none';
        showToast('Response interpreted and candidate updated.', 'success');
        refreshDashboard();
    } catch (err) {
        showToast('Error interpreting response', 'error');
    }
});

// Sidebar Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        showToast(`Switched to ${item.dataset.tab} tab.`, 'info');
    });
});

let socket;

function initSocket() {
    socket = io();
    
    socket.on('connect', () => showToast('Connected to Real-time Sync', 'success'));
    
    socket.on('candidate.registered', (payload) => {
        showToast(`New Candidate: ${payload.candidateId}`, 'info');
        refreshDashboard();
    });

    socket.on('followup.sent', (payload) => {
        showToast(`AI Nudge sent to ${payload.name}`, 'info');
        refreshDashboard();
    });

    socket.on('candidate.responded', (payload) => {
        showToast(`${payload.name} responded (${payload.intent.toUpperCase()})`, 'success');
        refreshDashboard();
    });
    
    socket.on('candidate.unresponsive', (payload) => {
        showToast(`${payload.name} is now unresponsive`, 'warning');
        refreshDashboard();
    });
}

// Initial Load
refreshDashboard();
initSocket();
setInterval(refreshDashboard, 60000); // Back up polling

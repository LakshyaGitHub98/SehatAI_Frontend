/* ============================================================
   SehatAI – result.js
   Chat history / result page
   ============================================================ */

function showToast(message, type = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3500);
}

function formatDate(isoStr) {
  try {
    return new Date(isoStr).toLocaleString([], {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch (_) { return ''; }
}

function renderHistory() {
  const container = document.getElementById('historyContent');
  if (!container) return;

  let sessions = [];
  try {
    sessions = JSON.parse(localStorage.getItem('sehat_sessions') || '[]');
  } catch (_) {}

  if (sessions.length === 0) {
    container.innerHTML = `
      <div class="history-empty">
        <div class="history-empty-icon">📋</div>
        <h3>No history yet</h3>
        <p>Your conversations will appear here after you chat with SehatAI.</p>
        <a href="dashboard.html" class="btn-primary" style="margin-top:16px;">Start Chatting →</a>
      </div>
    `;
    return;
  }

  // Render newest first
  const reversed = [...sessions].reverse();
  container.innerHTML = '';

  reversed.forEach((session, i) => {
    const firstUserMsg = session.messages.find(m => m.role === 'user');
    const title = firstUserMsg
      ? firstUserMsg.content.slice(0, 60) + (firstUserMsg.content.length > 60 ? '…' : '')
      : `Session ${sessions.length - i}`;

    const card = document.createElement('div');
    card.className = 'history-session';

    const header = document.createElement('div');
    header.className = 'history-session-header';
    header.innerHTML = `
      <span class="history-session-title">${escapeHtml(title)}</span>
      <span class="history-session-date">${formatDate(session.date)}</span>
    `;

    const messages = document.createElement('div');
    messages.className = 'history-messages';
    messages.style.display = 'none'; // collapsed by default

    session.messages.forEach(msg => {
      const isUser = msg.role === 'user';
      const msgEl = document.createElement('div');
      msgEl.className = `history-msg ${isUser ? 'hm-user' : 'hm-bot'}`;
      msgEl.innerHTML = `
        <div class="hm-role">${isUser ? '👤 You' : '🤖 SehatAI'}</div>
        <div class="hm-text">${escapeHtml(msg.content).replace(/\n/g, '<br>')}</div>
      `;
      messages.appendChild(msgEl);
    });

    // Toggle expand/collapse
    header.addEventListener('click', () => {
      const isOpen = messages.style.display !== 'none';
      messages.style.display = isOpen ? 'none' : 'flex';
    });

    card.appendChild(header);
    card.appendChild(messages);
    container.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ---- Clear All ---- */
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all conversation history?')) {
      localStorage.removeItem('sehat_sessions');
      renderHistory();
      showToast('History cleared.', 'info');
    }
  });
}

/* ---- Sidebar & Logout ---- */
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('sehat_token');
    localStorage.removeItem('sehat_user');
    window.location.href = 'login.html';
  });
}

const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.getElementById('sidebar');
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

/* ---- User Info ---- */
try {
  const user = JSON.parse(localStorage.getItem('sehat_user') || '{}');
  const name = user.name || user.email || 'User';
  const el = document.getElementById('sidebarName');
  const av = document.getElementById('sidebarAvatar');
  if (el) el.textContent = name;
  if (av) av.textContent = name[0].toUpperCase();
} catch (_) {}

/* ---- Init ---- */
renderHistory();
/* ============================================================
   SehatAI – chat.js
   Dashboard chatbot: send messages, render bubbles, streaming
   ============================================================ */

/* ---- Shared Helpers ---- */
function showToast(message, type = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3500);
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/* ---- State ---- */
let chatHistory = [];
let isSending = false;

/* ---- DOM References ---- */
const chatContainer = document.getElementById('chatContainer');
const chatInput     = document.getElementById('chatInput');
const sendBtn       = document.getElementById('sendBtn');
const clearChatBtn  = document.getElementById('clearChatBtn');
const logoutBtn     = document.getElementById('logoutBtn');

/* ---- User Info in Sidebar ---- */
function initUserInfo() {
  try {
    const user = JSON.parse(localStorage.getItem('sehat_user') || '{}');
    const name = user.name || user.email || 'User';
    const initial = name[0].toUpperCase();
    const el = document.getElementById('sidebarName');
    const av = document.getElementById('sidebarAvatar');
    if (el) el.textContent = name;
    if (av) av.textContent = initial;
  } catch (_) {}
}

/* ---- Render Welcome Screen ---- */
function renderWelcome() {
  chatContainer.innerHTML = `
    <div class="chat-welcome">
      <div class="chat-welcome-icon">🩺</div>
      <h3>SehatAI Assistant</h3>
      <p>Hi there! I'm your personal AI health assistant. Ask me about symptoms, general wellness, or anything health-related.</p>
      <div class="chat-suggestions">
        <button class="suggestion-chip" data-q="I have a headache and mild fever. What should I do?">🤕 Headache & fever</button>
        <button class="suggestion-chip" data-q="What are good habits for better sleep?">😴 Sleep tips</button>
        <button class="suggestion-chip" data-q="How much water should I drink daily?">💧 Hydration advice</button>
        <button class="suggestion-chip" data-q="I feel stressed and anxious. Any suggestions?">🧘 Stress relief</button>
      </div>
    </div>
  `;

  // Suggestion chip click
  chatContainer.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chatInput.value = chip.dataset.q;
      sendMessage();
    });
  });
}

/* ---- Render a message bubble ---- */
function renderMessage(role, text) {
  const isUser = role === 'user';

  const row = document.createElement('div');
  row.className = `msg-row ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = isUser ? 'U' : 'AI';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  const content = document.createElement('div');
  content.innerHTML = formatMarkdown(text);

  const time = document.createElement('div');
  time.className = 'msg-time';
  time.textContent = formatTime();

  bubble.appendChild(content);
  bubble.appendChild(time);

  if (isUser) {
    row.appendChild(bubble);
    row.appendChild(avatar);
  } else {
    row.appendChild(avatar);
    row.appendChild(bubble);
  }

  // Remove welcome screen if present
  const welcome = chatContainer.querySelector('.chat-welcome');
  if (welcome) welcome.remove();

  chatContainer.appendChild(row);
  scrollToBottom();
  return row;
}

/* ---- Typing indicator ---- */
function showTyping() {
  const row = document.createElement('div');
  row.className = 'typing-indicator';
  row.id = 'typingIndicator';

  row.innerHTML = `
    <div class="msg-avatar">AI</div>
    <div class="msg-bubble">
      <div class="t-dot"></div>
      <div class="t-dot"></div>
      <div class="t-dot"></div>
    </div>
  `;
  chatContainer.appendChild(row);
  scrollToBottom();
}

function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

/* ---- Scroll helpers ---- */
function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

/* ---- Minimal markdown formatter ---- */
function formatMarkdown(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

/* ---- Send message ---- */
async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text || isSending) return;

  const token = localStorage.getItem('sehat_token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  isSending = true;
  sendBtn.disabled = true;
  chatInput.value = '';
  chatInput.style.height = 'auto';

  // Add to history and render user bubble
  chatHistory.push({ role: 'user', content: text });
  renderMessage('user', text);

  showTyping();

  try {
    const res = await apiRequest('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: text, history: chatHistory }),
    });

    hideTyping();

    if (!res) return; // 401 redirect handled by apiRequest

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.message || 'Failed to get a response. Please try again.', 'error');
      renderMessage('bot', '⚠️ Sorry, I encountered an error. Please try again in a moment.');
      return;
    }

    const data = await res.json();
    const reply = data.reply || data.message || data.response || 'I\'m sorry, I couldn\'t generate a response.';

    chatHistory.push({ role: 'assistant', content: reply });
    renderMessage('bot', reply);

    // Persist to localStorage
    saveHistory();

  } catch (err) {
    hideTyping();
    showToast('Network error. Please check your connection.', 'error');
    renderMessage('bot', '⚠️ Network issue. Please check your internet connection and try again.');
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    chatInput.focus();
  }
}

/* ---- Persist chat history ---- */
function saveHistory() {
  try {
    const existing = JSON.parse(localStorage.getItem('sehat_sessions') || '[]');
    const session = {
      id: Date.now(),
      date: new Date().toISOString(),
      messages: [...chatHistory],
    };
    // Update latest or push new
    if (existing.length > 0 && existing[existing.length - 1].id === (window._sessionId || 0)) {
      existing[existing.length - 1] = session;
    } else {
      existing.push(session);
    }
    window._sessionId = session.id;
    localStorage.setItem('sehat_sessions', JSON.stringify(existing.slice(-20)));
  } catch (_) {}
}

/* ---- Clear chat ---- */
if (clearChatBtn) {
  clearChatBtn.addEventListener('click', () => {
    chatHistory = [];
    renderWelcome();
    showToast('Chat cleared.', 'info');
  });
}

/* ---- Logout ---- */
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('sehat_token');
    localStorage.removeItem('sehat_user');
    window.location.href = 'login.html';
  });
}

/* ---- Input: send on Enter (Shift+Enter = newline) ---- */
if (chatInput) {
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize textarea
  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
  });
}

if (sendBtn) {
  sendBtn.addEventListener('click', sendMessage);
}

/* ---- Sidebar Toggle (mobile) ---- */
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.getElementById('sidebar');
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

/* ---- Init ---- */
initUserInfo();
renderWelcome();
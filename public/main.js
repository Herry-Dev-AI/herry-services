// Mobile menu
document.getElementById('menuBtn').addEventListener('click', () => {
  const links = document.querySelector('.nav-links');
  links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
  if (links.style.display === 'flex') {
    links.style.flexDirection = 'column';
    links.style.position = 'absolute';
    links.style.top = '64px';
    links.style.left = '0';
    links.style.right = '0';
    links.style.background = '#0a0a0f';
    links.style.padding = '20px';
    links.style.borderBottom = '1px solid #1a1a2e';
  }
});

// Demo chat
const demoChat = document.getElementById('demoChat');
const demoInput = document.getElementById('demoInput');
const demoSend = document.getElementById('demoSend');

demoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendDemo();
});
demoSend.addEventListener('click', sendDemo);

async function sendDemo() {
  const text = demoInput.value.trim();
  if (!text || demoSend.disabled) return;

  appendDemoMsg(text, 'user');
  demoInput.value = '';
  demoSend.disabled = true;
  demoSend.textContent = '...';

  const loadingId = appendDemoLoading();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: text }] }),
    });
    const data = await res.json();
    removeDemoLoading(loadingId);
    appendDemoMsg(res.ok ? data.reply : ('Error: ' + (data.error || 'unknown')), 'bot');
  } catch {
    removeDemoLoading(loadingId);
    appendDemoMsg('Network error. Is the server running?', 'bot');
  } finally {
    demoSend.disabled = false;
    demoSend.textContent = 'Send';
  }
}

function appendDemoMsg(text, role) {
  const div = document.createElement('div');
  div.className = `demo-msg ${role}`;
  div.innerHTML = `<div class="demo-avatar">${role === 'user' ? 'You' : 'AI'}</div><div class="demo-bubble">${escapeHtml(text)}</div>`;
  demoChat.appendChild(div);
  demoChat.scrollTop = demoChat.scrollHeight;
}

function appendDemoLoading() {
  const div = document.createElement('div');
  div.className = 'demo-msg bot typing';
  div.id = 'demo-loading';
  div.innerHTML = `<div class="demo-avatar">AI</div><div class="demo-bubble"></div>`;
  demoChat.appendChild(div);
  demoChat.scrollTop = demoChat.scrollHeight;
  return 'demo-loading';
}

function removeDemoLoading(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function escapeHtml(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

// Contact form
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.disabled = true; btn.textContent = 'Sending...';
  const data = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    message: document.getElementById('message').value,
  };
  try {
    await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    btn.textContent = 'Sent! ✅';
    e.target.reset();
    setTimeout(() => { btn.textContent = 'Send Message'; btn.disabled = false; }, 2000);
  } catch {
    btn.textContent = 'Failed, try again';
    btn.disabled = false;
  }
});

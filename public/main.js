// ===========================================
// Vanta.TOPOLOGY 3D Animated Background
// ===========================================
if (typeof VANTA !== 'undefined') {
  VANTA.TOPOLOGY({
    el: '#vanta-hero',
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    minHeight: 200.00,
    minWidth: 200.00,
    scale: 1.50,
    scaleMobile: 1.00,
    color: 0x00b8d4,
    backgroundColor: 0xf8f6f0
  });
}

// ===========================================
// AOS Scroll Animations
// ===========================================
if (typeof AOS !== 'undefined') {
  AOS.init({
    duration: 700,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60
  });
}

// ===========================================
// Mobile Menu
// ===========================================
const menuBtn = document.getElementById('menuBtn');
const mobileOverlay = document.getElementById('mobileOverlay');
const body = document.body;
const nav = document.getElementById('nav');

menuBtn.addEventListener('click', () => {
  body.classList.toggle('mobile-open');
  mobileOverlay.classList.toggle('open');
  menuBtn.innerHTML = body.classList.contains('mobile-open')
    ? '<i class="fas fa-times"></i>'
    : '<i class="fas fa-bars"></i>';
});

mobileOverlay.addEventListener('click', closeMobile);
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', closeMobile));

function closeMobile() {
  body.classList.remove('mobile-open');
  mobileOverlay.classList.remove('open');
  menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
}

// ===========================================
// Navbar scroll & progress bar
// ===========================================
const scrollProgress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
  if (scrollProgress) {
    const h = document.documentElement;
    const pct = (window.scrollY / (h.scrollHeight - h.clientHeight)) * 100;
    scrollProgress.style.width = pct + '%';
  }
}, { passive: true });

// ===========================================
// Button Ripple
// ===========================================
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `left:${e.clientX - rect.left}px;top:${e.clientY - rect.top}px;width:${size}px;height:${size}px`;
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// ===========================================
// FAQ Accordion
// ===========================================
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(el => {
      el.classList.remove('open');
    });
    if (!isOpen) {
      item.classList.add('open');
    }
  });
});

// ===========================================
// Demo Chat
// ===========================================
const demoChat = document.getElementById('demoChat');
const demoInput = document.getElementById('demoInput');
const demoSend = document.getElementById('demoSend');

if (demoInput && demoSend) {
  demoInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') sendDemo();
  });
  demoSend.addEventListener('click', sendDemo);
}

async function sendDemo() {
  const text = demoInput.value.trim();
  if (!text || demoSend.disabled) return;

  appendDemoMsg(text, 'user');
  demoInput.value = '';
  demoSend.disabled = true;
  demoSend.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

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
    demoSend.innerHTML = 'Send <i class="fas fa-arrow-right"></i>';
  }
}

function appendDemoMsg(text, role) {
  const div = document.createElement('div');
  div.className = `demo-msg ${role}`;
  div.innerHTML = `
    <div class="demo-avatar">${role === 'bot' ? '<i class="fas fa-bolt" style="font-size:12px"></i>' : 'You'}</div>
    <div class="demo-bubble">${escapeHtml(text)}</div>`;
  if (demoChat) {
    demoChat.appendChild(div);
    demoChat.scrollTop = demoChat.scrollHeight;
  }
}

function appendDemoLoading() {
  const div = document.createElement('div');
  div.className = 'demo-msg bot';
  div.id = 'demo-loading';
  div.innerHTML = `<div class="demo-avatar"><i class="fas fa-bolt" style="font-size:12px"></i></div><div class="demo-bubble"><div class="typing-indicator"><span></span><span></span><span></span></div></div>`;
  if (demoChat) {
    demoChat.appendChild(div);
    demoChat.scrollTop = demoChat.scrollHeight;
  }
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

// ===========================================
// Contact Form
// ===========================================
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          email: document.getElementById('email').value,
          message: document.getElementById('message').value,
        }),
      });
      btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
      e.target.reset();
      setTimeout(() => { btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message'; btn.disabled = false; }, 2000);
    } catch {
      btn.innerHTML = 'Failed, try again';
      btn.disabled = false;
    }
  });
}

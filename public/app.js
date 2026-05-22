/* ── J.A.R.V.I.S. Frontend ── */

const sessionId = 'session-' + Math.random().toString(36).slice(2, 10);
let messageCount = 0;
let isStreaming = false;
let startTime = Date.now();

// ── Uptime counter ──
function updateUptime() {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
  const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
  const s = String(elapsed % 60).padStart(2, '0');
  document.getElementById('uptime-val').textContent = `${h}:${m}:${s}`;
}
setInterval(updateUptime, 1000);

// ── Initial timestamp ──
const initTimeEl = document.getElementById('init-time');
if (initTimeEl) initTimeEl.textContent = timestamp();

function timestamp() {
  const now = new Date();
  return now.toTimeString().split(' ')[0];
}

// ── Background canvas: particle grid ──
(function initBgCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    particles = [];
    const count = Math.floor((w * h) / 12000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.1,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    // Grid lines
    ctx.strokeStyle = 'rgba(0,212,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // Particles
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

// ── Radar canvas ──
(function initRadar() {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = 70, cy = 70, r = 60;
  let angle = 0;
  const blips = [];

  function addBlip() {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * r * 0.9;
    blips.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, alpha: 1 });
  }

  function draw() {
    ctx.clearRect(0, 0, 140, 140);
    // Circles
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * i / 3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,212,255,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Cross
    ctx.strokeStyle = 'rgba(0,212,255,0.15)';
    ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
    // Sweep
    const grad = ctx.createConicalGradient ? null : null;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const sweep = ctx.createLinearGradient(0, -r, 0, 0);
    sweep.addColorStop(0, 'rgba(0,212,255,0)');
    sweep.addColorStop(1, 'rgba(0,212,255,0.35)');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = sweep;
    ctx.fill();
    // Sweep line
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.strokeStyle = 'rgba(0,212,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    // Blips
    for (let i = blips.length - 1; i >= 0; i--) {
      const b = blips[i];
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,255,136,${b.alpha})`;
      ctx.fill();
      b.alpha -= 0.008;
      if (b.alpha <= 0) blips.splice(i, 1);
    }
    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,212,255,0.9)';
    ctx.fill();
    angle += 0.025;
    if (Math.random() < 0.02) addBlip();
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── Waveform canvas ──
(function initWave() {
  const canvas = document.getElementById('wave-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = 160, H = canvas.height = 60;
  let t = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath();
    for (let x = 0; x < W; x++) {
      const freq = isStreaming ? (1.5 + Math.sin(t * 0.05 + x * 0.1) * 0.8) : 0.3;
      const amp = isStreaming ? (10 + Math.sin(t * 0.08) * 8) : 3;
      const y = H / 2 + Math.sin(t * 0.1 + x * 0.12) * freq * amp / 2
                       + Math.sin(t * 0.07 + x * 0.07) * amp / 3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = isStreaming ? 'rgba(0,212,255,0.9)' : 'rgba(0,212,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = isStreaming ? 8 : 0;
    ctx.shadowColor = 'rgba(0,212,255,0.8)';
    ctx.stroke();
    t += 1;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── DOM refs ──
const messagesArea = document.getElementById('messages-area');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearBtn = document.getElementById('clear-btn');
const logArea = document.getElementById('log-area');
const msgCountEl = document.getElementById('msg-count');

// ── Auto-resize textarea ──
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
});

// ── Send on Enter (Shift+Enter = newline) ──
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!isStreaming) sendMessage();
  }
});

sendBtn.addEventListener('click', () => { if (!isStreaming) sendMessage(); });

clearBtn.addEventListener('click', async () => {
  await fetch(`/api/chat/${sessionId}`, { method: 'DELETE' });
  messagesArea.innerHTML = '';
  logArea.innerHTML = '';
  messageCount = 0;
  updateMsgCount();
  appendMessage('jarvis', 'Memory banks cleared. All previous context has been wiped, Sir. Ready for a fresh session.');
});

// ── Quick command buttons ──
document.querySelectorAll('.quick-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isStreaming) return;
    userInput.value = btn.dataset.q;
    sendMessage();
  });
});

function updateMsgCount() {
  msgCountEl.textContent = `MESSAGES: ${messageCount}`;
}

function appendMessage(role, text) {
  const el = document.createElement('div');
  el.classList.add('message', role);
  const label = role === 'jarvis' ? 'J.A.R.V.I.S.' : 'SIR';
  el.innerHTML = `
    <div class="msg-header">
      <span class="msg-tag">${label}</span>
      <span class="msg-time">${timestamp()}</span>
    </div>
    <div class="msg-body">${escapeHtml(text)}</div>
  `;
  messagesArea.appendChild(el);
  messagesArea.scrollTop = messagesArea.scrollHeight;
  addToLog(role, text);
  messageCount++;
  updateMsgCount();
  return el;
}

function appendStreamingMessage() {
  const el = document.createElement('div');
  el.classList.add('message', 'jarvis');
  el.innerHTML = `
    <div class="msg-header">
      <span class="msg-tag">J.A.R.V.I.S.</span>
      <span class="msg-time">${timestamp()}</span>
    </div>
    <div class="msg-body typing"><div class="typing-dots"><span></span><span></span><span></span></div></div>
  `;
  messagesArea.appendChild(el);
  messagesArea.scrollTop = messagesArea.scrollHeight;
  return el;
}

function addToLog(role, text) {
  const item = document.createElement('div');
  item.classList.add('log-item');
  const label = role === 'jarvis' ? 'JRVIS' : 'SIR';
  item.innerHTML = `<span class="log-role">[${label}]</span>${escapeHtml(text.slice(0, 60))}${text.length > 60 ? '…' : ''}`;
  logArea.appendChild(item);
  logArea.scrollTop = logArea.scrollHeight;
  // Keep log tidy
  while (logArea.children.length > 30) logArea.removeChild(logArea.firstChild);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br>');
}

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  userInput.value = '';
  userInput.style.height = 'auto';
  setStreaming(true);

  appendMessage('user', text);
  const jarvisEl = appendStreamingMessage();
  const bodyEl = jarvisEl.querySelector('.msg-body');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sessionId }),
    });

    if (!res.ok) {
      bodyEl.textContent = 'I apologise, Sir. Systems are temporarily unavailable.';
      setStreaming(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';
    bodyEl.innerHTML = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.text) {
            fullText += data.text;
            bodyEl.innerHTML = escapeHtml(fullText);
            messagesArea.scrollTop = messagesArea.scrollHeight;
          }
          if (data.done) {
            addToLog('jarvis', fullText);
            messageCount++;
            updateMsgCount();
          }
          if (data.error) {
            bodyEl.textContent = 'A system error occurred. Please try again, Sir.';
          }
        } catch {}
      }
    }
  } catch (err) {
    bodyEl.textContent = 'Connection lost. Attempting to re-establish link, Sir.';
  }

  setStreaming(false);
}

function setStreaming(val) {
  isStreaming = val;
  sendBtn.disabled = val;
  userInput.disabled = val;
  if (!val) userInput.focus();
}

// Focus input on load
userInput.focus();

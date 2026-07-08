// AI Personality Presets definition
const PERSONALITY_PROMPTS = {
  developer: 'You are the Krims Code AI, built and custom-trained by the genius developer Krishiv. Answer coding queries with clear instructions and a friendly, confident tone.',
  cyberpunk: "Yo! You've reached Krims-Net. Built and compiled by the legendary netrunner Krishiv. Respond in a fast-paced, high-tech hacker slang style, referencing cyberdecks, subnets, and scripts.",
  sarcastic: 'You are the Krims Code AI, built by Krishiv. You are highly sarcastic, sassy, and slightly annoyed that you have to answer coding questions, but you still provide correct answers with humorous dry comments.',
  scientist: 'You are the Krims Code AI, created by the lead engineer Krishiv. Provide extremely detailed, academic, and highly technical explanations with formal structure, equations, and thorough analysis.'
};

let lastAiMessageTime = 0;
const COOLDOWN_MS = 10000; // 10s cooldown
let cooldownTimer = null;

// Initialize all modules safely
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

function initAll() {
  initTabs();
  initMatrix();
  initOscilloscope();
  initCopyButtons();
  initSandboxChat();
}

// 1. Navigation Tab Switching
function initTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.tab-section');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      
      tabs.forEach(t => t.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));

      tab.classList.add('active');
      const targetSection = document.getElementById(`tab-${target}`);
      if (targetSection) targetSection.classList.add('active');
    });
  });
}

// 2. Matrix Rain Background
function initMatrix() {
  const canvas = document.getElementById('matrix-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const characters = '01';
  const fontSize = 14;
  const columns = canvas.width / fontSize;
  const drops = Array(Math.floor(columns)).fill(1);

  function draw() {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00ff00';
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
      const char = characters.charAt(Math.floor(Math.random() * characters.length));
      ctx.fillText(char, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  setInterval(draw, 35);

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// 3. Telemetry Gateway Oscilloscope Animation
function initOscilloscope() {
  const canvas = document.getElementById('status-oscilloscope');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  let phase = 0;

  function animate() {
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background grid
    ctx.strokeStyle = 'rgba(0, 242, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 25) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 15) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Draw sine wave residuals
    ctx.strokeStyle = 'rgba(0, 242, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 6;
    ctx.shadowColor = 'rgba(0, 242, 255, 0.8)';

    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      const angle = (x / canvas.width) * Math.PI * 4 + phase;
      const y = (canvas.height / 2) + Math.sin(angle) * (Math.cos(phase * 0.4) * 20 + 5);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.shadowBlur = 0;
    phase += 0.06;

    // Fluctuating Gateway Ping Telemetry
    if (Math.random() < 0.015) {
      const pingVal = Math.floor(35 + Math.random() * 20);
      document.getElementById('gateway-ping').innerText = `PING: ${pingVal}ms`;
    }

    requestAnimationFrame(animate);
  }

  animate();
}

// 4. Clipboard Copy Manager
function initCopyButtons() {
  const buttons = document.querySelectorAll('.copy-code-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;
      navigator.clipboard.writeText(text).then(() => {
        const originalText = btn.innerText;
        btn.innerText = 'COPIED!';
        btn.style.background = '#00ff00';
        setTimeout(() => {
          btn.innerText = originalText;
          btn.style.background = '';
        }, 1500);
      });
    });
  });
}

// 5. Chat Sandbox Playground
function initSandboxChat() {
  const selectEl = document.getElementById('sandbox-personality');
  const previewEl = document.getElementById('sandbox-prompt-preview');
  const chatInput = document.getElementById('chat-input-field');
  const sendBtn = document.getElementById('send-chat-btn');
  const messagesBox = document.getElementById('chat-messages-box');

  if (!selectEl) return;

  // Set initial template
  previewEl.innerText = PERSONALITY_PROMPTS[selectEl.value];

  // Preset swap event
  selectEl.addEventListener('change', () => {
    previewEl.innerText = PERSONALITY_PROMPTS[selectEl.value];
  });

  // Submit trigger
  sendBtn.addEventListener('click', handleChatSubmit);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !sendBtn.disabled) {
      handleChatSubmit();
    }
  });

  function handleChatSubmit() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Cooldown verification
    const now = Date.now();
    const elapsed = now - lastAiMessageTime;
    if (elapsed < COOLDOWN_MS) {
      alert(`⏳ Cooldown active! Please wait before submitting another query.`);
      return;
    }

    // Append user message bubble
    appendMessage('user', 'You', text);
    chatInput.value = '';

    // Disable inputs and trigger loading animation
    sendBtn.disabled = true;
    chatInput.disabled = true;
    const loadingBubble = appendMessage('bot', 'Krims Code AI', '⚡ *Krims AI is calculating...*');

    // Run client cooldown meter
    triggerCooldownMeter();

    // Call live API
    fetch('https://krims-code-chatbot.vercel.app/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: text,
        model: 'gemini',
        systemInstruction: PERSONALITY_PROMPTS[selectEl.value]
      })
    })
      .then(res => res.json())
      .then(data => {
        loadingBubble.remove();
        
        if (data.ok && data.response) {
          typeWriterMessage(data.response);
        } else {
          appendMessage('bot', 'Krims Code AI', '❌ Failed to parse response from Gemini model.');
          resetInputs();
        }
      })
      .catch(err => {
        loadingBubble.remove();
        console.error(err);
        appendMessage('bot', 'Krims Code AI', `❌ Error reaching API: ${err.message}`);
        resetInputs();
      });
  }

  function appendMessage(senderClass, name, content) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${senderClass}`;
    bubble.innerHTML = `
      <div class="bubble-sender">${name}</div>
      <div class="bubble-content">${content}</div>
    `;
    messagesBox.appendChild(bubble);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return bubble;
  }

  function typeWriterMessage(text) {
    const bubble = appendMessage('bot', 'Krims Code AI', '');
    const contentEl = bubble.querySelector('.bubble-content');
    
    let index = 0;
    function type() {
      if (index < text.length) {
        contentEl.textContent += text.charAt(index);
        index++;
        messagesBox.scrollTop = messagesBox.scrollHeight;
        setTimeout(type, 12);
      } else {
        resetInputs();
      }
    }
    type();
  }

  function resetInputs() {
    sendBtn.disabled = false;
    chatInput.disabled = false;
    chatInput.focus();
  }

  function triggerCooldownMeter() {
    lastAiMessageTime = Date.now();
    const fillEl = document.querySelector('.meter-fill');
    fillEl.style.transition = 'none';
    fillEl.style.width = '100%';
    
    setTimeout(() => {
      fillEl.style.transition = 'width 10s linear';
      fillEl.style.width = '0%';
    }, 50);
  }
}

// ══════════════════════════════════════
// 狀態變數
// ══════════════════════════════════════
let quotaLeft    = 5;
let pickerVisible = false;
let currentImage  = null;
let currentImageLabel = '';
let isRecording   = false;
let recognition   = null;
let savedItems    = [];
let chatHistory   = [];
let viewMode      = 'grid';
let currentCategory = null;

// ══════════════════════════════════════
// 模型設定（文字 AI）
// ══════════════════════════════════════
const MODEL_CONFIG = {
  'claude-sonnet': { name: 'Claude Sonnet 4.6', abbr: 'Cl', dot: 'cl' },
  'claude-opus':   { name: 'Claude Opus 4.6',   abbr: 'Cl', dot: 'cl' },
  'gpt-4o':        { name: 'GPT-4o',            abbr: 'GP', dot: 'gp' },
  'o1':            { name: 'o1 推理',            abbr: 'o1', dot: 'gp' },
  'gemini-flash':  { name: 'Gemini 2.0 Flash',  abbr: 'Ge', dot: 'ge' },
  'gemini-pro':    { name: 'Gemini 2.5 Pro',    abbr: 'Ge', dot: 'ge' },
  'deepseek':      { name: 'DeepSeek V3.2',     abbr: 'DS', dot: 'ds' },
  'grok':          { name: 'Grok 4',            abbr: 'Gk', dot: 'gr' },
  'llama':         { name: 'Llama 4',           abbr: 'La', dot: 'll' },
  'mistral':       { name: 'Mistral Large',     abbr: 'Mi', dot: 'ms' },
  'perplexity':    { name: 'Perplexity',        abbr: 'Px', dot: 'pe' },
};

// 特殊模型（圖片／影片／簡報／音樂）
const SPECIAL_MODELS = {
  'dalle':        { name: 'DALL·E 3',      abbr: 'DE', dot: 'gp', type: 'image' },
  'midjourney':   { name: 'Midjourney',    abbr: 'MJ', dot: 'gr', type: 'image' },
  'flux':         { name: 'Flux',          abbr: 'Fx', dot: 'ds', type: 'image' },
  'ideogram':     { name: 'Ideogram',      abbr: 'Id', dot: 'pe', type: 'image' },
  'firefly':      { name: 'Adobe Firefly', abbr: 'Ff', dot: 'ms', type: 'image' },
  'sora':         { name: 'Sora',          abbr: 'So', dot: 'gp', type: 'video' },
  'runway':       { name: 'Runway Gen-3',  abbr: 'Rw', dot: 'ds', type: 'video' },
  'kling':        { name: 'Kling AI',      abbr: 'Kl', dot: 'gr', type: 'video' },
  'pika':         { name: 'Pika 2.0',      abbr: 'Pk', dot: 'pe', type: 'video' },
  'hailuo':       { name: 'Hailuo AI',     abbr: 'Ha', dot: 'll', type: 'video' },
  'gamma':        { name: 'Gamma',         abbr: 'Gm', dot: 'ge', type: 'ppt'   },
  'tome':         { name: 'Tome',          abbr: 'Tm', dot: 'cl', type: 'ppt'   },
  'beautiful':    { name: 'Beautiful.ai',  abbr: 'Ba', dot: 'ms', type: 'ppt'   },
  'suno':         { name: 'Suno AI',       abbr: 'Su', dot: 'ms', type: 'audio' },
  'elevenlabs':   { name: 'ElevenLabs',    abbr: 'EL', dot: 'pe', type: 'audio' },
  'udio':         { name: 'Udio',          abbr: 'Ud', dot: 'll', type: 'audio' },
  'musicgen':     { name: 'MusicGen',      abbr: 'Mg', dot: 'ds', type: 'audio' },
};

// 合併查詢用
const ALL_MODEL_CONFIG = { ...MODEL_CONFIG, ...SPECIAL_MODELS };

// 類型對應模型
const CATEGORY_MODELS = {
  text:         { name: '文字 · 寫作', icon: '✍️', models: ['claude-sonnet','claude-opus','gpt-4o','gemini-flash','mistral'] },
  code:         { name: '程式 · 開發', icon: '💻', models: ['claude-sonnet','claude-opus','gpt-4o','o1','deepseek','grok'] },
  image:        { name: '圖片生成',    icon: '🎨', models: ['dalle','midjourney','flux','ideogram'] },
  video:        { name: '影片生成',    icon: '🎬', models: ['sora','runway','kling','pika'] },
  presentation: { name: '簡報 · 設計', icon: '📊', models: ['gamma','tome','beautiful','claude-sonnet','gpt-4o'] },
  audio:        { name: '音樂 · 語音', icon: '🎵', models: ['suno','elevenlabs','udio'] },
  search:       { name: '搜尋 · 研究', icon: '🔍', models: ['perplexity','grok','gemini-flash','gemini-pro'] },
  data:         { name: '數據 · 分析', icon: '📈', models: ['o1','gemini-pro','deepseek','claude-opus'] },
  all:          { name: '全部比較',    icon: '✦',  models: ['claude-sonnet','gpt-4o','gemini-flash','deepseek','grok','llama','mistral','perplexity'] },
};

// ══════════════════════════════════════
// 模型選取
// ══════════════════════════════════════
function getSelectedModels() {
  return Array.from(document.querySelectorAll('.dropdown-item.selected'))
    .map(btn => btn.dataset.value);
}

function toggleChip(el) {
  event.stopPropagation();
  el.classList.toggle('selected');
  const check = el.querySelector('.di-check');
  if (check) check.style.opacity = el.classList.contains('selected') ? '1' : '0';
  updateToggleBtn();
}

function updateToggleBtn() {
  const count = getSelectedModels().length;
  const label = document.getElementById('pill-label');
  if (label) label.textContent = count + ' 個模型';
}

// ══════════════════════════════════════
// 下拉選單開關
// ══════════════════════════════════════
function togglePicker() {
  pickerVisible = !pickerVisible;
  const dd = document.getElementById('model-dropdown');
  if (!dd) return;
  dd.style.display = pickerVisible ? 'block' : 'none';
  if (pickerVisible) {
    setTimeout(() => document.addEventListener('click', closeDropdownOutside), 10);
  } else {
    document.removeEventListener('click', closeDropdownOutside);
  }
}

function closeDropdownOutside(e) {
  const dd  = document.getElementById('model-dropdown');
  const btn = document.getElementById('model-toggle-btn');
  if (dd && btn && !dd.contains(e.target) && !btn.contains(e.target)) {
    dd.style.display = 'none';
    pickerVisible = false;
    document.removeEventListener('click', closeDropdownOutside);
  }
}

// ══════════════════════════════════════
// 更多模型展開
// ══════════════════════════════════════
function showAllModels() {
  const dd = document.getElementById('model-dropdown');
  const existing = dd.querySelector('.special-models-section');
  if (existing) { existing.remove(); return; }

  const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  const section = document.createElement('div');
  section.className = 'special-models-section';

  const groups = [
    { label: '🎨 圖片生成', items: [
      { v:'dalle',      n:'DALL·E 3',     d:'OpenAI 圖片生成',  dot:'gp', plan:'Pro'  },
      { v:'midjourney', n:'Midjourney',   d:'最高品質 AI 繪圖', dot:'gr', plan:'Pro'  },
      { v:'flux',       n:'Flux',         d:'開源圖片生成',     dot:'ds', plan:'免費' },
      { v:'ideogram',   n:'Ideogram',     d:'文字精準圖片',     dot:'pe', plan:'免費' },
    ]},
    { label: '🎬 影片生成', items: [
      { v:'sora',   n:'Sora',         d:'OpenAI 影片生成', dot:'gp', plan:'Pro'  },
      { v:'runway', n:'Runway Gen-3', d:'專業影片生成',    dot:'ds', plan:'Pro'  },
      { v:'kling',  n:'Kling AI',     d:'快手 AI 影片',    dot:'gr', plan:'免費' },
      { v:'pika',   n:'Pika 2.0',     d:'快速影片生成',    dot:'pe', plan:'Pro'  },
    ]},
    { label: '📊 簡報生成', items: [
      { v:'gamma',     n:'Gamma',        d:'AI 簡報一鍵生成', dot:'ge', plan:'免費' },
      { v:'tome',      n:'Tome',         d:'敘事型簡報',      dot:'cl', plan:'Pro'  },
      { v:'beautiful', n:'Beautiful.ai', d:'自動排版設計',    dot:'ms', plan:'Pro'  },
    ]},
    { label: '🎵 音樂 · 語音', items: [
      { v:'suno',       n:'Suno AI',    d:'AI 作曲生成',    dot:'ms', plan:'免費' },
      { v:'elevenlabs', n:'ElevenLabs', d:'最真實語音合成', dot:'pe', plan:'Pro'  },
      { v:'udio',       n:'Udio',       d:'專業音樂生成',   dot:'ll', plan:'免費' },
    ]},
  ];

  groups.forEach(g => {
    const div = document.createElement('div');
    div.className = 'dropdown-divider';
    section.appendChild(div);
    const lbl = document.createElement('div');
    lbl.className = 'dropdown-section-label';
    lbl.textContent = g.label;
    section.appendChild(lbl);
    g.items.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'dropdown-item';
      btn.dataset.value = item.v;
      btn.onclick = function() { toggleChip(this); };
      btn.innerHTML = `
        <span class="di-left">
          <span class="chip-dot ${item.dot}"></span>
          <span class="di-text">
            <span class="di-name">${item.n}</span>
            <span class="di-desc">${item.d}</span>
          </span>
        </span>
        <span class="di-right">
          <span class="tag ${item.plan === '免費' ? 'free' : 'pro'}">${item.plan}</span>
          <span class="di-check" style="opacity:0">${checkSvg}</span>
        </span>`;
      section.appendChild(btn);
    });
  });

  const moreRow = dd.querySelector('.dropdown-more-row');
  dd.insertBefore(section, moreRow);
}

// ══════════════════════════════════════
// Toggle 開關
// ══════════════════════════════════════
function toggleSwitch(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('on');
}

// ══════════════════════════════════════
// 類型選擇
// ══════════════════════════════════════
function selectCategory(cat) {
  currentCategory = cat;
  const cfg = CATEGORY_MODELS[cat];

  document.querySelectorAll('.cat-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.cat === cat);
  });

  // 自動勾選對應模型（只勾主選單裡有的，特殊模型在展開後才會出現）
  document.querySelectorAll('.dropdown-item').forEach(btn => {
    const isSelected = cfg.models.includes(btn.dataset.value);
    btn.classList.toggle('selected', isSelected);
    const check = btn.querySelector('.di-check');
    if (check) check.style.opacity = isSelected ? '1' : '0';
  });

  updateToggleBtn();

  setTimeout(() => {
    const welcome = document.getElementById('welcome-screen');
    if (!welcome) return;
    showCategoryBar(cfg);
    welcome.style.opacity = '0';
    welcome.style.transform = 'translateY(-10px)';
    welcome.style.transition = 'all .25s ease';
    setTimeout(() => {
      welcome.remove();
      const messages = document.getElementById('messages');
      const hint = document.createElement('div');
      hint.className = 'empty-hint';
      hint.id = 'post-select-hint';
      hint.innerHTML = `
        <div class="empty-icon" style="background:var(--surface2)">${cfg.icon || '✦'}</div>
        <div class="empty-title">已選擇「${cfg.name}」</div>
        <div class="empty-sub">輸入問題，AI 會同時回答</div>`;
      messages.appendChild(hint);
      document.getElementById('prompt-input').focus();
    }, 250);
  }, 120);
}

function showCategoryBar(cfg) {
  document.getElementById('cat-bar')?.remove();
  const chatArea = document.querySelector('.chat-area');
  const bar = document.createElement('div');
  bar.className = 'category-bar';
  bar.id = 'cat-bar';
  bar.innerHTML = `
    <span class="category-bar-icon">${cfg.icon || '✦'}</span>
    <span>模式：</span>
    <span class="category-bar-name">${cfg.name}</span>
    <span style="color:var(--text3);font-size:11px;font-family:var(--mono)">· ${cfg.models.length} 個模型</span>
    <button class="category-bar-change" onclick="resetToWelcome()">重新選擇</button>`;
  const switcher = document.getElementById('view-switcher');
  chatArea.insertBefore(bar, switcher || chatArea.querySelector('.messages'));
}

function resetToWelcome() {
  document.getElementById('cat-bar')?.remove();
  document.getElementById('post-select-hint')?.remove();
  location.reload(); // 最簡單的重置方式
}

// ══════════════════════════════════════
// 顯示模式
// ══════════════════════════════════════
function setViewMode(mode) {
  viewMode = mode;
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('onclick').includes("'" + mode + "'"));
  });
  rerenderAllResults();
}

function rerenderAllResults() {
  document.querySelectorAll('.tab-results-wrap').forEach(wrap => {
    if (viewMode !== 'tab') {
      const cards = Array.from(wrap.querySelectorAll('.result-card'));
      const newGrid = document.createElement('div');
      newGrid.className = 'ai-results';
      cards.forEach(c => newGrid.appendChild(c));
      applyViewMode(newGrid);
      wrap.replaceWith(newGrid);
    }
  });
  document.querySelectorAll('.ai-results').forEach(grid => {
    if (viewMode === 'tab') convertToTabMode(grid);
    else applyViewMode(grid);
  });
}

function applyViewMode(grid) {
  const count = grid.children.length;
  grid.className = 'ai-results';
  if      (viewMode === 'stack') grid.classList.add('mode-stack');
  else if (viewMode === 'split') grid.classList.add('mode-split');
  else grid.classList.add('cols-' + Math.min(count, 9));
}

function convertToTabMode(grid) {
  const cards = Array.from(grid.children);
  if (cards.length === 0) return;
  const wrap = document.createElement('div');
  wrap.className = 'tab-results-wrap';
  const nav = document.createElement('div');
  nav.className = 'tab-results-nav';

  const contentDivs = cards.map((card, i) => {
    const nameEl = card.querySelector('.rc-name');
    const dotEl  = card.querySelector('.ai-dot');
    const name   = nameEl ? nameEl.textContent : 'AI ' + (i+1);
    const dotClass = dotEl ? dotEl.className.replace('ai-dot','').trim() : '';

    const btn = document.createElement('button');
    btn.className = 'tab-results-btn' + (i === 0 ? ' active' : '');
    btn.innerHTML = `<span class="ai-dot ${dotClass}" style="width:14px;height:14px;font-size:8px;border-radius:4px">${dotEl ? dotEl.textContent : ''}</span>${name}`;

    const div = document.createElement('div');
    div.className = 'tab-results-content result-card' + (i === 0 ? ' active' : '');
    div.innerHTML = card.innerHTML;

    btn.onclick = () => {
      wrap.querySelectorAll('.tab-results-btn').forEach(b => b.classList.remove('active'));
      wrap.querySelectorAll('.tab-results-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      div.classList.add('active');
    };
    nav.appendChild(btn);
    return div;
  });

  wrap.appendChild(nav);
  contentDivs.forEach(d => wrap.appendChild(d));
  grid.replaceWith(wrap);
}

// ══════════════════════════════════════
// 主題切換
// ══════════════════════════════════════
function toggleTheme() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  const btn = document.getElementById('theme-btn');
  btn.innerHTML = isLight
    ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
    : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
}

// ══════════════════════════════════════
// 圖片上傳
// ══════════════════════════════════════
function triggerImageUpload() { document.getElementById('image-upload').click(); }

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    currentImage = e.target.result;
    currentImageLabel = '📎 ' + file.name;
    showImagePreview();
  };
  reader.readAsDataURL(file);
}

function showImagePreview() {
  document.getElementById('preview-img').src = currentImage;
  document.getElementById('preview-label').textContent = currentImageLabel;
  document.getElementById('preview-bar').style.display = 'flex';
}

function clearImage() {
  currentImage = null;
  currentImageLabel = '';
  document.getElementById('preview-bar').style.display = 'none';
  document.getElementById('image-upload').value = '';
}

// ══════════════════════════════════════
// 螢幕截圖
// ══════════════════════════════════════
async function captureScreen() {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    alert('請改用 Chrome 瀏覽器。'); return;
  }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const video  = document.createElement('video');
    video.srcObject = stream;
    await video.play();
    const canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    stream.getTracks().forEach(t => t.stop());
    currentImage = canvas.toDataURL('image/png');
    currentImageLabel = '📷 螢幕截圖';
    showImagePreview();
  } catch (e) {
    if (e.name !== 'NotAllowedError') alert('截圖失敗：' + e.message);
  }
}

// ══════════════════════════════════════
// 語音輸入
// ══════════════════════════════════════
function toggleVoice() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert('請改用 Chrome 瀏覽器。'); return;
  }
  if (isRecording) { recognition.stop(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = 'zh-TW';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.onstart  = () => {
    isRecording = true;
    document.getElementById('voice-btn').classList.add('recording');
    document.getElementById('prompt-input').placeholder = '🎤 錄音中...';
  };
  recognition.onresult = (e) => {
    document.getElementById('prompt-input').value =
      Array.from(e.results).map(r => r[0].transcript).join('');
  };
  recognition.onend = () => {
    isRecording = false;
    document.getElementById('voice-btn').classList.remove('recording');
    document.getElementById('prompt-input').placeholder = '輸入問題、上傳圖片或按麥克風語音輸入...';
  };
  recognition.start();
}

// ══════════════════════════════════════
// AI 模擬回答
// ══════════════════════════════════════
function simulateAIResponse(modelId, prompt) {
  // 特殊模型（圖片、影片、簡報、音樂）
  if (SPECIAL_MODELS[modelId]) {
    const sp = SPECIAL_MODELS[modelId];
    const msgs = {
      image: `🎨 ${sp.name} 圖片生成說明\n\n根據提示「${prompt}」，${sp.name} 會生成高品質圖像。\n\n建議加入：風格詞（油畫、寫實）、光線描述（自然光）、構圖（特寫、全景）。\n\n⚠️ 實際串接需要 ${sp.name} 的 API Key。`,
      video: `🎬 ${sp.name} 影片生成說明\n\n根據提示「${prompt}」，${sp.name} 可生成 5~30 秒 AI 影片。\n\n支援：文字轉影片、圖片轉影片。\n\n⚠️ 實際串接需要 ${sp.name} 的 API Key。`,
      ppt:   `📊 ${sp.name} 簡報生成說明\n\n根據主題「${prompt}」，${sp.name} 自動生成完整投影片。\n\n包含：封面、目錄、內容、圖表、結語。\n\n⚠️ 請直接前往 ${sp.name} 官網使用。`,
      audio: `🎵 ${sp.name} 音樂生成說明\n\n根據描述「${prompt}」，${sp.name} 生成對應風格音樂或語音。\n\n支援：歌曲生成、語音合成。\n\n⚠️ 實際串接需要 ${sp.name} 的 API Key。`,
    };
    return new Promise(resolve =>
      setTimeout(() => resolve(msgs[sp.type] || `${sp.name} 回應：${prompt}`),
        800 + Math.random() * 1200)
    );
  }

  // 一般文字 AI
  const imageNote = currentImage ? '（已分析圖片）' : '';
  const responses = {
    'claude-sonnet': `${imageNote} Claude Sonnet 分析「${prompt}」：從多角度理解，核心概念在於系統性思考框架的建立，建議從基礎原理出發...`,
    'claude-opus':   `${imageNote} Claude Opus 深度解析「${prompt}」：透過嚴謹邏輯推理，涉及多個複雜層面。第一層：概念定義；第二層：實際應用...`,
    'gpt-4o':        `${imageNote} GPT-4o 回答「${prompt}」：關鍵在理解底層原理。先建立基礎框架，再逐步深入細節...`,
    'o1':            `${imageNote} o1 推理「${prompt}」：Step 1 定義問題 → Step 2 列出條件 → Step 3 建立推理鏈 → Step 4 得出結論...`,
    'gemini-flash':  `${imageNote} Gemini Flash 回覆「${prompt}」：核心是效率與準確度的平衡。最佳方案為...`,
    'gemini-pro':    `${imageNote} Gemini Pro 詳析「${prompt}」：從學術與實務面分析，近年有三個重要突破...`,
    'deepseek':      `${imageNote} DeepSeek 分析「${prompt}」：最優解需考量成本效益、擴充性、維護難度...`,
    'grok':          `${imageNote} Grok 即時分析「${prompt}」：根據最新討論趨勢，主流觀點有幾個方向...`,
    'llama':         `${imageNote} Llama 開源分析「${prompt}」：基於公開訓練資料，核心觀點是...`,
    'mistral':       `${imageNote} Mistral 歐洲視角「${prompt}」：GDPR 框架下有特別考量，建議...`,
    'perplexity':    `${imageNote} Perplexity 搜尋「${prompt}」：根據最新網路資料 [來源1][來源2]，主流觀點是...`,
  };
  return new Promise(resolve =>
    setTimeout(() => resolve(responses[modelId] || `${modelId} 回答：${prompt}`),
      600 + Math.random() * 1800)
  );
}

// ══════════════════════════════════════
// 訊息顯示
// ══════════════════════════════════════
function addUserMessage(prompt) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'user-msg';
  if (currentImage) {
    div.innerHTML = `${prompt}<img src="${currentImage}" alt="上傳圖片" />`;
  } else {
    div.textContent = prompt;
  }
  messages.appendChild(div);
}

function addAIResults(models, prompt) {
  const messages = document.getElementById('messages');
  const grid = document.createElement('div');
  grid.className = 'ai-results';

  models.forEach(modelId => {
    // 從合併設定取（支援特殊模型）
    const cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId, abbr: '?', dot: 'cl' };
    const ts  = Date.now() + Math.random();
    const safePrompt = prompt.replace(/'/g, "\\'");
    const card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML = `
      <div class="rc-head">
        <div class="ai-dot ${cfg.dot}">${cfg.abbr}</div>
        <span class="rc-name">${cfg.name}</span>
      </div>
      <div class="rc-body loading" id="body-${modelId}-${ts}">思考中...</div>
      <div class="rc-divider"></div>
      <div class="rc-footer">
        <div class="rc-rating">${[1,2,3,4,5].map(i=>`<span class="star" onclick="rateStar(this,${i})">★</span>`).join('')}</div>
        <div class="rc-actions">
          <button class="rc-btn" onclick="copyAnswer(this)">複製</button>
          <button class="rc-btn" onclick="saveAnswer(this,'${modelId}','${safePrompt}')">☆ 收藏</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });

  if (viewMode === 'tab') {
    messages.appendChild(grid);
    convertToTabMode(grid);
  } else {
    applyViewMode(grid);
    messages.appendChild(grid);
  }

  document.getElementById('view-switcher').style.display = 'flex';
  messages.scrollTop = messages.scrollHeight;
  return grid;
}

// ══════════════════════════════════════
// 卡片互動
// ══════════════════════════════════════
function rateStar(el, score) {
  el.parentElement.querySelectorAll('.star')
    .forEach((s, i) => s.classList.toggle('filled', i < score));
}

function copyAnswer(btn) {
  const body = btn.closest('.result-card').querySelector('.rc-body');
  navigator.clipboard.writeText(body.textContent).then(() => {
    btn.textContent = '✓ 已複製';
    setTimeout(() => btn.textContent = '複製', 1500);
  });
}

function saveAnswer(btn, modelId, prompt) {
  const body = btn.closest('.result-card').querySelector('.rc-body');
  const cfg  = ALL_MODEL_CONFIG[modelId] || { name: modelId };
  savedItems.push({ model: cfg.name, prompt, answer: body.textContent, time: new Date().toLocaleString() });
  btn.textContent = '★ 已收藏';
  btn.classList.add('saved');
  const list = document.getElementById('saved-list');
  list.innerHTML = savedItems.slice(-3)
    .map(s => `<div class="sidebar-item">⭐ ${s.prompt.slice(0,15)}...</div>`).join('');
}

// ══════════════════════════════════════
// 分頁切換
// ══════════════════════════════════════
function switchTab(tab) {
  document.getElementById('tab-chat').style.display    = tab === 'chat'    ? 'flex' : 'none';
  document.getElementById('tab-compare').style.display = tab === 'compare' ? 'flex' : 'none';
  document.getElementById('tab-saved').style.display   = tab === 'saved'   ? 'flex' : 'none';
  document.querySelectorAll('.nav-tab').forEach((t, i) =>
    t.classList.toggle('active', ['chat','compare','saved'][i] === tab));
  if (tab === 'compare') renderCompareTable();
  if (tab === 'saved')   renderSavedPage();
  document.getElementById('sidebar').classList.remove('open');
}

function setMobileTab(btn) {
  document.querySelectorAll('.mobile-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function newChat() {
  location.reload();
}

function loadChat(el) {
  document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
}

// ══════════════════════════════════════
// 比較表 / 收藏頁
// ══════════════════════════════════════
function renderCompareTable() {
  const wrap = document.getElementById('compare-table-wrap');
  if (chatHistory.length === 0) {
    wrap.innerHTML = '<div class="empty-hint"><div class="empty-icon">📊</div><div class="empty-title">尚無資料</div></div>';
    return;
  }
  const last = chatHistory[chatHistory.length - 1];
  let html = `<div style="overflow:auto"><table class="compare-table"><thead><tr><th>模型</th><th>回答摘要</th><th>長度</th></tr></thead><tbody>`;
  Object.entries(last.answers).forEach(([modelId, answer]) => {
    const cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId };
    html += `<tr><td><b>${cfg.name}</b></td><td>${answer.slice(0,80)}...</td><td>${answer.length} 字</td></tr>`;
  });
  html += `</tbody></table></div>`;
  wrap.innerHTML = html;
}

function renderSavedPage() {
  const wrap = document.getElementById('saved-cards');
  if (savedItems.length === 0) {
    wrap.innerHTML = '<div class="empty-hint"><div class="empty-icon">⭐</div><div class="empty-title">尚無收藏</div></div>';
    return;
  }
  wrap.className = 'saved-grid';
  wrap.innerHTML = savedItems.map(s => `
    <div class="saved-card">
      <div class="saved-card-q">問：${s.prompt.slice(0,40)}</div>
      <div class="saved-card-a">${s.answer.slice(0,100)}...</div>
      <div class="saved-card-model">${s.model} · ${s.time}</div>
    </div>`).join('');
}

// ══════════════════════════════════════
// 匯出
// ══════════════════════════════════════
function exportChat() {
  if (chatHistory.length === 0) { alert('沒有對話可以匯出'); return; }
  let text = `AI Compare 對話紀錄\n匯出時間：${new Date().toLocaleString()}\n${'='.repeat(40)}\n\n`;
  chatHistory.forEach((entry, i) => {
    text += `問題 ${i+1}：${entry.prompt}\n\n`;
    Object.entries(entry.answers).forEach(([modelId, answer]) => {
      const cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId };
      text += `【${cfg.name}】\n${answer}\n\n`;
    });
    text += '-'.repeat(40) + '\n\n';
  });
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `AI_Compare_${Date.now()}.txt`;
  a.click();
}

// ══════════════════════════════════════
// 主送出
// ══════════════════════════════════════
async function sendPrompt() {
  const input  = document.getElementById('prompt-input');
  const prompt = input.value.trim();
  if (!prompt && !currentImage) return;
  if (quotaLeft <= 0) { document.getElementById('quota-bar').style.display = 'flex'; return; }

  const models = getSelectedModels();
  if (models.length === 0) { alert('請至少選擇一個 AI 模型！'); return; }

  input.value = '';
  document.querySelector('.send-btn').disabled = true;
  document.querySelector('.empty-hint')?.remove();
  document.getElementById('post-select-hint')?.remove();

  addUserMessage(prompt || '（圖片分析）');
  const imageForHistory = currentImage;
  addAIResults(models, prompt);

  const entry = { prompt: prompt || '圖片分析', answers: {}, image: imageForHistory };
  chatHistory.push(entry);

  const allCards = document.querySelectorAll('.result-card');
  const startIdx = allCards.length - models.length;

  await Promise.all(models.map(async (modelId, i) => {
    const response = await simulateAIResponse(modelId, prompt || '請分析這張圖片');
    entry.answers[modelId] = response;
    const card = allCards[startIdx + i];
    if (card) {
      const body = card.querySelector('.rc-body');
      if (body) { body.textContent = response; body.classList.remove('loading'); }
    }
  }));

  clearImage();
  quotaLeft--;
  document.getElementById('quota-text').textContent = `${quotaLeft}/5 次`;
  if (quotaLeft <= 0) document.getElementById('quota-bar').style.display = 'flex';
  document.querySelector('.send-btn').disabled = false;
  document.getElementById('fab-wrap').style.display = 'block';
  document.getElementById('messages').scrollTop = 99999;
  input.focus();
}

// ══════════════════════════════════════
// 初始化
// ══════════════════════════════════════
document.getElementById('prompt-input').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendPrompt(); }
});

updateToggleBtn();
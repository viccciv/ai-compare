// ══════════════════════════════════════
// 狀態變數
// ══════════════════════════════════════
let quotaLeft     = 5;
let pickerVisible = false;
let currentImage  = null;
let currentImageLabel = '';
let isRecording   = false;
let recognition   = null;
let savedItems    = [];
let chatHistory   = [];
let viewMode      = 'tab'; // 預設標籤模式
let currentCategory = null;
let proMode       = false;
let sidebarOpen   = true;
let chatHistoryList = [];

// ══════════════════════════════════════
// 模型設定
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

const SPECIAL_MODELS = {
  'dalle':      { name: 'DALL·E 3',      abbr: 'DE', dot: 'gp', type: 'image' },
  'midjourney': { name: 'Midjourney',    abbr: 'MJ', dot: 'gr', type: 'image' },
  'flux':       { name: 'Flux',          abbr: 'Fx', dot: 'ds', type: 'image' },
  'ideogram':   { name: 'Ideogram',      abbr: 'Id', dot: 'pe', type: 'image' },
  'firefly':    { name: 'Adobe Firefly', abbr: 'Ff', dot: 'ms', type: 'image' },
  'sora':       { name: 'Sora',          abbr: 'So', dot: 'gp', type: 'video' },
  'runway':     { name: 'Runway Gen-3',  abbr: 'Rw', dot: 'ds', type: 'video' },
  'kling':      { name: 'Kling AI',      abbr: 'Kl', dot: 'gr', type: 'video' },
  'pika':       { name: 'Pika 2.0',      abbr: 'Pk', dot: 'pe', type: 'video' },
  'hailuo':     { name: 'Hailuo AI',     abbr: 'Ha', dot: 'll', type: 'video' },
  'gamma':      { name: 'Gamma',         abbr: 'Gm', dot: 'ge', type: 'ppt'   },
  'tome':       { name: 'Tome',          abbr: 'Tm', dot: 'cl', type: 'ppt'   },
  'beautiful':  { name: 'Beautiful.ai',  abbr: 'Ba', dot: 'ms', type: 'ppt'   },
  'suno':       { name: 'Suno AI',       abbr: 'Su', dot: 'ms', type: 'audio' },
  'elevenlabs': { name: 'ElevenLabs',    abbr: 'EL', dot: 'pe', type: 'audio' },
  'udio':       { name: 'Udio',          abbr: 'Ud', dot: 'll', type: 'audio' },
  'musicgen':   { name: 'MusicGen',      abbr: 'Mg', dot: 'ds', type: 'audio' },
};

const ALL_MODEL_CONFIG = Object.assign({}, MODEL_CONFIG, SPECIAL_MODELS);

const CATEGORY_MODELS = {
  text:         { name: '文字・寫作', icon: '✍️', models: ['claude-sonnet','claude-opus','gpt-4o','gemini-flash','mistral'] },
  code:         { name: '程式・開發', icon: '💻', models: ['claude-sonnet','claude-opus','gpt-4o','o1','deepseek','grok'] },
  image:        { name: '圖片生成',   icon: '🎨', models: ['dalle','midjourney','flux','ideogram'] },
  video:        { name: '影片生成',   icon: '🎬', models: ['sora','runway','kling','pika'] },
  presentation: { name: '簡報・設計', icon: '📊', models: ['gamma','tome','beautiful','claude-sonnet','gpt-4o'] },
  audio:        { name: '音樂・語音', icon: '🎵', models: ['suno','elevenlabs','udio'] },
  search:       { name: '搜尋・研究', icon: '🔍', models: ['perplexity','grok','gemini-flash','gemini-pro'] },
  data:         { name: '數據・分析', icon: '📈', models: ['o1','gemini-pro','deepseek','claude-opus'] },
  all:          { name: '全部比較',   icon: '✦',  models: ['claude-sonnet','gpt-4o','gemini-flash','deepseek','grok','llama','mistral','perplexity'] },
};

const CAT_ICONS = { text:'✍', code:'⌨', image:'◈', video:'▶', presentation:'⊞', audio:'♪', search:'◎', data:'📈', all:'✦' };

const DOT_COLORS = { cl:'#7c3aed', gp:'#15803d', ge:'#1d4ed8', ds:'#be123c', gr:'#b45309', ll:'#c2410c', ms:'#a21caf', pe:'#047857' };
const DOT_BGS    = { cl:'#f3f0ff', gp:'#f0fdf4', ge:'#eff6ff', ds:'#fff1f2', gr:'#fffbeb', ll:'#fff7ed', ms:'#fdf4ff', pe:'#f0fdf4' };
const FREE_MODELS = ['claude-sonnet','gpt-4o','gemini-flash','deepseek','llama','mistral','flux','ideogram','kling','gamma','suno','udio'];

// ══════════════════════════════════════
// 模型選取
// ══════════════════════════════════════
function getSelectedModels() {
  return Array.from(document.querySelectorAll('.dd-item.selected')).map(b => b.dataset.value);
}

function toggleChip(el) {
  if (event) event.stopPropagation();
  // 如果 Pro 模式關閉，不允許點 Pro 模型
  if (!proMode && el.querySelector('.tag-p')) return;
  el.classList.toggle('selected');
  const check = el.querySelector('.dd-check');
  if (check) check.style.opacity = el.classList.contains('selected') ? '1' : '0';
  updateToggleBtn();
}

function updateToggleBtn() {
  const count = getSelectedModels().length;
  const label = document.getElementById('pill-label');
  if (label) label.textContent = count + ' 個模型';
  const chip = document.getElementById('quota-chip');
  if (chip) chip.textContent = quotaLeft + ' 次剩餘';
}

// ══════════════════════════════════════
// 下拉選單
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

  const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
  const section = document.createElement('div');
  section.className = 'special-models-section';

  var groups = [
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
    { label: '🎵 音樂・語音', items: [
      { v:'suno',       n:'Suno AI',    d:'AI 作曲生成',    dot:'ms', plan:'免費' },
      { v:'elevenlabs', n:'ElevenLabs', d:'最真實語音合成', dot:'pe', plan:'Pro'  },
      { v:'udio',       n:'Udio',       d:'專業音樂生成',   dot:'ll', plan:'免費' },
    ]},
  ];

  groups.forEach(function(g) {
    var divEl = document.createElement('div');
    divEl.className = 'dd-divider';
    section.appendChild(divEl);
    var lbl = document.createElement('div');
    lbl.className = 'dd-section';
    lbl.textContent = g.label;
    section.appendChild(lbl);
    g.items.forEach(function(item) {
      var btn = document.createElement('button');
      btn.className = 'dd-item';
      btn.dataset.value = item.v;
      btn.style.width = '100%';
      var isPro = item.plan === 'Pro';
      if (isPro && !proMode) {
        btn.style.opacity = '0.4';
        btn.style.pointerEvents = 'none';
      }
      btn.onclick = function(e) { e.stopPropagation(); toggleChip(this); };
      btn.innerHTML =
        '<span class="dd-dot ' + item.dot + '"></span>' +
        '<span class="dd-info"><span class="dd-name">' + item.n + '</span><span class="dd-desc">' + item.d + '</span></span>' +
        '<span class="dd-right"><span class="' + (isPro ? 'tag-p' : 'tag-f') + '">' + item.plan + '</span>' +
        '<span class="dd-check" style="opacity:0">' + checkSvg + '</span></span>';
      section.appendChild(btn);
    });
  });

  var moreRow = dd.querySelector('.dd-more');
  dd.insertBefore(section, moreRow);
}

// ══════════════════════════════════════
// Toggle 開關
// ══════════════════════════════════════
function toggleSwitch(id) {
  var el = document.getElementById(id);
  if (el) el.classList.toggle('on');
}

// ══════════════════════════════════════
// Pro 模式
// ══════════════════════════════════════
function toggleProMode() {
  proMode = !proMode;

  var tog = document.getElementById('pro-toggle');
  if (tog) tog.classList.toggle('on', proMode);

  var badge = document.getElementById('pro-badge');
  if (badge) {
    badge.textContent = proMode ? 'Pro 已開啟' : 'Pro';
    badge.style.background   = proMode ? '#eff6ff' : '';
    badge.style.color        = proMode ? 'var(--acc)' : '';
    badge.style.borderColor  = proMode ? 'var(--acc-line)' : '';
  }

  var planLabel = document.getElementById('sidebar-plan');
  if (planLabel) planLabel.textContent = proMode ? 'Pro 方案' : '免費方案';

  // 更新 Pro 模型狀態
  document.querySelectorAll('.dd-item').forEach(function(btn) {
    var tagEl = btn.querySelector('.tag-p');
    if (!tagEl) return;
    if (proMode) {
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      tagEl.style.background  = '#eff6ff';
      tagEl.style.color       = 'var(--acc)';
      tagEl.style.borderColor = 'var(--acc-line)';
      tagEl.textContent = 'Pro ✓';
    } else {
      btn.style.opacity = '0.4';
      btn.style.pointerEvents = 'none';
      btn.classList.remove('selected');
      var check = btn.querySelector('.dd-check');
      if (check) check.style.opacity = '0';
      tagEl.style.background  = '';
      tagEl.style.color       = '';
      tagEl.style.borderColor = '';
      tagEl.textContent = 'Pro';
    }
  });

  // 若已選類型，自動補選 Pro 模型
  if (proMode && currentCategory) {
    var cfg = CATEGORY_MODELS[currentCategory];
    if (cfg) {
      document.querySelectorAll('.dd-item').forEach(function(btn) {
        if (cfg.models.indexOf(btn.dataset.value) !== -1) {
          btn.classList.add('selected');
          var check = btn.querySelector('.dd-check');
          if (check) check.style.opacity = '1';
        }
      });
    }
  }

  updateToggleBtn();
  if (currentCategory) refreshHint();
}

// ══════════════════════════════════════
// 類型選擇
// ══════════════════════════════════════
function selectCategory(cat) {
  currentCategory = cat;
  var cfg = CATEGORY_MODELS[cat];

  document.querySelectorAll('.cat-btn').forEach(function(c) {
    c.classList.toggle('selected', c.dataset.cat === cat);
  });

  // 自動勾選對應模型
  document.querySelectorAll('.dd-item').forEach(function(btn) {
    var val = btn.dataset.value;
    // Pro 模式關閉時跳過 Pro 模型
    var isPro = btn.querySelector('.tag-p');
    if (isPro && !proMode) return;
    var isSelected = cfg.models.indexOf(val) !== -1;
    btn.classList.toggle('selected', isSelected);
    var check = btn.querySelector('.dd-check');
    if (check) check.style.opacity = isSelected ? '1' : '0';
  });

  updateToggleBtn();

  var welcome = document.getElementById('welcome-screen');
  if (!welcome) return;

  // 更新 composer-meta
  var meta = document.getElementById('composer-meta');
  if (meta) meta.style.display = 'flex';
  var metaTag = document.getElementById('meta-tag');
  if (metaTag) metaTag.textContent = (cfg.icon || '✦') + ' ' + cfg.name;

  // 淡出動畫
  welcome.style.transition = 'opacity .25s ease, transform .25s ease';
  welcome.style.opacity = '0';
  welcome.style.transform = 'translateY(-8px)';

  setTimeout(function() {
    welcome.remove();
    var messages = document.getElementById('messages');

    // 移除舊提示
    var old = document.getElementById('post-select-hint');
    if (old) old.remove();

    // 顯示選中的 AI 標籤
    var selectedModels = proMode
      ? cfg.models
      : cfg.models.filter(function(id) { return FREE_MODELS.indexOf(id) !== -1; });

    var tags = selectedModels.map(function(id) {
      var m = ALL_MODEL_CONFIG[id];
      if (!m) return '';
      var color = DOT_COLORS[m.dot] || '#666';
      var bg    = DOT_BGS[m.dot]   || '#f5f5f5';
      return '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;background:' + bg + ';color:' + color + ';font-size:11px;font-weight:600;border:1px solid ' + color + '22;font-family:var(--mono)">'
        + '<span style="width:6px;height:6px;border-radius:50%;background:' + color + ';display:inline-block"></span>'
        + m.name + '</span>';
    }).join('');

    var hint = document.createElement('div');
    hint.id = 'post-select-hint';
    hint.style.cssText = 'animation:fadeUp .3s ease both;display:flex;flex-direction:column;align-items:center;gap:14px;padding:40px 0 20px';
    hint.innerHTML =
      '<div style="font-size:28px">' + (cfg.icon || '✦') + '</div>' +
      '<div style="font-weight:600;color:var(--fg);font-size:16px;letter-spacing:-.3px">已選擇「' + cfg.name + '」</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:540px">' + tags + '</div>' +
      '<div style="color:var(--fg3);font-size:12px;margin-top:2px">以上 ' + selectedModels.length + ' 個 AI 將同時回答你的問題</div>';
    messages.appendChild(hint);
    document.getElementById('prompt-input').focus();
  }, 270);
}

function refreshHint() {
  var hint = document.getElementById('post-select-hint');
  if (!hint || !currentCategory) return;
  var cfg = CATEGORY_MODELS[currentCategory];
  if (!cfg) return;
  var selected = getSelectedModels();
  var tags = selected.map(function(id) {
    var m = ALL_MODEL_CONFIG[id];
    if (!m) return '';
    var color = DOT_COLORS[m.dot] || '#666';
    var bg    = DOT_BGS[m.dot]   || '#f5f5f5';
    return '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;background:' + bg + ';color:' + color + ';font-size:11px;font-weight:600;border:1px solid ' + color + '22;font-family:var(--mono)">'
      + '<span style="width:6px;height:6px;border-radius:50%;background:' + color + ';display:inline-block"></span>'
      + m.name + '</span>';
  }).join('');
  hint.innerHTML =
    '<div style="font-size:28px">' + (cfg.icon || '✦') + '</div>' +
    '<div style="font-weight:600;color:var(--fg);font-size:16px;letter-spacing:-.3px">已選擇「' + cfg.name + '」</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:540px">' + tags + '</div>' +
    '<div style="color:var(--fg3);font-size:12px;margin-top:2px">以上 ' + selected.length + ' 個 AI 將同時回答你的問題</div>';
}

// ══════════════════════════════════════
// 側欄
// ══════════════════════════════════════
function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  var sidebar = document.getElementById('sidebar');
  var main    = document.getElementById('main-content');
  var overlay = document.getElementById('sidebar-overlay');
  if (window.innerWidth > 768) {
    if (sidebar) sidebar.classList.toggle('sidebar-hidden', !sidebarOpen);
    if (main)    main.classList.toggle('sidebar-hidden', !sidebarOpen);
  } else {
    if (sidebar) sidebar.classList.toggle('open', sidebarOpen);
    if (overlay) overlay.classList.toggle('open', sidebarOpen);
  }
}

function focusSearch() {
  var wrap = document.getElementById('search-wrap');
  if (!wrap) return;
  wrap.style.display = wrap.style.display === 'none' ? 'block' : 'none';
  if (wrap.style.display === 'block') {
    var s = document.getElementById('sidebar-search');
    if (s) s.focus();
  }
}

function filterChats(q) { renderSidebarList(q.toLowerCase()); }

function renderSidebarList(filter) {
  filter = filter || '';
  var list = document.getElementById('sidebar-list');
  if (!list) return;
  var filtered = filter
    ? chatHistoryList.filter(function(c) { return c.title.toLowerCase().indexOf(filter) !== -1; })
    : chatHistoryList;

  if (filtered.length === 0) {
    list.innerHTML = '<div class="sidebar-empty">' + (filter ? '找不到相關對話' : '還沒有對話紀錄<br>選擇類型開始提問') + '</div>';
    return;
  }

  list.innerHTML = filtered.map(function(chat, i) {
    var icon = CAT_ICONS[chat.category] || '✦';
    var timeStr = formatTime(chat.time);
    return '<div class="sidebar-item' + (i === 0 ? ' active' : '') + '" onclick="loadChatItem(' + chat.id + ')">'
      + '<div class="sidebar-item-icon">' + icon + '</div>'
      + '<div class="sidebar-item-text">'
      + '<div class="sidebar-item-title">' + escHtml(chat.title) + '</div>'
      + '<div class="sidebar-item-meta">' + timeStr + ' · ' + chat.modelCount + ' 個 AI</div>'
      + '</div>'
      + '<button class="sidebar-item-more" onclick="deleteChatItem(event,' + chat.id + ')" title="刪除">'
      + '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      + '</button>'
      + '</div>';
  }).join('');
}

function addChatToSidebar(prompt, models) {
  var id = Date.now();
  chatHistoryList.unshift({ id: id, title: prompt.slice(0,30) + (prompt.length > 30 ? '…' : ''), category: currentCategory || 'all', modelCount: models.length, time: new Date() });
  renderSidebarList();
}

function loadChatItem(id) {
  document.querySelectorAll('.sidebar-item').forEach(function(el) { el.classList.remove('active'); });
  if (event && event.currentTarget) event.currentTarget.classList.add('active');
  if (window.innerWidth <= 768) toggleSidebar();
}

function deleteChatItem(e, id) {
  e.stopPropagation();
  chatHistoryList = chatHistoryList.filter(function(c) { return c.id !== id; });
  renderSidebarList();
}

function formatTime(date) {
  var now = new Date();
  var diff = (now - date) / 1000;
  if (diff < 60)    return '剛剛';
  if (diff < 3600)  return Math.floor(diff/60) + ' 分鐘前';
  if (diff < 86400) return Math.floor(diff/3600) + ' 小時前';
  return date.toLocaleDateString('zh-TW', { month:'numeric', day:'numeric' });
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ══════════════════════════════════════
// 顯示模式
// ══════════════════════════════════════
function setViewMode(mode, btn) {
  viewMode = mode;
  document.querySelectorAll('.vbtn').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  rerenderAllResults();
}

function rerenderAllResults() {
  // 把 switcher-wrap 還原成 grid
  document.querySelectorAll('.ai-switcher-wrap').forEach(function(wrap) {
    var cards = Array.from(wrap.querySelectorAll('.ai-switcher-card'));
    var newGrid = document.createElement('div');
    newGrid.className = 'ai-results';
    cards.forEach(function(c) {
      var card = document.createElement('div');
      card.className = 'result-card';
      card.innerHTML = c.innerHTML;
      newGrid.appendChild(card);
    });
    if (viewMode === 'tab') {
      convertToTabMode(newGrid);
      wrap.replaceWith(newGrid.parentNode || newGrid);
    } else {
      applyViewMode(newGrid);
      wrap.replaceWith(newGrid);
    }
  });
  // 處理一般 grid
  document.querySelectorAll('.ai-results').forEach(function(grid) {
    if (viewMode === 'tab') convertToTabMode(grid);
    else applyViewMode(grid);
  });
}

function applyViewMode(grid) {
  var count = grid.children.length;
  grid.className = 'ai-results';
  if      (viewMode === 'stack') grid.classList.add('mode-stack');
  else if (viewMode === 'split') grid.classList.add('mode-split');
  else grid.classList.add('cols-' + Math.min(count, 9));
}

function convertToTabMode(grid) {
  var cards = Array.from(grid.children);
  if (cards.length === 0) return;

  var wrap = document.createElement('div');
  wrap.className = 'ai-switcher-wrap';

  // 內容區（一次顯示一個）
  var contentArea = document.createElement('div');
  contentArea.className = 'ai-switcher-content';

  // 底部切換列
  var switcherBar = document.createElement('div');
  switcherBar.className = 'ai-switcher-bar';

  // 左右箭頭
  var prevBtn = document.createElement('button');
  prevBtn.className = 'switcher-arrow';
  prevBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>';

  var nextBtn = document.createElement('button');
  nextBtn.className = 'switcher-arrow';
  nextBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>';

  var tabsWrap = document.createElement('div');
  tabsWrap.className = 'switcher-tabs';

  var currentIdx = 0;

  var contentDivs = cards.map(function(card, i) {
    var nameEl  = card.querySelector('.rc-name');
    var dotEl   = card.querySelector('.ai-dot');
    var name    = nameEl ? nameEl.textContent : 'AI ' + (i+1);
    var dotClass = dotEl ? dotEl.className.replace('ai-dot','').trim() : '';
    var abbr    = dotEl ? dotEl.textContent : '?';

    // Tab 按鈕
    var tab = document.createElement('button');
    tab.className = 'switcher-tab' + (i === 0 ? ' active' : '');
    tab.innerHTML =
      '<span class="ai-dot ' + dotClass + '" style="width:18px;height:18px;font-size:8px;border-radius:5px;flex-shrink:0">' + abbr + '</span>' +
      '<span class="switcher-tab-name">' + name + '</span>';

    // 內容卡片
    var div = document.createElement('div');
    div.className = 'ai-switcher-card' + (i === 0 ? ' active' : '');
    div.innerHTML = card.innerHTML;

    tab.onclick = (function(idx) { return function() {
      showCard(idx);
    }; })(i);

    tabsWrap.appendChild(tab);
    contentArea.appendChild(div);
    return div;
  });

  function showCard(idx) {
    currentIdx = idx;
    contentDivs.forEach(function(d, i) { d.classList.toggle('active', i === idx); });
    tabsWrap.querySelectorAll('.switcher-tab').forEach(function(t, i) { t.classList.toggle('active', i === idx); });
    // 確保 active tab 可見
    var activeTab = tabsWrap.querySelectorAll('.switcher-tab')[idx];
    if (activeTab) activeTab.scrollIntoView({ block:'nearest', inline:'center', behavior:'smooth' });
  }

  prevBtn.onclick = function() { showCard((currentIdx - 1 + contentDivs.length) % contentDivs.length); };
  nextBtn.onclick = function() { showCard((currentIdx + 1) % contentDivs.length); };

  // 計數器
  var counter = document.createElement('span');
  counter.className = 'switcher-counter';

  // 更新計數（observer pattern）
  var origShow = showCard;
  showCard = function(idx) {
    origShow(idx);
    counter.textContent = (idx+1) + ' / ' + contentDivs.length;
  };
  showCard(0);

  switcherBar.appendChild(prevBtn);
  switcherBar.appendChild(tabsWrap);
  switcherBar.appendChild(counter);
  switcherBar.appendChild(nextBtn);

  wrap.appendChild(contentArea);
  wrap.appendChild(switcherBar);
  grid.replaceWith(wrap);
}

// ══════════════════════════════════════
// 主題切換
// ══════════════════════════════════════
function toggleTheme() {
  document.body.classList.toggle('dark');
  var isDark = document.body.classList.contains('dark');
  var btn = document.getElementById('theme-btn');
  if (!btn) return;
  btn.innerHTML = isDark
    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

// ══════════════════════════════════════
// 圖片 / 截圖 / 語音
// ══════════════════════════════════════
function triggerImageUpload() { document.getElementById('image-upload').click(); }

function handleImageUpload(e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    currentImage = ev.target.result;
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
  currentImage = null; currentImageLabel = '';
  document.getElementById('preview-bar').style.display = 'none';
  document.getElementById('image-upload').value = '';
}

async function captureScreen() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) { alert('請改用 Chrome'); return; }
  try {
    var stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    var video  = document.createElement('video');
    video.srcObject = stream;
    await video.play();
    var canvas = document.createElement('canvas');
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    stream.getTracks().forEach(function(t) { t.stop(); });
    currentImage = canvas.toDataURL('image/png');
    currentImageLabel = '📷 螢幕截圖';
    showImagePreview();
  } catch(e) { if (e.name !== 'NotAllowedError') alert('截圖失敗：' + e.message); }
}

function toggleVoice() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) { alert('請改用 Chrome'); return; }
  if (isRecording) { recognition.stop(); return; }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = 'zh-TW'; recognition.continuous = false; recognition.interimResults = true;
  recognition.onstart = function() {
    isRecording = true;
    document.getElementById('voice-btn').classList.add('recording');
    document.getElementById('prompt-input').placeholder = '🎤 錄音中...';
  };
  recognition.onresult = function(e) {
    document.getElementById('prompt-input').value = Array.from(e.results).map(function(r) { return r[0].transcript; }).join('');
  };
  recognition.onend = function() {
    isRecording = false;
    document.getElementById('voice-btn').classList.remove('recording');
    document.getElementById('prompt-input').placeholder = '輸入問題…';
  };
  recognition.start();
}

// ══════════════════════════════════════
// AI 模擬回答
// ══════════════════════════════════════
function simulateAIResponse(modelId, prompt) {
  if (SPECIAL_MODELS[modelId]) {
    var sp = SPECIAL_MODELS[modelId];
    var msgs = {
      image: '🎨 ' + sp.name + ' 圖片生成說明\n\n根據提示「' + prompt + '」，' + sp.name + ' 會生成高品質圖像。\n\n建議加入：風格詞（油畫、寫實）、光線（自然光）、構圖（特寫、全景）。\n\n⚠️ 實際串接需要 API Key。',
      video: '🎬 ' + sp.name + ' 影片生成說明\n\n根據提示「' + prompt + '」，' + sp.name + ' 可生成 5~30 秒 AI 影片。\n\n⚠️ 實際串接需要 API Key。',
      ppt:   '📊 ' + sp.name + ' 簡報生成說明\n\n根據主題「' + prompt + '」，' + sp.name + ' 自動生成完整投影片。\n\n⚠️ 請直接前往官網使用。',
      audio: '🎵 ' + sp.name + ' 音樂生成說明\n\n根據描述「' + prompt + '」，' + sp.name + ' 生成對應風格音樂。\n\n⚠️ 實際串接需要 API Key。',
    };
    return new Promise(function(resolve) {
      setTimeout(function() { resolve(msgs[sp.type] || sp.name + ' 回應：' + prompt); }, 800 + Math.random()*1200);
    });
  }
  var note = currentImage ? '（已分析圖片）' : '';
  var responses = {
    'claude-sonnet': note + ' Claude Sonnet 分析「' + prompt + '」：從多角度理解，核心概念在於系統性思考框架的建立...',
    'claude-opus':   note + ' Claude Opus 深度解析「' + prompt + '」：透過嚴謹邏輯推理，涉及多個複雜層面...',
    'gpt-4o':        note + ' GPT-4o 回答「' + prompt + '」：關鍵在理解底層原理，先建立基礎框架...',
    'o1':            note + ' o1 推理「' + prompt + '」：Step 1 定義問題 → Step 2 列出條件 → Step 3 推理鏈 → Step 4 結論...',
    'gemini-flash':  note + ' Gemini Flash 回覆「' + prompt + '」：核心是效率與準確度的平衡...',
    'gemini-pro':    note + ' Gemini Pro 詳析「' + prompt + '」：從學術與實務面分析，近年有三個重要突破...',
    'deepseek':      note + ' DeepSeek 分析「' + prompt + '」：最優解需考量成本效益、擴充性、維護難度...',
    'grok':          note + ' Grok 即時分析「' + prompt + '」：根據最新討論趨勢，主流觀點有幾個方向...',
    'llama':         note + ' Llama 開源分析「' + prompt + '」：基於公開訓練資料，核心觀點是...',
    'mistral':       note + ' Mistral 歐洲視角「' + prompt + '」：GDPR 框架下有特別考量...',
    'perplexity':    note + ' Perplexity 搜尋「' + prompt + '」：根據最新網路資料 [來源1][來源2]...',
  };
  return new Promise(function(resolve) {
    setTimeout(function() { resolve(responses[modelId] || modelId + ' 回答：' + prompt); }, 600 + Math.random()*1800);
  });
}

// ══════════════════════════════════════
// 訊息顯示
// ══════════════════════════════════════
function addUserMessage(prompt) {
  var messages = document.getElementById('messages');
  var div = document.createElement('div');
  div.className = 'user-msg';
  if (currentImage) {
    div.innerHTML = escHtml(prompt) + '<img src="' + currentImage + '" alt="上傳圖片" />';
  } else {
    div.textContent = prompt;
  }
  messages.appendChild(div);
}

function addAIResults(models, prompt) {
  var messages = document.getElementById('messages');
  var grid = document.createElement('div');
  grid.className = 'ai-results';

  models.forEach(function(modelId) {
    var cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId, abbr: '?', dot: 'cl' };
    var ts  = Date.now() + Math.random();
    var safePrompt = prompt.replace(/'/g, "\\'");
    var card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML =
      '<div class="rc-head"><div class="ai-dot ' + cfg.dot + '">' + cfg.abbr + '</div><span class="rc-name">' + cfg.name + '</span></div>' +
      '<div class="rc-body loading" id="body-' + modelId + '-' + ts + '">思考中...</div>' +
      '<div class="rc-sep"></div>' +
      '<div class="rc-foot">' +
        '<div class="rc-acts">' +
          '<button class="rc-act" onclick="copyAnswer(this)">複製</button>' +
          '<button class="rc-act" onclick="saveAnswer(this,\'' + modelId + '\',\'' + safePrompt + '\')">收藏</button>' +
        '</div>' +
      '</div>';
    grid.appendChild(card);
  });

  if (viewMode === 'tab') { messages.appendChild(grid); convertToTabMode(grid); }
  else { applyViewMode(grid); messages.appendChild(grid); }

  var vb = document.getElementById('view-btns');
  if (vb) vb.style.display = 'flex';
  var eb = document.getElementById('export-btn');
  if (eb) eb.style.display = 'flex';
  messages.scrollTop = messages.scrollHeight;
  return grid;
}

// ══════════════════════════════════════
// 卡片互動
// ══════════════════════════════════════
function copyAnswer(btn) {
  var body = btn.closest('.result-card').querySelector('.rc-body');
  navigator.clipboard.writeText(body.textContent).then(function() {
    btn.textContent = '✓ 已複製';
    setTimeout(function() { btn.textContent = '複製'; }, 1500);
  });
}

function saveAnswer(btn, modelId, prompt) {
  var body = btn.closest('.result-card').querySelector('.rc-body');
  var cfg  = ALL_MODEL_CONFIG[modelId] || { name: modelId };
  savedItems.push({ model: cfg.name, prompt: prompt, answer: body.textContent, time: new Date().toLocaleString() });
  btn.textContent = '★ 已收藏';
  btn.classList.add('saved');
}

// ══════════════════════════════════════
// 分頁切換
// ══════════════════════════════════════
function switchTab(tab) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  var pg = document.getElementById('tab-' + tab);
  if (pg) pg.classList.add('active');
  var labels = { chat:'對話', compare:'比較表', saved:'收藏' };
  document.querySelectorAll('.nav-pill').forEach(function(t) {
    t.classList.toggle('active', t.textContent.trim() === labels[tab]);
  });
  if (tab === 'compare') renderCompareTable();
  if (tab === 'saved')   renderSavedPage();
}

function setMobileTab(btn) {
  document.querySelectorAll('.mn-btn').forEach(function(t) { t.classList.remove('active'); });
  btn.classList.add('active');
}

function newChat() { location.reload(); }
function resetToWelcome() { location.reload(); }

// ══════════════════════════════════════
// 比較表 / 收藏頁
// ══════════════════════════════════════
function renderCompareTable() {
  var wrap = document.getElementById('compare-table-wrap');
  if (!wrap) return;
  if (chatHistory.length === 0) {
    wrap.innerHTML = '<div class="empty-state"><div class="empty-ico">◈</div><div>先提問後，比較表會自動產生</div></div>';
    return;
  }
  var last = chatHistory[chatHistory.length - 1];
  var html = '<div style="overflow:auto"><table class="compare-table"><thead><tr><th>模型</th><th>回答摘要</th><th>長度</th></tr></thead><tbody>';
  Object.keys(last.answers).forEach(function(modelId) {
    var answer = last.answers[modelId];
    var cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId };
    html += '<tr><td><b>' + cfg.name + '</b></td><td>' + escHtml(answer.slice(0,80)) + '...</td><td>' + answer.length + ' 字</td></tr>';
  });
  html += '</tbody></table></div>';
  wrap.innerHTML = html;
}

function renderSavedPage() {
  var wrap = document.getElementById('saved-cards');
  if (!wrap) return;
  if (savedItems.length === 0) {
    wrap.innerHTML = '<div class="empty-state"><div class="empty-ico">◇</div><div>點擊回答卡片上的「收藏」即可儲存</div></div>';
    return;
  }
  wrap.className = 'saved-grid';
  wrap.innerHTML = savedItems.map(function(s) {
    return '<div class="saved-card"><div class="saved-card-q">問：' + escHtml(s.prompt.slice(0,40)) + '</div><div class="saved-card-a">' + escHtml(s.answer.slice(0,100)) + '...</div><div class="saved-card-model">' + s.model + ' · ' + s.time + '</div></div>';
  }).join('');
}

// ══════════════════════════════════════
// 匯出
// ══════════════════════════════════════
function exportChat() {
  if (chatHistory.length === 0) { alert('沒有對話可以匯出'); return; }
  var text = 'Nexus AI 對話紀錄\n匯出時間：' + new Date().toLocaleString() + '\n' + '='.repeat(40) + '\n\n';
  chatHistory.forEach(function(entry, i) {
    text += '問題 ' + (i+1) + '：' + entry.prompt + '\n\n';
    Object.keys(entry.answers).forEach(function(modelId) {
      var cfg = ALL_MODEL_CONFIG[modelId] || { name: modelId };
      text += '【' + cfg.name + '】\n' + entry.answers[modelId] + '\n\n';
    });
    text += '-'.repeat(40) + '\n\n';
  });
  var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Nexus_AI_' + Date.now() + '.txt';
  a.click();
}

// ══════════════════════════════════════
// 主送出
// ══════════════════════════════════════
async function sendPrompt() {
  var input  = document.getElementById('prompt-input');
  var prompt = input.value.trim();
  if (!prompt && !currentImage) return;
  if (quotaLeft <= 0) { document.getElementById('quota-bar').style.display = 'flex'; return; }

  var models = getSelectedModels();
  if (models.length === 0) {
    // 自動選預設免費模型
    ['claude-sonnet','gpt-4o','gemini-flash'].forEach(function(v) {
      var btn = document.querySelector('.dd-item[data-value="' + v + '"]');
      if (btn) { btn.classList.add('selected'); var c = btn.querySelector('.dd-check'); if(c) c.style.opacity='1'; }
    });
    updateToggleBtn();
    models = getSelectedModels();
  }

  input.value = '';
  document.querySelector('.send-btn').disabled = true;
  var empty = document.querySelector('.empty-hint');
  if (empty) empty.remove();
  var hint = document.getElementById('post-select-hint');
  if (hint) hint.remove();

  addUserMessage(prompt || '（圖片分析）');
  addChatToSidebar(prompt || '圖片分析', models);
  var imageForHistory = currentImage;
  addAIResults(models, prompt);

  var entry = { prompt: prompt || '圖片分析', answers: {}, image: imageForHistory };
  chatHistory.push(entry);

  var allCards = document.querySelectorAll('.result-card');
  var startIdx = allCards.length - models.length;

  await Promise.all(models.map(async function(modelId, i) {
    var response = await simulateAIResponse(modelId, prompt || '請分析這張圖片');
    entry.answers[modelId] = response;
    var card = allCards[startIdx + i];
    if (card) {
      var body = card.querySelector('.rc-body');
      if (body) { body.textContent = response; body.classList.remove('loading'); }
    }
  }));

  clearImage();
  quotaLeft--;
  var chip = document.getElementById('quota-chip');
  if (chip) chip.textContent = quotaLeft + ' 次剩餘';
  if (quotaLeft <= 0) document.getElementById('quota-bar').style.display = 'flex';
  document.querySelector('.send-btn').disabled = false;
  document.getElementById('messages').scrollTop = 99999;
  input.focus();
}

// ══════════════════════════════════════
// 初始化
// ══════════════════════════════════════
document.getElementById('prompt-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendPrompt(); }
});

// Pro 模型初始灰化
document.querySelectorAll('.dd-item').forEach(function(btn) {
  if (btn.querySelector('.tag-p')) {
    btn.style.opacity = '0.4';
    btn.style.pointerEvents = 'none';
  }
});

updateToggleBtn();
renderSidebarList();

// 初始化：設定預設顯示模式為標籤
document.querySelectorAll('.vbtn').forEach(function(b) {
  b.classList.remove('active');
  if (b.title === '標籤') b.classList.add('active');
});
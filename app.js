// ===== Kotokista4 - Menu & Data Management =====

const STORAGE_KEY = 'kotokista4';

// State
let appData = null;
let stats = null;
let currentMode = null;

// ===== Storage =====
function loadStats() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    stats = JSON.parse(raw);
  } else {
    stats = {
      bestWpm: 0,
      avgAccuracy: 0,
      totalSessions: 0,
      totalAccuracy: 0,
      completedGroups: { word: [], sentence: [] }
    };
  }
  return stats;
}

function saveStats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

// ===== Data Loading =====
async function loadData() {
  try {
    const res = await fetch('data.json');
    appData = await res.json();
    return appData;
  } catch (e) {
    console.error('データの読み込みに失敗:', e);
    return null;
  }
}

// ===== Stats Display (修正: 2項目のみ) =====
function renderStats() {
  document.getElementById('stat-wpm').textContent = stats.bestWpm;
  document.getElementById('stat-accuracy').textContent = stats.totalSessions > 0
    ? Math.round(stats.totalAccuracy / stats.totalSessions) + '%'
    : '0%';
}

// ===== Screen Management =====
function showScreen(screenId) {
  ['mode-screen', 'group-screen'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(screenId).classList.remove('hidden');
}

// ===== Group Grid =====
function renderGroupGrid(mode) {
  const grid = document.getElementById('group-grid');
  const title = document.getElementById('group-title');
  grid.innerHTML = '';

  const total = appData.words.length;
  const groupSize = 5;
  const groupCount = Math.ceil(total / groupSize);

  title.textContent = mode === 'word' ? '単語グループ選択' : '文章グループ選択';

  for (let i = 0; i < groupCount; i++) {
    const btn = document.createElement('button');
    btn.className = 'group-btn';
    const start = i * groupSize + 1;
    const end = Math.min((i + 1) * groupSize, total);
    btn.textContent = `${start}-${end}`;

    if (stats.completedGroups[mode] && stats.completedGroups[mode].includes(i)) {
      btn.classList.add('completed');
    }

    btn.addEventListener('click', () => {
      startGame(mode, i);
    });

    grid.appendChild(btn);
  }
}

// ===== Start Game =====
function startGame(mode, groupIndex) {
  const params = new URLSearchParams();
  params.set('mode', mode);
  params.set('group', groupIndex);
  window.location.href = `game.html?${params.toString()}`;
}

// ===== Event Listeners (修正: 単語・文章モードのみ) =====
function setupEvents() {
  // Mode buttons
  document.getElementById('btn-word-mode').addEventListener('click', () => {
    currentMode = 'word';
    renderGroupGrid('word');
    showScreen('group-screen');
  });

  document.getElementById('btn-sentence-mode').addEventListener('click', () => {
    currentMode = 'sentence';
    renderGroupGrid('sentence');
    showScreen('group-screen');
  });

  // Back button
  document.getElementById('btn-back-mode').addEventListener('click', () => {
    showScreen('mode-screen');
  });
}

// ===== Init =====
async function init() {
  loadStats();
  await loadData();
  renderStats();
  setupEvents();
}

document.addEventListener('DOMContentLoaded', init);

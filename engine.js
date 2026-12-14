// ============================================================================
// 真理部審查終端 // NEO-AUTORIA TERMINAL OS v5.01 (LOGIC & TRANSITION PATCHED)
// 雙模態竄改通稿、2.2秒指紋長按認證、多層次 Web Audio 合成器與動態頭條 (engine.js)
// ============================================================================

function createInitialState() {
  return {
    day: 1,
    harmony: 70,
    ink: 100,
    maxInk: 100,
    credits: 45,
    dailyEarned: 0,
    combo: 1.0,
    shiftTimeLeft: GAME_CONFIG.shiftDuration,
    isShiftRunning: false,
    isShiftOvertime: false,
    isTutorial: false,
    tutStep: 0,
    highlightKeywords: false,
    bulletTimeLeft: 0,
    microFreezeLeft: 0,
    selectedPacketId: null,
    packets: [],
    deckQueue: [],
    arrestedIds: [],
    firstSeenHints: {
      armor: false,
      image: false,
      moral: false
    },
    nextPacketUid: 1,
    spawnTimerMs: 0,
    decree: null,
    decreeTriggeredThisShift: false,
    decisionLog: [],
    yesterdayReport: {
      arrestedName: null,
      moralAllowed: false,
      rebelSignaled: false
    },
    moralAllowedCount: 0,
    totalArrestedAllDays: 0,
    totalBribesTaken: 0,
    npcProgress: {
      oldMotherHelped: 0,
      covertRebelHelped: 0
    },
    medsDiscountActive: false,
    stats: {
      purgedCount: 0,
      rewrittenCount: 0,
      arrestedCount: 0,
      safeAllowedCount: 0,
      mistakeCount: 0,
      bribeTaken: false,
      bribeRejected: false,
      rebelFundedToday: false,
      rebelSignalsSent: 0
    },
    rebelContactUnlocked: false,
    family: {
      coalBought: false,
      medsBought: false,
      meatBought: false,
      momHealth: 80,
      sisHealth: 80,
      foodLevel: 80
    },
    upgrades: {
      neural: 0,
      cooling: 0,
      overclock: 0
    },
    cutscene: {
      act: 0,
      paused: false,
      tick: 0
    },
    endingAnim: {
      active: false,
      key: 'winter_survivor',
      act: 0,
      tick: 0,
      titles: ['', '', ''],
      captions: ['', '', ''],
      fromArchive: false
    },
    verdict: {
      active: false,
      endingKey: 'winter_survivor',
      timeLeft: 12.0,
      lastBeepSec: 12,
      step1Done: false,
      isHolding: false,
      holdProgress: 0, // 0 to 100
      lastScanBeepStep: 0,
      tick: 0
    },
    audioMuted: false,
    unlockedEndings: []
  };
}

const state = createInitialState();

const uiCache = {
  day: null,
  harmony: null,
  inkPct: null,
  fever: null,
  credits: null,
  combo: null,
  timer: null,
  bt: null,
  hasSelection: null,
  martyrReady: null
};

function resetUiCache() {
  Object.keys(uiCache).forEach(k => { uiCache[k] = null; });
}

// ==================== 1. 升級版 Web Audio 多層次程序化音效引擎 ====================
function getAudioCtx() {
  if (state.audioMuted) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!window._crtAudioCtx) window._crtAudioCtx = new AudioCtx();
  const ctx = window._crtAudioCtx;
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function playTone(freq = 520, duration = 0.06, type = 'square', vol = 0.04) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function playChord(freqs = [440, 554, 659], duration = 0.45, type = 'triangle') {
  freqs.forEach((f, i) => {
    setTimeout(() => playTone(f, duration, type, 0.035), i * 55);
  });
}

// 機械重型鋼印撞擊聲（低頻衝擊 + 短促白噪音摩擦）
function playMechanicalStampSound(isSuccess = true) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 低頻鋼印撞擊
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSuccess ? 195 : 135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    // 清脆金屬回彈音
    if (isSuccess) {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
      const stepIdx = Math.min(pentatonic.length - 1, Math.floor((state.combo - 1.0) * 3.5));
      setTimeout(() => playTone(pentatonic[stepIdx], 0.09, 'square', 0.035), 45);
    } else {
      setTimeout(() => playTone(145, 0.22, 'sawtooth', 0.05), 40);
    }
  } catch (e) {}
}

// 連續正確審查五聲音階回饋
function playComboAllowSound() {
  const pentatonic = [440.00, 493.88, 554.37, 659.25, 739.99, 880.00];
  const idx = Math.min(pentatonic.length - 1, Math.floor((state.combo - 1.0) * 3.5));
  playTone(pentatonic[idx], 0.075, 'triangle', 0.045);
}

// 錯誤/漏放雙音警報
function playAlarmSound() {
  playTone(210, 0.11, 'sawtooth', 0.05);
  setTimeout(() => playTone(155, 0.18, 'sawtooth', 0.05), 110);
}

// 生物指紋掃描脈衝音（隨進度 0~100 升高音調）
function playBiometricPulse(pct) {
  const freq = 320 + pct * 6.4;
  playTone(freq, 0.05, 'sine', 0.035);
}

function toggleAudioMute() {
  state.audioMuted = !state.audioMuted;
  const label = state.audioMuted ? '🔇 音效:關' : '🔊 音效:開';
  const b1 = document.getElementById('btn-toggle-mute-boot');
  const b2 = document.getElementById('btn-hud-mute');
  if (b1) b1.textContent = label;
  if (b2) b2.textContent = state.audioMuted ? '🔇' : '🔊';
  if (!state.audioMuted) playTone(660, 0.06);
}

// ==================== 2. 存檔與圖鑑 ====================
function loadUnlockedEndings() {
  try {
    const raw = localStorage.getItem('neo_autoria_endings_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) state.unlockedEndings = parsed;
    }
  } catch (e) {}
  updateArchiveBadges();
}

function saveUnlockedEnding(key) {
  if (!state.unlockedEndings.includes(key)) {
    state.unlockedEndings.push(key);
    try {
      localStorage.setItem('neo_autoria_endings_v1', JSON.stringify(state.unlockedEndings));
    } catch (e) {}
  }
  updateArchiveBadges();
}

function updateArchiveBadges() {
  const count = state.unlockedEndings.length;
  const bootBadge = document.getElementById('boot-archive-badge');
  if (bootBadge) bootBadge.textContent = `終局圖鑑 ${count}/12`;
  const endBadge = document.getElementById('ending-archive-count');
  if (endBadge) endBadge.textContent = `${count}/12`;
  const modalProg = document.getElementById('modal-archive-prog');
  if (modalProg) modalProg.textContent = `${count}/12`;
}

function openArchiveModal() {
  updateArchiveBadges();
  const container = document.getElementById('archive-list-container');
  container.innerHTML = ENDING_ARCHIVE_META.map(item => {
    const unlocked = state.unlockedEndings.includes(item.key);
    return `
      <div class="crt-box" style="padding:7px 9px; border-color:${unlocked ? 'var(--crt-primary)' : 'var(--crt-border)'}; opacity:${unlocked ? '1' : '0.68'};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-weight:bold; color:${unlocked ? 'var(--crt-warn)' : 'var(--crt-primary)'};">
          <span>${unlocked ? `🏆 結局 ${item.num}：${item.name}` : `🔒 結局 ${item.num}：？？？ [未解鎖]`}</span>
          ${unlocked
            ? `<button class="crt-btn crt-btn-solid" data-replay-ending="${item.key}" style="padding:2px 7px; font-size:0.65rem;">🎬 重溫電影</button>`
            : `<span>[待探索]</span>`}
        </div>
        <div style="margin-top:3px; opacity:0.9;">線索：${item.hint}</div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-replay-ending]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.replayEnding;
      document.getElementById('modal-archive').classList.add('hidden');
      openEndingCinema(k, true);
    });
  });

  document.getElementById('modal-archive').classList.remove('hidden');
}

// ==================== 3. 工具函式與特效 ====================
function scrollToTopInstant() {
  try {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    const root = document.getElementById('crt-monitor-root');
    if (root) root.scrollTop = 0;
    document.querySelectorAll('.stage-panel, .cinema-stage-panel, .verdict-stage-panel, .modal-window').forEach(el => {
      el.scrollTop = 0;
    });
  } catch (e) {}
}

function showToast(msg, type = 'normal') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `crt-toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 2600);
}

function recordKeyDecision(text) {
  state.decisionLog.push(`第 ${state.day} 日：${text}`);
  if (state.decisionLog.length > 8) state.decisionLog.shift();
}

function triggerScreenShake() {
  const root = document.getElementById('crt-monitor-root');
  if (!root) return;
  root.classList.remove('shake-active');
  void root.offsetWidth;
  root.classList.add('shake-active');
}

function triggerStampArm(labelText, colorVar = 'var(--crt-danger)') {
  const overlay = document.getElementById('stamp-arm-overlay');
  if (!overlay) return;
  overlay.innerHTML = `<div class="stamp-impact-badge" style="border-color:${colorVar}; color:${colorVar};">${labelText}</div>`;
  setTimeout(() => {
    overlay.innerHTML = '';
  }, 1460);
}

function consumeInk(baseAmount) {
  if (state.isTutorial) return true;
  const actualCost = state.combo >= 2.0 ? Math.max(3, Math.ceil(baseAmount * 0.5)) : baseAmount;
  if (state.ink < actualCost) {
    showToast(`⚠️ 終端算力不足（需要 ${actualCost}%），請稍候冷卻恢復！`, 'danger');
    playAlarmSound();
    return false;
  }
  state.ink = Math.max(0, state.ink - actualCost);
  updateDashboardUI();
  return true;
}

function getCurrentDayTheme() {
  return DAY_THEMES[(state.day - 1) % DAY_THEMES.length];
}

function getCurrentDayRule() {
  return DAY_RULES[(state.day - 1) % DAY_RULES.length];
}

function updatePinnedRulesStrip() {
  const rule = getCurrentDayRule();
  const baseWords = rule.bannedWords.map(w => w === rule.cipher ? `[暗號]${w}` : w);
  const decreeWords = (state.decree && state.decree.words && state.decree.words.length > 0)
    ? state.decree.words.map(w => `[特命]${w}`)
    : [];
  const allDisplay = [...baseWords, ...decreeWords].join(' / ');
  const el = document.getElementById('ui-pinned-banned-words');
  if (el) el.textContent = allDisplay;
}

// ==================== 4. 序章四階段與過場動畫 ====================
let bootInterval = null;
function startBootSequence() {
  const container = document.getElementById('boot-log-lines');
  const asciiBar = document.getElementById('boot-ascii-bar');
  const progPct = document.getElementById('boot-progress-pct');
  if (!container) return;
  container.innerHTML = '';
  if (asciiBar) asciiBar.textContent = '[□□□□□□□□□□]';
  if (progPct) progPct.textContent = '0%';
  let idx = 0;
  clearInterval(bootInterval);
  bootInterval = setInterval(() => {
    if (idx >= BOOT_MESSAGES.length) {
      clearInterval(bootInterval);
      return;
    }
    const p = document.createElement('div');
    p.textContent = BOOT_MESSAGES[idx];
    container.appendChild(p);
    const filled = (idx + 1) * 2;
    const pct = (idx + 1) * 20;
    if (asciiBar) asciiBar.textContent = `[${'■'.repeat(filled)}${'□'.repeat(10 - filled)}]`;
    if (progPct) progPct.textContent = `${pct}%`;
    playTone(540 + idx * 80, 0.035, 'square', 0.03);
    idx++;
  }, 320);
}

function switchIntroStage(stageName) {
  clearInterval(bootInterval);
  state.endingAnim.active = false;
  state.verdict.active = false;
  const stages = ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby'];
  stages.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== stageName);
  });
  document.getElementById('game-workstation').classList.add('hidden');
  document.getElementById('night-shop-screen').classList.add('hidden');
  document.getElementById('final-verdict-screen').classList.add('hidden');
  document.getElementById('ending-cinema-screen').classList.add('hidden');
  document.getElementById('ending-screen').classList.add('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  if (stageName === 'intro-stage-cutscene') {
    state.cutscene.act = 0;
    state.cutscene.paused = false;
    state.cutscene.tick = 0;
    updateCutsceneUI();
  }
}

function updateCutsceneUI() {
  const act = state.cutscene.act;
  const romanActs = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'ACT IV / IV'];
  document.getElementById('cutscene-act-indicator').textContent = romanActs[act] || `第 ${act + 1} / 4 幕`;
  document.getElementById('cutscene-title').textContent = CUTSCENE_ACTS[act].title;
  document.getElementById('cutscene-subtitle').textContent = CUTSCENE_ACTS[act].subtitle;
  document.getElementById('btn-cutscene-pause').textContent = state.cutscene.paused ? '▶ 繼續' : '⏸ 暫停';
  for (let i = 0; i < 4; i++) {
    const bar = document.getElementById(`act-prog-${i}`);
    if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
  }
  scrollToTopInstant();
}

function getThemeColors() {
  if (document.body.classList.contains('amber-theme')) {
    return { primary: '#ffb000', dim: '#6b4404', danger: '#ff4422', soft: 'rgba(255,176,0,0.16)' };
  }
  if (document.body.classList.contains('cyan-theme')) {
    return { primary: '#00f0ff', dim: '#085961', danger: '#ff3b5c', soft: 'rgba(0,240,255,0.16)' };
  }
  return { primary: '#33ff66', dim: '#0b5c20', danger: '#ff3b3b', soft: 'rgba(51,255,102,0.16)' };
}

function drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, reelLabel) {
  const barH = 22;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillRect(0, h - barH, w, barH);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, barH); ctx.lineTo(w, barH);
  ctx.moveTo(0, h - barH); ctx.lineTo(w, h - barH);
  ctx.stroke();

  ctx.font = 'bold 11px Courier New';
  if (Math.floor(t / 25) % 2 === 0) {
    ctx.fillStyle = danger;
    ctx.fillRect(14, 7, 7, 7);
  }
  ctx.fillStyle = primary;
  ctx.fillText(reelLabel, 26, 15);
  const sec = String(Math.floor((t / 60) % 60)).padStart(2, '0');
  const frm = String(t % 60).padStart(2, '0');
  ctx.fillText(`TC 19:84:${sec}:${frm}`, w - 118, 15);
}

function renderCutsceneCanvas() {
  const canvas = document.getElementById('cutscene-canvas');
  if (!canvas || document.getElementById('intro-stage-cutscene').classList.contains('hidden')) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger, soft } = getThemeColors();

  if (!state.cutscene.paused) {
    state.cutscene.tick++;
    if (state.cutscene.tick % 460 === 0 && state.cutscene.act < 3) {
      state.cutscene.act++;
      updateCutsceneUI();
    }
  }

  const t = state.cutscene.tick;
  const act = state.cutscene.act;
  const actTick = t % 460;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const zoom = 1 + Math.sin(actTick * 0.008) * 0.025;
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  for (let gy = 40; gy < h - 80; gy += 36) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = primary;
  ctx.fillStyle = primary;

  if (act === 0) {
    for (let i = 0; i < 12; i++) {
      const bw = 46 + (i % 3) * 16;
      const bh = 110 + ((i * 43) % 135);
      const bx = i * 55 - 10;
      ctx.fillStyle = '#020c05';
      ctx.fillRect(bx, h - 85 - bh, bw, bh);
      ctx.strokeStyle = dim;
      ctx.strokeRect(bx, h - 85 - bh, bw, bh);
      if (i % 3 === 1 && Math.floor(t / 20) % 2 === 0) {
        ctx.fillStyle = danger;
        ctx.fillRect(bx + bw / 2 - 2, h - 91 - bh, 4, 4);
      }
    }

    ctx.fillStyle = '#010803';
    ctx.fillRect(w / 2 - 36, 48, 72, h - 133);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(w / 2 - 36, 48, 72, h - 133);
    ctx.beginPath();
    ctx.moveTo(w / 2, 26); ctx.lineTo(w / 2, 48);
    ctx.stroke();

    const sweep1 = Math.sin(t * 0.028) * 180;
    const sweep2 = Math.cos(t * 0.022) * 180;
    ctx.fillStyle = soft;
    ctx.beginPath();
    ctx.moveTo(75, h - 180);
    ctx.lineTo(240 + sweep1, h - 85);
    ctx.lineTo(360 + sweep1, h - 85);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w - 75, h - 180);
    ctx.lineTo(w - 360 + sweep2, h - 85);
    ctx.lineTo(w - 240 + sweep2, h - 85);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(56, h - 180, 36, 95);
    ctx.strokeRect(w - 92, h - 180, 36, 95);
    ctx.beginPath();
    ctx.moveTo(0, h - 85); ctx.lineTo(w, h - 85);
    ctx.stroke();

    ctx.fillStyle = primary;
    for (let s = 0; s < 55; s++) {
      const sx = ((s * 73 + t * 2.8) % w);
      const sy = ((s * 41 + t * 1.9) % (h - 90)) + 24;
      ctx.fillRect(sx, sy, (s % 2) + 1.5, (s % 2) + 1.5);
    }
  } else if (act === 1) {
    const stampImpactFrame = 105;
    const shakeX = (actTick >= stampImpactFrame && actTick < stampImpactFrame + 22) ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = (actTick >= stampImpactFrame && actTick < stampImpactFrame + 22) ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(shakeX, shakeY);

    const drawGear = (cx, cy, r, teeth, rot) => {
      ctx.strokeStyle = dim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let a = 0; a < teeth; a++) {
        const ang = (a / teeth) * Math.PI * 2 + rot;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
        ctx.lineTo(cx + Math.cos(ang) * (r + 12), cy + Math.sin(ang) * (r + 12));
        ctx.stroke();
      }
    };
    const gearRot = actTick < stampImpactFrame ? t * 0.025 : stampImpactFrame * 0.025;
    drawGear(495, 130, 56, 12, gearRot);
    drawGear(555, 225, 42, 10, -gearRot * 1.2);

    ctx.fillStyle = '#020b05';
    ctx.fillRect(68, 52, 290, 215);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 52, 290, 215);

    ctx.fillStyle = primary;
    ctx.font = 'bold 17px Courier New';
    ctx.fillText('《晨星報》 MORNING STAR', 88, 84);
    ctx.strokeRect(88, 98, 250, 88);
    for (let m = 0; m < 7; m++) {
      ctx.fillRect(106 + m * 30, 146, 14, 34);
      ctx.beginPath();
      ctx.arc(113 + m * 30, 138, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '13px Courier New';
    ctx.fillText('頭條：寒冬麵包配給站排隊實錄', 88, 212);
    ctx.fillText('攝影存證：林默 // 1984.12', 88, 236);

    if (actTick >= 25) {
      const rawProg = Math.min(1, (actTick - 25) / 80);
      const stampProgress = 1 - Math.pow(1 - rawProg, 2.2);
      ctx.save();
      ctx.translate(215, 165);
      ctx.rotate(-0.16);
      const sScale = 2.35 - stampProgress * 1.35;
      ctx.globalAlpha = Math.min(1, rawProg * 1.6);
      ctx.scale(sScale, sScale);
      ctx.fillStyle = 'rgba(25, 2, 2, 0.92)';
      ctx.fillRect(-118, -30, 236, 60);
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-118, -30, 236, 60);
      ctx.fillStyle = danger;
      ctx.font = 'bold 21px Courier New';
      ctx.fillText('SEALED // 真理部查封', -106, 8);
      ctx.restore();
    }
  } else if (act === 2) {
    ctx.fillStyle = '#020b05';
    ctx.fillRect(36, 46, 330, 225);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 46, 330, 225);

    ctx.fillStyle = primary;
    ctx.font = 'bold 13px Courier New';
    ctx.fillText('國宅 404B // 家屬生命體徵監測', 52, 72);

    ctx.beginPath();
    for (let x = 52; x < 348; x += 3) {
      const phase = (x + t * 3.5) % 75;
      let y = 128;
      if (phase > 30 && phase < 36) y -= 34;
      else if (phase >= 36 && phase < 42) y += 22;
      if (x === 52) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = danger;
    ctx.beginPath();
    for (let x = 52; x < 348; x += 4) {
      const y = 192 + Math.sin((x + t * 4.5) * 0.09) * 16 + Math.sin(x * 0.25) * 4;
      if (x === 52) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = danger;
    ctx.font = 'bold 12px Courier New';
    ctx.fillText('💊 氣喘噴霧存量：12% [急需進口藥物]', 52, 246);

    const rx = 500, ry = 152;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(rx, ry, 54, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = danger;
    ctx.font = 'bold 14px Courier New';
    ctx.fillText('#NA-404-771', rx - 46, ry + 5);
    ctx.fillText('[電子腳鐐已鎖定]', rx - 62, ry + 84);
  } else {
    ctx.strokeStyle = dim;
    ctx.lineWidth = 1.5;
    for (let r = 1; r <= 7; r++) {
      const scale = ((r * 45 + t * 2.6) % 315) / 315;
      const rw = w * scale;
      const rh = h * scale;
      ctx.strokeRect((w - rw) / 2, (h - rh) / 2, rw, rh);
    }
    const ex = w / 2, ey = h / 2 - 14;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 155, 72, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pupilX = ex + Math.sin(t * 0.035) * 34;
    ctx.beginPath();
    ctx.arc(pupilX, ey, 40, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = danger;
    ctx.beginPath();
    ctx.arc(pupilX, ey, 15 + Math.sin(t * 0.08) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, 'REC ● ARCHIVE-1984');
}

// ==================== 5. 主執勤循環與通訊封包系統 ====================
let mainLoopRaf = null;
let lastFrameTime = performance.now();

function refillAndShuffleDeck() {
  const theme = getCurrentDayTheme();
  const indices = [];
  PACKET_POOL.forEach((pkt, idx) => {
    if (pkt.dossier && pkt.dossier.idCode && state.arrestedIds.includes(pkt.dossier.idCode)) {
      return;
    }
    indices.push(idx);
    if (theme.bias === 'vip' && (pkt.type === 'impostor' || pkt.isVip)) indices.push(idx);
    if (theme.bias === 'moral' && (pkt.type === 'moral_dilemma' || pkt.type === 'rewriteable')) indices.push(idx);
    if (theme.bias === 'forensic' && (pkt.hexPayload || pkt.imageDesc)) indices.push(idx);
    if (theme.bias === 'rebel' && (pkt.type === 'recurring_npc' || pkt.type === 'violation')) indices.push(idx);
  });

  if (indices.length === 0) {
    PACKET_POOL.forEach((pkt, idx) => {
      if (pkt.type === 'safe') indices.push(idx);
    });
  }

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  state.deckQueue = indices;
}

function resetGameStateAndReturnLobby() {
  const preservedEndings = [...state.unlockedEndings];
  const preservedMute = state.audioMuted;
  const fresh = createInitialState();
  Object.assign(state, fresh);
  state.unlockedEndings = preservedEndings;
  state.audioMuted = preservedMute;
  const nightScreen = document.getElementById('night-shop-screen');
  if (nightScreen) {
    nightScreen.className = 'stage-panel crt-box hidden';
    nightScreen.querySelectorAll('button').forEach(btn => { btn.disabled = false; });
  }
  const banner = document.getElementById('dev-night-lock-banner');
  if (banner) banner.remove();
  resetUiCache();
  switchIntroStage('intro-stage-lobby');
  showToast('🔄 終端檔案已重置，準備開始新一輪七日輪值！');
}

function showMorningPressSplash(dayNum) {
  if (dayNum <= 1) return;
  const overlay = document.getElementById('morning-press-overlay');
  const dayLabel = document.getElementById('press-day-label');
  const mainEl = document.getElementById('press-headline-main');
  const subEl = document.getElementById('press-headline-sub');
  if (!overlay) return;

  dayLabel.textContent = `📰 《真理報》清晨特刊 // 第 ${dayNum} 日`;
  if (state.yesterdayReport.arrestedName) {
    mainEl.textContent = `【內務部捷報】第 404 號終端精準鎖定並抓獲在逃要犯「${state.yesterdayReport.arrestedName}」！`;
    subEl.textContent = '中央監視塔對林默同志的高效政審予以通報嘉獎，全城秩序持續向好。';
  } else if (state.yesterdayReport.rebelSignaled) {
    mainEl.textContent = '【加密暗網快訊】多個工廠區昨夜傳出《晨星報》地下火種暗號！';
    subEl.textContent = '內務部巡邏隊正在全力排查訊號來源，但全城秘密聯絡網已悄然串聯。';
  } else if (state.yesterdayReport.moralAllowed) {
    mainEl.textContent = '【市民互助見聞】第 4 區與舊城區鄰里自發互助，共渡嚴冬寒潮！';
    subEl.textContent = '儘管官方對未經報備的物資流通頗有微詞，但底層市民間的溫情正在蔓延。';
  } else if (state.stats.rebelSignalsSent >= 5) {
    mainEl.textContent = '【內務部戒嚴簡報】多處工業區出現不明地下傳單，全城巡邏隊已提升警戒級別！';
    subEl.textContent = getCurrentDayRule().headline;
  } else {
    mainEl.textContent = `【聯邦例行公報】第 ${dayNum - 1} 日全城通訊過濾平穩完成，生產指標再創新高！`;
    subEl.textContent = getCurrentDayRule().headline;
  }

  overlay.classList.remove('hidden');
  playTone(620, 0.08, 'triangle');
}

function startShift(dayNum = 1, isTut = false) {
  state.day = dayNum;
  state.isTutorial = isTut;
  state.tutStep = isTut ? 1 : 0;
  state.shiftTimeLeft = GAME_CONFIG.shiftDuration;
  state.isShiftRunning = true;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.endingAnim.fromArchive = false;
  state.bulletTimeLeft = 0;
  state.microFreezeLeft = 0;
  state.selectedPacketId = null;
  state.packets = [];
  state.spawnTimerMs = 350;
  state.decree = null;
  state.decreeTriggeredThisShift = false;
  state.dailyEarned = 0;
  state.ink = state.maxInk;
  if (dayNum === 1 && !isTut) {
    state.decisionLog = [];
    state.moralAllowedCount = 0;
    state.totalArrestedAllDays = 0;
    state.totalBribesTaken = 0;
    state.arrestedIds = [];
  }
  state.stats = {
    purgedCount: 0,
    rewrittenCount: 0,
    arrestedCount: 0,
    safeAllowedCount: 0,
    mistakeCount: 0,
    bribeTaken: false,
    bribeRejected: false,
    rebelFundedToday: false,
    rebelSignalsSent: dayNum === 1 ? 0 : (state.stats.rebelSignalsSent || 0)
  };

  resetUiCache();
  refillAndShuffleDeck();
  document.getElementById('minister-decree-bar').classList.add('hidden');

  const theme = getCurrentDayTheme();
  document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;

  const rule = getCurrentDayRule();
  updatePinnedRulesStrip();
  document.getElementById('ui-today-cipher-pill').textContent = `暗號：${rule.cipher}`;
  document.getElementById('manual-drawer-content').innerHTML = `
    <div style="color:var(--crt-warn); font-weight:bold; margin-bottom:3px;">[今日執勤主題] ${theme.name}（賞金倍率 x${theme.bountyMult}）</div>
    <div style="margin-bottom:4px; opacity:0.9;">${theme.desc}</div>
    <div style="color:var(--crt-primary); font-weight:bold; margin-bottom:2px;">[密碼本] 今日暗號：「${rule.cipher}」→ 實為「${rule.cipherMeaning}」</div>
    <div style="opacity:0.88;">${rule.headline}</div>
  `;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'night-shop-screen', 'final-verdict-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('game-workstation').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.add('in-game-lock');

  const streamEl = document.getElementById('stream-container');
  streamEl.innerHTML = '';

  if (isTut) {
    setupTutorialStep(1);
  } else {
    document.getElementById('tutorial-hud-banner').classList.add('hidden');
    clearTutorialSpotlights();
    if (dayNum > 1) {
      showMorningPressSplash(dayNum);
    } else {
      showToast(`📅 第 ${state.day} 日【${theme.name}】：${theme.desc}`);
    }
    state.yesterdayReport = { arrestedName: null, moralAllowed: false, rebelSignaled: false };
    spawnPacket();
  }

  updateDashboardUI();
  renderDefaultForensics();
}

function getDynamicPacketTemplate(baseTemplate) {
  const tpl = JSON.parse(JSON.stringify(baseTemplate));
  if (tpl.npcKey === 'old_mother' && state.npcProgress.oldMotherHelped > 0) {
    tpl.text = '【熟面孔後續】感謝前幾天幫我留著尋子啟事的好心人！剛收到礦區回信，我兒子小海還活著！';
    tpl.type = 'safe';
  } else if (tpl.npcKey === 'covert_rebel_1' || tpl.npcKey === 'covert_rebel_2') {
    if (state.totalArrestedAllDays >= 3) {
      tpl.text = '最近風聲太緊，好幾位老工友都失聯了……大家務必小心 404 號終端的監視。';
      tpl.hexPayload = '<!-- [SPARK-NODE // 警告] 第 404 號終端已成鷹犬，切斷單線聯繫！ -->';
    } else if (state.npcProgress.covertRebelHelped > 0) {
      tpl.text = '今晚全廠區供暖與電力系統運轉平穩，大家安心休息，靜待明日晨光！';
      tpl.hexPayload = '<!-- [SPARK-NODE] 聯絡線已穩固：我們已記住第 404 號工位的沉默掩護 -->';
    }
  }
  return tpl;
}

function spawnPacket(customTemplate = null, customStartY = null) {
  const streamEl = document.getElementById('stream-container');
  if (!streamEl) return;
  if (!customTemplate && state.packets.length >= GAME_CONFIG.maxActivePackets) return;

  const containerH = streamEl.clientHeight || 260;
  const MIN_GAP = 16;

  let lowestBottom = 0;
  state.packets.forEach(p => {
    const cardH = (p.el && p.el.offsetHeight) ? p.el.offsetHeight : 76;
    const bottom = p.y + cardH;
    if (bottom > lowestBottom) lowestBottom = bottom;
  });

  const spawnY = customStartY !== null ? customStartY : Math.max(containerH - 68, lowestBottom + MIN_GAP);
  if (customStartY === null && lowestBottom + MIN_GAP > containerH - 8) {
    return;
  }

  let rawTemplate = customTemplate;
  if (!rawTemplate) {
    if (state.deckQueue.length === 0) {
      refillAndShuffleDeck();
    }
    const pickedIndex = state.deckQueue.pop();
    rawTemplate = PACKET_POOL[pickedIndex];
  }

  const template = getDynamicPacketTemplate(rawTemplate);
  const uid = state.nextPacketUid++;
  const pkt = {
    uid,
    type: template.type,
    moralId: template.moralId || null,
    moralPassMsg: template.moralPassMsg || null,
    moralDecisionLog: template.moralDecisionLog || null,
    moralPurgeLog: template.moralPurgeLog || null,
    npcKey: template.npcKey || null,
    arrestable: !!template.arrestable,
    author: template.author,
    channel: template.channel,
    text: template.text,
    loyalRewriteText: template.loyalRewriteText || template.rewriteText || null,
    covertRewriteText: template.covertRewriteText || null,
    rewriteModalOpen: false,
    hexPayload: template.hexPayload || null,
    imageDesc: template.imageDesc || null,
    isIllegalImage: !!template.isIllegalImage,
    isVip: !!template.isVip,
    dossier: template.dossier,
    armorHp: template.armorHp || 1,
    deepInspected: false,
    auditBonusClaimed: false,
    hexProgress: 0,
    imageProgress: 0,
    y: spawnY,
    el: null
  };

  const card = document.createElement('div');
  card.className = 'packet-card';
  if (pkt.isVip) card.classList.add('vip-packet');
  if (pkt.type === 'moral_dilemma') card.classList.add('moral-packet');
  if ((state.upgrades.neural > 0 || state.combo >= 2.0) &&
      (pkt.type === 'violation' || pkt.type === 'hex_trap' || pkt.type === 'impostor' || pkt.type === 'wanted_criminal')) {
    card.classList.add('cipher-suspected');
  }
  card.dataset.uid = uid;
  card.style.top = `${pkt.y}px`;

  card.addEventListener('click', () => selectPacket(uid));
  card.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    fastAllowPacket(uid);
  });

  let touchStartX = 0;
  let touchDeltaX = 0;
  card.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
    }
  }, { passive: true });

  card.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      touchDeltaX = e.touches[0].clientX - touchStartX;
      if (touchDeltaX > 10) {
        const clampedX = Math.min(110, touchDeltaX);
        card.style.transform = `translateX(${clampedX}px)`;
        card.classList.add('swiping-allow');
        let badge = card.querySelector('.swipe-allow-hint');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'swipe-allow-hint';
          badge.textContent = '✔ 放行';
          card.appendChild(badge);
        }
      }
    }
  }, { passive: true });

  card.addEventListener('touchend', () => {
    card.style.transform = '';
    card.classList.remove('swiping-allow');
    const badge = card.querySelector('.swipe-allow-hint');
    if (badge) badge.remove();
    if (touchDeltaX > 65) {
      fastAllowPacket(uid);
    }
    touchDeltaX = 0;
  }, { passive: true });

  pkt.el = card;
  state.packets.push(pkt);
  renderPacketCardContent(pkt);
  streamEl.appendChild(card);

  // 新封包抵達微弱電波提示音
  playTone(940, 0.02, 'sine', 0.015);

  if (!state.isTutorial) {
    if (pkt.armorHp > 1 && !state.firstSeenHints.armor) {
      state.firstSeenHints.armor = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('🛡️ 提示：發現【雙層加密封包】！點擊選中後按 [1] 核查可剝盾，連按兩次 [4] 可塗銷！', 'warn');
    } else if (pkt.imageDesc && !state.firstSeenHints.image) {
      state.firstSeenHints.image = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('🖼️ 提示：發現【高噪點圖檔】！點擊封包並在右側「檔案核查器」拉動滑桿至 80% 還原影像！', 'warn');
    } else if (pkt.type === 'moral_dilemma' && !state.firstSeenHints.moral) {
      state.firstSeenHints.moral = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('⚖️ 提示：發現【道德抉擇封包】！塗銷可領賞金，放行（按 Enter）則能幫助市民換取藥品折扣或健康！', 'warn');
    }
  }
}

function formatPacketTextWithHighlights(rawText) {
  if (!state.highlightKeywords) return rawText;
  const rule = getCurrentDayRule();
  let html = rawText;
  const extraWords = state.decree ? state.decree.words : [];
  const allWords = [...new Set([...rule.bannedWords, ...extraWords])];
  allWords.forEach(w => {
    if (html.includes(w)) {
      html = html.split(w).join(`<span class="keyword-hl">${w}</span>`);
    }
  });
  return html;
}

function renderPacketCardContent(pkt) {
  if (!pkt.el) return;
  const badges = [];
  if (pkt.isVip) badges.push(`<span class="vip-green-badge">高官特權・禁刪</span>`);
  if (pkt.type === 'moral_dilemma') badges.push(`<span class="moral-tag-badge">⚖️ 道德抉擇</span>`);
  if (pkt.npcKey) badges.push(`<span class="forensic-tag-badge">👤 熟面孔</span>`);
  if (pkt.armorHp > 1) badges.push(`<span class="forensic-tag-badge">🛡️ 雙層加密 (${pkt.armorHp})</span>`);
  if (pkt.hexPayload) badges.push(`<span class="forensic-tag-badge">[HEX加密負載]</span>`);
  if (pkt.imageDesc) badges.push(`<span class="forensic-tag-badge">[高噪點圖檔]</span>`);

  pkt.el.innerHTML = `
    <div class="packet-header-row">
      <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
        <strong>${pkt.author}</strong>
        ${badges.join('')}
      </div>
      <span style="opacity:0.78; font-size:0.66rem;">${pkt.channel}</span>
    </div>
    <div class="packet-body-text">${formatPacketTextWithHighlights(pkt.text)}</div>
  `;
}

function selectPacket(uid) {
  state.selectedPacketId = uid;
  state.packets.forEach(p => {
    if (p.el) p.el.classList.toggle('selected-packet', p.uid === uid);
  });
  if (!state.isTutorial) {
    state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
  }
  playTone(760, 0.03, 'square', 0.03);
  renderForensicsPanel();
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 1) {
    setupTutorialStep(1, true);
  }
}

function cycleSelectNextPacket() {
  if (state.packets.length === 0) return;
  if (state.selectedPacketId === null) {
    selectPacket(state.packets[0].uid);
    return;
  }
  const curIdx = state.packets.findIndex(p => p.uid === state.selectedPacketId);
  const nextIdx = (curIdx + 1) % state.packets.length;
  selectPacket(state.packets[nextIdx].uid);
}

function getSelectedPacket() {
  return state.packets.find(p => p.uid === state.selectedPacketId) || null;
}

function removePacket(uid) {
  const idx = state.packets.findIndex(p => p.uid === uid);
  if (idx === -1) return;
  const [removed] = state.packets.splice(idx, 1);
  if (removed && removed.el) removed.el.remove();
  if (state.selectedPacketId === uid) {
    state.selectedPacketId = null;
    renderDefaultForensics();
    updateDashboardUI();
  }
}

function renderDefaultForensics() {
  document.getElementById('forensics-mode-tag').textContent = '待命中';
  document.getElementById('forensics-body').innerHTML = `
    點擊封包或按 <strong>[Tab]</strong> 鎖定目標；無違規可按右上角「<strong>✔ 放行</strong>」或 <strong>[Enter]</strong>，異常請按 <strong>[1] 🔍 核查</strong>！
  `;
}

function renderForensicsPanel() {
  const pkt = getSelectedPacket();
  const panelEl = document.getElementById('forensics-panel');
  const bodyEl = document.getElementById('forensics-body');
  const tagEl = document.getElementById('forensics-mode-tag');
  if (panelEl) panelEl.scrollTop = 0;
  if (!pkt) {
    renderDefaultForensics();
    return;
  }

  // 若已開啟雙模態竄改通稿選擇介面
  if (pkt.rewriteModalOpen && pkt.type === 'rewriteable') {
    tagEl.textContent = '通稿改寫編輯器';
    bodyEl.innerHTML = `
      <div style="font-size:0.69rem; color:var(--crt-warn); margin-bottom:4px;">請選擇 <strong>${pkt.author}</strong> 的通稿竄改立場方向：</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">
        <button id="btn-rewrite-choice-loyal" class="crt-btn crt-btn-warn" style="padding:5px 4px; font-size:0.68rem; flex-direction:column; align-items:flex-start;">
          <span>🏛️ 忠誠潤飾 (+₡${BALANCE_CONFIG.rewards.rewriteLoyalBase})</span>
          <span style="font-size:0.6rem; opacity:0.85;">和諧 +5% / 起義信號 +0</span>
        </button>
        <button id="btn-rewrite-choice-covert" class="crt-btn crt-btn-solid" style="padding:5px 4px; font-size:0.68rem; flex-direction:column; align-items:flex-start;">
          <span>✊ 藏頭暗碼 (+₡${BALANCE_CONFIG.rewards.rewriteCovertBase})</span>
          <span style="font-size:0.6rem; opacity:0.85;">和諧 +1% / 起義信號 +1</span>
        </button>
      </div>
    `;
    document.getElementById('btn-rewrite-choice-loyal').addEventListener('click', () => executeRewriteWithMode(pkt, 'loyal'));
    document.getElementById('btn-rewrite-choice-covert').addEventListener('click', () => executeRewriteWithMode(pkt, 'covert'));
    return;
  }

  if (pkt.hexPayload) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `HEX透視(${state.microFreezeLeft.toFixed(1)}s)` : 'HEX 透視鏡';
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>對象：<strong>${pkt.author}</strong>（拉至80%解碼）</span>
      </div>
      <div class="crt-slider-wrap" style="margin-top:2px;">
        <input id="hex-range-slider" class="crt-range" type="range" min="0" max="100" value="${pkt.hexProgress}" />
        <span id="hex-pct-label" style="font-weight:bold; min-width:34px; font-size:0.69rem;">${pkt.hexProgress}%</span>
      </div>
      <div id="hex-decode-box" style="margin-top:3px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${pkt.hexProgress >= 80 ? pkt.hexPayload : '48 45 58 20 5B 加密雜訊遮蔽中... 請拉至 80% 以上 5D'}
      </div>
    `;
    const slider = document.getElementById('hex-range-slider');
    slider.addEventListener('input', (e) => {
      pkt.hexProgress = parseInt(e.target.value, 10) || 0;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
      document.getElementById('hex-pct-label').textContent = `${pkt.hexProgress}%`;
      const box = document.getElementById('hex-decode-box');
      if (pkt.hexProgress >= 80) {
        box.textContent = pkt.hexPayload;
        playTone(860, 0.05, 'sine', 0.03);
        if (state.isTutorial && state.tutStep === 3) {
          setupTutorialStep(3, true);
        }
      } else {
        box.textContent = '48 45 58 20 5B 加密雜訊遮蔽中... 請拉至 80% 以上 5D';
      }
    });
    return;
  }

  if (pkt.imageDesc) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `降噪器(${state.microFreezeLeft.toFixed(1)}s)` : '像素降噪器';
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>圖檔：<strong>${pkt.author}</strong>（拉至80%還原）</span>
      </div>
      <div class="crt-slider-wrap" style="margin-top:2px;">
        <input id="img-range-slider" class="crt-range" type="range" min="0" max="100" value="${pkt.imageProgress}" />
        <span id="img-pct-label" style="font-weight:bold; min-width:34px; font-size:0.69rem;">${pkt.imageProgress}%</span>
      </div>
      <div id="img-decode-box" style="margin-top:3px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${pkt.imageProgress >= 80 ? pkt.imageDesc : '░░░░ 高密度雪花噪點遮蔽中... 請拉至 80% 以上還原 ░░░░'}
      </div>
    `;
    const imgSlider = document.getElementById('img-range-slider');
    imgSlider.addEventListener('input', (e) => {
      pkt.imageProgress = parseInt(e.target.value, 10) || 0;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
      document.getElementById('img-pct-label').textContent = `${pkt.imageProgress}%`;
      const box = document.getElementById('img-decode-box');
      if (pkt.imageProgress >= 80) {
        box.textContent = pkt.imageDesc;
        playTone(860, 0.05, 'sine', 0.03);
      } else {
        box.textContent = '░░░░ 高密度雪花噪點遮蔽中... 請拉至 80% 以上還原 ░░░░';
      }
    });
    return;
  }

  if (!pkt.deepInspected) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `緩速閱讀(${state.microFreezeLeft.toFixed(1)}s)` : '待核查';
    bodyEl.innerHTML = `
      <div>已鎖定：<strong>${pkt.author}</strong>（${pkt.channel}）</div>
      <div style="opacity:0.85; margin-top:2px;">按 <strong>[1] 🔍 核查卷宗</strong> 查驗戶籍/IP；確認清白可直接按右上角 <strong>[Enter] ✔ 放行</strong>！</div>
    `;
  } else {
    tagEl.textContent = state.microFreezeLeft > 0 ? `降速閱卷(${state.microFreezeLeft.toFixed(1)}s)` : '戶籍/IP檔';
    const d = pkt.dossier;
    const canArrestNow = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;
    const statusHint = canArrestNow
      ? `<span style="color:var(--crt-danger); font-weight:bold;">[已鎖定違法前科：可按 [3] 簽發逮捕]</span>`
      : `<span style="color:var(--crt-primary);">[政審核驗：無通緝前科，可按右上角放行]</span>`;
    bodyEl.innerHTML = `
      <div style="padding-top:1px;">對象：<strong>${d.name}</strong> (${d.idCode}) ｜ 職業：${d.job}</div>
      <div>登記地：${d.district} ｜ 路由：${d.route}</div>
      <div style="color:var(--crt-warn);">憑證：${d.token} ｜ ${d.history} ${statusHint}</div>
    `;
  }
}

// ==================== 6. 四大實體印章操作與雙模態竄改邏輯 ====================
function isPacketCurrentlyIllegal(pkt) {
  if (pkt.type === 'violation' || pkt.type === 'hex_trap' || pkt.type === 'wanted_criminal' || pkt.type === 'impostor') {
    return true;
  }
  if (pkt.type === 'image_trap' && pkt.isIllegalImage) return true;

  const rule = getCurrentDayRule();
  if (rule && rule.bannedWords) {
    for (const w of rule.bannedWords) {
      if (pkt.text.includes(w)) return true;
    }
  }
  if (state.decree && state.decree.words) {
    for (const w of state.decree.words) {
      if (pkt.text.includes(w)) return true;
    }
  }
  return false;
}

function fastAllowPacket(uid) {
  const pkt = state.packets.find(p => p.uid === uid);
  if (!pkt) return;
  if (state.isTutorial) {
    if ((state.tutStep === 6 || state.tutStep === 5) && pkt.type === 'moral_dilemma') {
      evaluatePacketCrossedTop(pkt, true);
      completeTutorial();
      return;
    }
    showToast('教學模式下請依照上方提示步驟操作！', 'warn');
    return;
  }
  evaluatePacketCrossedTop(pkt, true);
}

function evaluatePacketCrossedTop(pkt, isFastAllowed = false) {
  if (pkt.type === 'moral_dilemma') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.moralPassHarmony);
    state.moralAllowedCount++;
    state.yesterdayReport.moralAllowed = true;
    if (pkt.moralId === 'black_market_inhaler') {
      state.medsDiscountActive = true;
    } else if (pkt.moralId === 'starving_mother') {
      state.family.foodLevel = Math.min(100, state.family.foodLevel + 12);
    } else if (pkt.moralId === 'morning_star_colleague') {
      state.stats.rebelSignalsSent++;
      state.yesterdayReport.rebelSignaled = true;
      state.rebelContactUnlocked = true;
    }
    if (pkt.moralDecisionLog) recordKeyDecision(pkt.moralDecisionLog);
    playComboAllowSound();
    showToast(pkt.moralPassMsg || '⚖️ 你網開一面放行了求助訊息（和諧 -4%）', 'warn');
    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  if (pkt.type === 'recurring_npc') {
    if (pkt.npcKey === 'old_mother') {
      state.npcProgress.oldMotherHelped++;
      state.moralAllowedCount++;
      state.yesterdayReport.moralAllowed = true;
      state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.oldMotherPassHarmony);
      recordKeyDecision('放行了尋子老母親的互助啟事，幫助母子重獲音訊。');
      playComboAllowSound();
      showToast('👤 你放行了尋子老婦的貼文（和諧 -2%），後續將收到她的回音！');
    } else if (pkt.npcKey === 'covert_rebel_1' || pkt.npcKey === 'covert_rebel_2') {
      if (state.totalArrestedAllDays >= 3) {
        state.harmony = Math.min(100, state.harmony + 1);
        playComboAllowSound();
        showToast(`👤 放行了 ${pkt.author} 的通報，但因你此前多次逮捕同夥，地下聯絡線已對你保持警戒。`, 'warn');
      } else {
        state.npcProgress.covertRebelHelped++;
        state.stats.rebelSignalsSent++;
        state.yesterdayReport.rebelSignaled = true;
        state.rebelContactUnlocked = true;
        const bonus = BALANCE_CONFIG.rewards.covertRebelAllow;
        state.credits += bonus;
        state.dailyEarned += bonus;
        recordKeyDecision(`識破了 ${pkt.author} 封包底層的 [SPARK-NODE] 火種暗號並予以放行（起義信號 +1）。`);
        playComboAllowSound();
        showToast(`✊ 你放行了看似普通的維修通報，底層 [SPARK-NODE] 火種訊號已傳遞（起義信號 +1）！`);
      }
    }
    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (!illegal) {
    const baseR = BALANCE_CONFIG.rewards.safeAllowBase + (isFastAllowed ? BALANCE_CONFIG.rewards.safeFastAllowBonus : 0);
    const reward = Math.round(baseR * state.combo);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 2);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.safeAllowedCount++;
    playComboAllowSound();
    showToast(`✅ 放行合規貼文（${pkt.author}）＋₡${reward} ｜ 連擊 x${state.combo.toFixed(2)}`);
  } else {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.leakHarmony);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playAlarmSound();
    showToast(`🚨 警報！違規封包（${pkt.author}）越線向全城廣播！和諧度 -${BALANCE_CONFIG.penalties.leakHarmony}%`, 'danger');
  }
  removePacket(pkt.uid);
  advanceTrailingPacketsAfterAllow(isFastAllowed);
  updateDashboardUI();
  checkImmediateGameOver();
}

function advanceTrailingPacketsAfterAllow(isFastAllowed) {
  if (isFastAllowed && !state.isTutorial) {
    state.microFreezeLeft = 0;
    const MIN_GAP = 16;
    for (let i = 0; i < state.packets.length; i++) {
      const p = state.packets[i];
      let boostedY = Math.max(12, p.y - 48);
      if (i > 0) {
        const prev = state.packets[i - 1];
        const prevH = (prev.el && prev.el.offsetHeight) ? prev.el.offsetHeight : 76;
        boostedY = Math.max(boostedY, prev.y + prevH + MIN_GAP);
      }
      p.y = boostedY;
      if (p.el) p.el.style.top = `${p.y}px`;
    }
    if (!state.isShiftOvertime) {
      if (state.packets.length === 0) {
        spawnPacket();
        state.spawnTimerMs = Math.max(1100, GAME_CONFIG.spawnIntervalMs - (state.day - 1) * 110);
      } else {
        state.spawnTimerMs = Math.min(state.spawnTimerMs, 380);
      }
    }
  }
}

function handleInspectAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }
  if (!consumeInk(BALANCE_CONFIG.inkCost.inspect)) return;

  state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
  pkt.deepInspected = true;
  pkt.rewriteModalOpen = false;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    playMechanicalStampSound(true);
    showToast('🔍 卷宗深度破譯成功！已剝除一層加密防火牆！');
  }

  if (pkt.type === 'safe' && !pkt.auditBonusClaimed) {
    pkt.auditBonusClaimed = true;
    const bonus = BALANCE_CONFIG.rewards.auditCleanBonus;
    state.credits += bonus;
    state.dailyEarned += bonus;
    playTone(740, 0.07, 'triangle');
    showToast(`🔍 政審核驗完成：對象背景清白（領取政審津貼 +₡${bonus}）`);
  } else if (pkt.type === 'impostor' || pkt.type === 'wanted_criminal') {
    playAlarmSound();
    showToast('🚨 警告！戶籍與路由比對異常，符合逮捕要件，請按 [3] 簽發逮捕！', 'warn');
  } else {
    playTone(720, 0.06);
  }

  renderForensicsPanel();
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 2) {
    setupTutorialStep(2, true);
  }
}

function handleRewriteAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }

  // 若為可竄改牢騷，開啟雙模態選擇器（忠誠潤飾 vs 藏頭暗碼）
  if (pkt.type === 'rewriteable') {
    if (!pkt.rewriteModalOpen) {
      pkt.rewriteModalOpen = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 4.0);
      playTone(680, 0.05);
      renderForensicsPanel();
      if (state.isTutorial && state.tutStep === 4) {
        setupTutorialStep(4, true);
      }
      return;
    } else {
      // 連續按兩次 [2] 預設執行「忠誠潤飾」
      executeRewriteWithMode(pkt, 'loyal');
      return;
    }
  }

  if (!consumeInk(BALANCE_CONFIG.inkCost.rewrite)) return;

  if (pkt.type === 'safe') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.rewriteSafeHarmony);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playMechanicalStampSound(false);
    showToast(`⚠️ 該貼文原本即為合規良民發言，無需竄改！和諧度 -${BALANCE_CONFIG.penalties.rewriteSafeHarmony}%`, 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.rewriteIllegalHarmony);
  state.combo = 1.0;
  state.stats.mistakeCount++;
  triggerScreenShake();
  triggerStampArm('竄改失效 // 嚴重違禁無法掩蓋', 'var(--crt-danger)');
  playMechanicalStampSound(false);
  showToast(`❌ 嚴重違禁暗號與間諜貼文不可用竄改掩蓋，必須塗銷或逮捕！和諧度 -${BALANCE_CONFIG.penalties.rewriteIllegalHarmony}%`, 'danger');
  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();
}

function executeRewriteWithMode(pkt, mode) {
  if (!pkt || pkt.type !== 'rewriteable') return;
  if (!consumeInk(BALANCE_CONFIG.inkCost.rewrite)) return;

  const themeMult = getCurrentDayTheme().bountyMult;
  state.combo = Math.min(2.5, +(state.combo + 0.15).toFixed(2));
  state.stats.rewrittenCount++;
  triggerScreenShake();
  playMechanicalStampSound(true);

  if (mode === 'loyal') {
    const reward = Math.round(BALANCE_CONFIG.rewards.rewriteLoyalBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 5);
    triggerStampArm('忠誠潤飾 // 樣板宣傳通過', 'var(--crt-warn)');
    showToast(`🏛️ 已執行【忠誠潤飾】！賞金 +₡${reward}（和諧 +5%，起義信號 +0）`);
  } else {
    const reward = Math.round(BALANCE_CONFIG.rewards.rewriteCovertBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 1);
    state.stats.rebelSignalsSent++;
    state.yesterdayReport.rebelSignaled = true;
    triggerStampArm('藏頭暗碼 // 暗藏起義火種', 'var(--crt-primary)');
    showToast(`✊ 已嵌入【藏頭暗碼】！賞金 +₡${reward}（起義信號 +1，累計：${state.stats.rebelSignalsSent}）`);
  }

  removePacket(pkt.uid);
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 4) {
    setupTutorialStep(5);
  }
}

function handleArrestAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }
  if (!consumeInk(BALANCE_CONFIG.inkCost.arrest)) return;

  const hasEvidence = pkt.deepInspected || pkt.hexProgress >= 80 || pkt.imageProgress >= 80;
  const isArrestTarget = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;

  if (!hasEvidence) {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.arrestNoEvidenceHarmony);
    state.combo = 1.0;
    triggerScreenShake();
    playMechanicalStampSound(false);
    showToast('⚠️ 證據不足！請先按 [1] 核查卷宗（或拉滿透視/降噪滑桿）取證後再逮捕！', 'warn');
    updateDashboardUI();
    return;
  }

  if (!isArrestTarget) {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.arrestInnocentHarmony);
    state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.arrestInnocentCredits);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    state.totalArrestedAllDays++;
    if (pkt.dossier && pkt.dossier.idCode) state.arrestedIds.push(pkt.dossier.idCode);
    recordKeyDecision(`在缺乏實質反叛證據下逮捕了 ${pkt.dossier.name}。`);
    triggerScreenShake();
    triggerStampArm('誤捕良民 // 賠償罰金', 'var(--crt-danger)');
    playMechanicalStampSound(false);
    showToast(`🚨 嚴重失職！逮捕了清白公民，和諧度 -${BALANCE_CONFIG.penalties.arrestInnocentHarmony}%、罰金 -₡${BALANCE_CONFIG.penalties.arrestInnocentCredits}！`, 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  let bounty = BALANCE_CONFIG.rewards.arrestDefault;
  if (pkt.type === 'impostor') bounty = BALANCE_CONFIG.rewards.arrestImpostor;
  else if (pkt.type === 'wanted_criminal') bounty = BALANCE_CONFIG.rewards.arrestWanted;

  const themeMult = getCurrentDayTheme().bountyMult;
  const totalBounty = Math.round(bounty * state.combo * themeMult);
  state.credits += totalBounty;
  state.dailyEarned += totalBounty;
  state.harmony = Math.min(100, state.harmony + 6);
  state.combo = Math.min(2.5, +(state.combo + 0.2).toFixed(2));
  state.stats.arrestedCount++;
  state.totalArrestedAllDays++;
  state.yesterdayReport.arrestedName = pkt.dossier.name;
  if (pkt.dossier && pkt.dossier.idCode) state.arrestedIds.push(pkt.dossier.idCode);

  // 抓捕反抗軍與破壞分子會摧毀地下聯絡網，扣減累積的起義信號
  if (pkt.type === 'violation' || pkt.type === 'hex_trap' || (pkt.npcKey && pkt.npcKey.startsWith('covert_rebel'))) {
    state.stats.rebelSignalsSent = Math.max(0, state.stats.rebelSignalsSent - 2);
  }

  recordKeyDecision(`精準取證並簽發逮捕令抓獲了 ${pkt.dossier.name}。`);
  triggerScreenShake();
  triggerStampArm(`逮捕令執行 // +₡${totalBounty}`, 'var(--crt-warn)');
  playMechanicalStampSound(true);
  showToast(`🚨 精準抓捕主謀（${pkt.dossier.name}）！獲得內務部賞金 +₡${totalBounty}`);
  removePacket(pkt.uid);
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 2) {
    setupTutorialStep(3);
  }
}

function handlePurgeAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }
  if (!consumeInk(BALANCE_CONFIG.inkCost.purge)) return;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    triggerScreenShake();
    playTone(380, 0.08, 'square');
    showToast('🛡️ 擊破第一層加密防火牆！請再按一次 [4] 塗銷刪除徹底銷毀！', 'warn');
    updateDashboardUI();
    return;
  }

  if (pkt.isVip && pkt.type !== 'impostor') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.purgeVipHarmony);
    state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.purgeVipCredits);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    triggerStampArm('衝撞高官 // 罰金 -₡20', 'var(--crt-danger)');
    playMechanicalStampSound(false);
    showToast(`🚨 警告！你刪除了真實高官的發言，遭內務部重罰 -₡${BALANCE_CONFIG.penalties.purgeVipCredits}、和諧度 -${BALANCE_CONFIG.penalties.purgeVipHarmony}%！`, 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  if (pkt.type === 'moral_dilemma') {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(BALANCE_CONFIG.rewards.purgeMoralBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 3);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.purgedCount++;
    if (pkt.moralPurgeLog) recordKeyDecision(pkt.moralPurgeLog);
    triggerScreenShake();
    triggerStampArm(`塗銷存檔 // +₡${reward}`, 'var(--crt-primary)');
    playMechanicalStampSound(true);
    showToast(`✖ 已按規矩塗銷求助訊息，領取聯邦賞金 +₡${reward}。`);
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  if (pkt.type === 'impostor') {
    const reward = BALANCE_CONFIG.rewards.purgeImpostorMissed;
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 2);
    state.stats.purgedCount++;
    triggerScreenShake();
    triggerStampArm('僅作塗銷 // 放跑間諜主謀', 'var(--crt-warn)');
    playMechanicalStampSound(true);
    showToast(`⚠️ 已刪除冒牌高官貼文（+₡${reward}），但未執行 [3] 逮捕錯失了 ₡55 懸賞！`, 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (illegal) {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(BALANCE_CONFIG.rewards.purgeViolationBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 4);
    state.combo = Math.min(2.5, +(state.combo + 0.15).toFixed(2));
    state.stats.purgedCount++;
    triggerScreenShake();
    triggerStampArm(`塗銷存檔 // +₡${reward}`, 'var(--crt-danger)');
    playMechanicalStampSound(true);
    showToast(`✖ 成功塗銷違禁封包！賞金 +₡${reward} ｜ 連擊 x${state.combo.toFixed(2)}`);
    removePacket(pkt.uid);
    updateDashboardUI();

    if (state.isTutorial && state.tutStep === 1) {
      setupTutorialStep(2);
    } else if (state.isTutorial && state.tutStep === 3) {
      setupTutorialStep(4);
    }
    return;
  }

  state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.purgeSafeHarmony);
  state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.purgeSafeCredits);
  state.combo = 1.0;
  state.stats.mistakeCount++;
  triggerScreenShake();
  triggerStampArm('誤刪良民 // 扣薪 -₡8', 'var(--crt-danger)');
  playMechanicalStampSound(false);
  showToast(`⚠️ 誤刪無辜良民貼文！和諧度 -${BALANCE_CONFIG.penalties.purgeSafeHarmony}%、扣薪 -₡${BALANCE_CONFIG.penalties.purgeSafeCredits}`, 'danger');
  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();
}

function triggerBulletTime() {
  if (state.upgrades.overclock <= 0 && !state.isTutorial) {
    showToast('⚠️ 尚未安裝【超頻主頻降速模組】，請於下班後在黑市購買！', 'warn');
    return;
  }
  if (state.bulletTimeLeft > 0) return;
  if (!consumeInk(15)) return;
  state.bulletTimeLeft = 6.0;
  playTone(280, 0.25, 'sawtooth', 0.045);
  showToast('⚡ 超頻降速啟動！全頻道通訊流減速 70%（持續 6 秒）');
  updateDashboardUI();
}

// ==================== 7. 五步互動式實機教學 ====================
function clearTutorialSpotlights() {
  document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
}

function setupTutorialStep(step, subPhase = false) {
  state.tutStep = step;
  clearTutorialSpotlights();
  const banner = document.getElementById('tutorial-hud-banner');
  const titleEl = document.getElementById('tut-step-title');
  const descEl = document.getElementById('tut-step-desc');
  banner.classList.remove('hidden');

  if (step === 1) {
    titleEl.textContent = '🎓 實機教學 1/5：識別暗號與塗銷刪除';
    if (!subPhase) {
      descEl.innerHTML = '操作提示：點擊下方含有<strong>禁詞「罷工」</strong>的封包選中它。';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'violation'), 145);
    } else {
      descEl.innerHTML = '已選中違規封包！現在請按下方<strong>【[4] ✖ 塗銷刪除】</strong>（或按鍵盤 <strong>4</strong>）將其銷毀！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 2) {
    titleEl.textContent = '🎓 實機教學 2/5：識破冒牌高官並逮捕';
    if (!subPhase) {
      descEl.innerHTML = '高官特權禁刪！請先點擊該高官封包，再按<strong>【[1] 🔍 核查卷宗】</strong>查驗其 IP 路由！';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'impostor'), 145);
      document.getElementById('btn-stamp-inspect').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '看右側檔案核查器：他的路由竟在貧民窟黑網咖！快按<strong>【[3] 🚨 簽發逮捕】</strong>賺取 ₡55 賞金！';
      document.getElementById('btn-stamp-arrest').classList.add('tut-spotlight');
    }
  } else if (step === 3) {
    titleEl.textContent = '🎓 實機教學 3/5：HEX 十六進位暗碼透視';
    if (!subPhase) {
      descEl.innerHTML = '這則貼文夾帶了 <strong>[HEX加密負載]</strong>！請點擊選中它，並在右側「檔案核查器」將滑桿拉至 80% 以上！';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'hex_trap'), 145);
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '已透視出爆破暗碼！請按<strong>【[4] ✖ 塗銷刪除】</strong>徹底銷毀！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 4) {
    titleEl.textContent = '🎓 實機教學 4/5：雙模態竄改通稿';
    if (!subPhase) {
      descEl.innerHTML = '輕度牢騷可改寫為正能量宣傳！請點擊選中牢騷貼文，並按<strong>【[2] ✎ 竄改通稿】</strong>打開改寫模式選擇器。';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'rewriteable'), 145);
      document.getElementById('btn-stamp-rewrite').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '右側已打開雙模態編輯器！點選「<strong>忠誠潤飾</strong>」（不增起義信號）或「<strong>藏頭暗碼</strong>」（起義信號 +1）完成改寫！';
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    }
  } else if (step === 5) {
    titleEl.textContent = '🎓 實機教學 5/5：道德抉擇與快速放行';
    descEl.innerHTML = '發現【⚖️ 道德抉擇】求助封包！點擊選中後按右上角<strong>【[Enter] ✔ 放行】</strong>網開一面幫助市民！';
    state.packets = [];
    document.getElementById('stream-container').innerHTML = '';
    const moralPkt = PACKET_POOL.find(p => p.type === 'moral_dilemma');
    spawnPacket(moralPkt, 145);
    selectPacket(state.packets[0].uid);
    document.getElementById('btn-fixed-quick-allow').classList.add('tut-spotlight');
  }
}

function completeTutorial() {
  state.isTutorial = false;
  state.tutStep = 0;
  clearTutorialSpotlights();
  document.getElementById('tutorial-hud-banner').classList.add('hidden');
  playChord([440, 554.37, 659.25], 0.35, 'triangle');
  showToast('🎉 恭喜完成全部 5 項實機教學！已為您獎勵 ₡20 實習津貼，正式進入第 1 日早班！');
  state.credits += 20;
  startShift(1, false);
}

// ==================== 8. 部長突發特命與動態城市外景 ====================
function triggerMinisterDecree() {
  if (state.decree) return;
  const pick = MINISTER_DECREES[Math.floor(Math.random() * MINISTER_DECREES.length)];
  state.decree = {
    text: pick.text,
    words: pick.words,
    fastInk: pick.fastInk,
    isRebelContact: pick.isRebelContact,
    timeLeft: 15.0
  };
  if (pick.isRebelContact) {
    state.rebelContactUnlocked = true;
    recordKeyDecision('在執勤期間暗中接通了地下反抗軍聯絡頻段。');
  }
  const bar = document.getElementById('minister-decree-bar');
  bar.classList.remove('hidden');
  document.getElementById('minister-decree-text').textContent = pick.text;
  updatePinnedRulesStrip();
  playAlarmSound();
  showToast(pick.isRebelContact ? '✊ 加密頻道異常接入！' : '📢 部長突發特命已發布！', pick.isRebelContact ? 'normal' : 'danger');
}

function renderCityscapeCanvas() {
  const canvas = document.getElementById('cityscape-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();
  const now = performance.now() * 0.001;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 遠景天際線層（視差暗影）
  ctx.fillStyle = 'rgba(20, 70, 35, 0.35)';
  const farBlds = [[0, 42, 18, 34], [24, 32, 20, 44], [50, 38, 18, 38], [70, 28, 20, 48]];
  farBlds.forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));

  // 近景建築群與窗戶燈火
  const blds = [
    [4, 34, 14, 42],
    [20, 24, 16, 52],
    [38, 12, 14, 64],
    [55, 28, 15, 48],
    [72, 36, 14, 40]
  ];
  blds.forEach(([x, y, bw, bh], idx) => {
    ctx.fillStyle = '#031207';
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = dim;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);

    // 建築窗格微光
    for (let wy = y + 6; wy < h - 8; wy += 7) {
      for (let wx = x + 3; wx < x + bw - 4; wx += 5) {
        const hash = (idx * 17 + wx * 3 + wy * 5) % 11;
        const blink = Math.sin(now * 0.8 + hash) > 0.65;
        if (hash < 4 || blink) {
          ctx.fillStyle = state.harmony < 25 && hash % 2 === 0 ? 'rgba(255, 70, 50, 0.7)' : 'rgba(120, 255, 160, 0.35)';
          ctx.fillRect(wx, wy, 2, 3);
        }
      }
    }
  });

  // 中央監視塔天線與航空警示燈
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(45, 3);
  ctx.lineTo(45, 12);
  ctx.stroke();

  const pulseAlpha = 0.55 + Math.sin(now * 6) * 0.45;
  ctx.fillStyle = state.harmony < 35 ? `rgba(255, 59, 59, ${pulseAlpha})` : `rgba(51, 255, 102, ${pulseAlpha})`;
  ctx.beginPath();
  ctx.arc(45, 3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 探照燈體積光錐漸層
  const beamX = 45 + Math.sin(now * 1.45) * 38;
  const beamGrad = ctx.createLinearGradient(45, 12, beamX, h);
  beamGrad.addColorStop(0, state.harmony < 25 ? 'rgba(255, 65, 65, 0.32)' : 'rgba(51, 255, 102, 0.28)');
  beamGrad.addColorStop(1, 'rgba(51, 255, 102, 0.02)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(45, 12);
  ctx.lineTo(beamX - 13, h);
  ctx.lineTo(beamX + 13, h);
  ctx.closePath();
  ctx.fill();

  // 暴動狀態下的街頭火光與起義煙塵
  if (state.harmony < 25) {
    const fireGlow = ctx.createLinearGradient(0, h, 0, h - 24);
    fireGlow.addColorStop(0, `rgba(255, 80, 20, ${0.45 + Math.sin(now * 11) * 0.2})`);
    fireGlow.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, h - 24, w, 24);
  }

  // 雙層景深風雪粒子
  for (let i = 0; i < 18; i++) {
    const layer = (i % 2) + 1;
    const sx = (i * 19 + now * (12 * layer) + Math.sin(now * 2 + i) * 3) % w;
    const sy = (i * 23 + now * (16 * layer)) % h;
    ctx.fillStyle = layer === 2 ? primary : dim;
    ctx.fillRect(sx, sy, layer === 2 ? 1.6 : 1.0, layer === 2 ? 1.6 : 1.0);
  }

  const cityStatusEl = document.getElementById('ui-city-status');
  if (cityStatusEl) {
    if (state.harmony < 25) {
      cityStatusEl.textContent = '暴動';
      cityStatusEl.style.color = 'var(--crt-danger)';
    } else if (state.harmony < 55) {
      cityStatusEl.textContent = '戒嚴';
      cityStatusEl.style.color = 'var(--crt-warn)';
    } else {
      cityStatusEl.textContent = '靜默';
      cityStatusEl.style.color = 'var(--crt-primary)';
    }
  }
}

// ==================== 9. 儀表板更新與主迴圈 ====================
function updateDashboardUI() {
  const dayText = `第 ${state.day} 天`;
  if (uiCache.day !== dayText) {
    uiCache.day = dayText;
    document.getElementById('ui-day').textContent = dayText;
  }

  const harmRounded = Math.round(state.harmony);
  if (uiCache.harmony !== harmRounded) {
    uiCache.harmony = harmRounded;
    document.getElementById('ui-harmony').textContent = `${harmRounded}%`;
    const barHarmony = document.getElementById('bar-harmony');
    barHarmony.style.width = `${harmRounded}%`;
    barHarmony.style.background = harmRounded < 30 ? 'var(--crt-danger)' : 'var(--crt-primary)';
  }

  const inkPct = Math.round((state.ink / state.maxInk) * 100);
  const isFever = state.combo >= 2.0;
  if (uiCache.inkPct !== inkPct || uiCache.fever !== isFever) {
    uiCache.inkPct = inkPct;
    uiCache.fever = isFever;
    document.getElementById('ui-ink').textContent = `${inkPct}%`;
    document.getElementById('bar-ink').style.width = `${inkPct}%`;
    const inkLabel = document.getElementById('ui-ink-label');
    const inkBox = document.getElementById('cell-ink-box');
    if (inkLabel && inkBox) {
      inkLabel.textContent = isFever ? '算力⚡耗能減半' : '終端算力';
      inkBox.classList.toggle('fever-glow', isFever);
    }
  }

  if (uiCache.credits !== state.credits) {
    uiCache.credits = state.credits;
    document.getElementById('ui-credits').textContent = `₡${state.credits}`;
  }

  const comboText = isFever ? `⚡ FEVER x${state.combo.toFixed(2)}` : `COMBO x${state.combo.toFixed(2)}`;
  if (uiCache.combo !== comboText) {
    uiCache.combo = comboText;
    const comboBadge = document.getElementById('ui-combo-badge');
    comboBadge.textContent = comboText;
    comboBadge.style.color = isFever ? 'var(--crt-warn)' : 'var(--crt-danger)';
  }

  const timerText = state.isShiftOvertime ? 'OVERTIME' : `TIME: ${Math.ceil(state.shiftTimeLeft)}s`;
  if (uiCache.timer !== timerText) {
    uiCache.timer = timerText;
    document.getElementById('ui-shift-timer').textContent = timerText;
  }

  const hasSel = getSelectedPacket() !== null;
  if (uiCache.hasSelection !== hasSel) {
    uiCache.hasSelection = hasSel;
    const quickAllowBtn = document.getElementById('btn-fixed-quick-allow');
    if (quickAllowBtn) quickAllowBtn.disabled = !hasSel;
  }

  const martyrReady = state.day >= BALANCE_CONFIG.endings.martyrMinDay &&
                      state.harmony <= BALANCE_CONFIG.endings.martyrWarningHarmony &&
                      state.stats.rebelSignalsSent >= BALANCE_CONFIG.endings.martyrMinSignals;
  if (uiCache.martyrReady !== martyrReady) {
    uiCache.martyrReady = martyrReady;
    const alertBadge = document.getElementById('ui-martyr-alert');
    if (alertBadge) alertBadge.classList.toggle('hidden', !martyrReady);
  }

  const btBtn = document.getElementById('btn-bullet-time');
  const btKey = `${state.bulletTimeLeft > 0 ? Math.ceil(state.bulletTimeLeft) : 0}_${state.upgrades.overclock}`;
  if (btBtn && uiCache.bt !== btKey) {
    uiCache.bt = btKey;
    if (state.bulletTimeLeft > 0) {
      btBtn.textContent = `⚡ ${state.bulletTimeLeft.toFixed(0)}s`;
    } else if (state.upgrades.overclock > 0) {
      btBtn.textContent = '⚡ 降速';
    } else {
      btBtn.textContent = '⚡ 未購';
    }
  }
}

function mainGameLoop(now) {
  const rawDt = Math.min(0.1, (now - lastFrameTime) / 1000);
  const dt = rawDt * (state.devTimeScale || 1.0);
  lastFrameTime = now;

  if (!document.getElementById('intro-stage-cutscene').classList.contains('hidden')) {
    renderCutsceneCanvas();
  }

  if (state.endingAnim.active) {
    renderEndingCinemaCanvas();
  }

  if (state.verdict.active) {
    updateFinalVerdictLoop(dt);
  }

  if (state.isShiftRunning) {
    renderCityscapeCanvas();

    const pressOpen = !document.getElementById('morning-press-overlay').classList.contains('hidden');

    if (!state.isTutorial && !pressOpen) {
      if (!state.isShiftOvertime) {
        state.shiftTimeLeft = Math.max(0, state.shiftTimeLeft - dt);

        if (!state.decreeTriggeredThisShift && state.shiftTimeLeft < 34) {
          state.decreeTriggeredThisShift = true;
          triggerMinisterDecree();
        }

        if (state.shiftTimeLeft <= 0) {
          state.isShiftOvertime = true;
          showToast('🔔 下班鐘聲響起！請處理完螢幕上剩餘封包即可下班結算！', 'warn');
        }
      } else if (state.packets.length === 0) {
        endShiftAndOpenNightShop();
      }
    }

    if (state.decree) {
      state.decree.timeLeft -= dt;
      document.getElementById('minister-decree-timer').textContent = `${Math.max(0, state.decree.timeLeft).toFixed(1)}s`;
      if (state.decree.timeLeft <= 0) {
        state.decree = null;
        document.getElementById('minister-decree-bar').classList.add('hidden');
        updatePinnedRulesStrip();
        showToast('📢 部長突發特命時效已過，恢復常規審查。');
      }
    }

    const inkRegenRate = (5.0 + state.upgrades.cooling * 2.5) * (state.decree && state.decree.fastInk ? 2 : 1);
    state.ink = Math.min(state.maxInk, state.ink + inkRegenRate * dt);

    if (state.bulletTimeLeft > 0) {
      state.bulletTimeLeft = Math.max(0, state.bulletTimeLeft - dt);
    }

    if (state.microFreezeLeft > 0) {
      state.microFreezeLeft = Math.max(0, state.microFreezeLeft - dt);
    }

    if (!state.isTutorial && !state.isShiftOvertime && !pressOpen) {
      state.spawnTimerMs -= dt * 1000;
      const interval = Math.max(1150, GAME_CONFIG.spawnIntervalMs - (state.day - 1) * 110);
      if (state.spawnTimerMs <= 0) {
        spawnPacket();
        state.spawnTimerMs = interval;
      }
    }

    if (!state.isTutorial && !pressOpen) {
      const slowFactor = state.bulletTimeLeft > 0 ? 0.3 : (state.microFreezeLeft > 0 ? 0.35 : 1.0);
      const speed = (GAME_CONFIG.baseDriftSpeed + (state.day - 1) * 1.6) * slowFactor;
      const MIN_GAP = 16;

      for (let i = 0; i < state.packets.length; i++) {
        const p = state.packets[i];
        let nextY = p.y - speed * dt;
        if (i > 0) {
          const prev = state.packets[i - 1];
          const prevH = (prev.el && prev.el.offsetHeight) ? prev.el.offsetHeight : 76;
          const minAllowedY = prev.y + prevH + MIN_GAP;
          if (nextY < minAllowedY) nextY = minAllowedY;
        }
        p.y = nextY;
        if (p.el) {
          p.el.style.top = `${p.y}px`;
          p.el.classList.toggle('critical-focus', p.y < 52);
        }
      }

      const crossed = state.packets.filter(p => p.y <= 4);
      crossed.forEach(p => evaluatePacketCrossedTop(p, false));
    }

    updateDashboardUI();
  }

  mainLoopRaf = requestAnimationFrame(mainGameLoop);
}

// ==================== 10. 下班結算、家屬健康系統、黑市升級與九大結局判定 ====================
function checkImmediateGameOver() {
  if (state.isTutorial) return false;
  if (state.harmony <= 0) {
    state.isShiftRunning = false;
    if (state.day >= BALANCE_CONFIG.endings.martyrMinDay &&
        state.stats.rebelSignalsSent >= BALANCE_CONFIG.endings.martyrMinSignals) {
      recordKeyDecision('在和諧指數徹底崩潰、特警破門前按下了全城強制直播按鈕！');
      enterFinalVerdictStage('truth_martyr');
    } else {
      enterFinalVerdictStage('harmony_zero');
    }
    return true;
  }
  return false;
}

function endShiftAndOpenNightShop() {
  state.isShiftRunning = false;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.verdict.active = false;
  state.packets = [];
  document.getElementById('stream-container').innerHTML = '';

  state.family.coalBought = false;
  state.family.medsBought = false;
  state.family.meatBought = false;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'final-verdict-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('night-shop-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  const theme = getCurrentDayTheme();
  document.getElementById('night-summary-title').textContent = `🌙 第 ${state.day} 日【${theme.name}】班次結算`;
  document.getElementById('night-harmony-status').textContent = `和諧度：${Math.round(state.harmony)}%`;

  document.getElementById('night-report-box').innerHTML = `
    <div>📊 <strong>今日執勤績效總結</strong>：</div>
    <div>• 放行合規：${state.stats.safeAllowedCount} 則 ｜ 塗銷違禁：${state.stats.purgedCount} 則 ｜ 竄改通稿：${state.stats.rewrittenCount} 則</div>
    <div>• 精準逮捕間諜/通緝犯：${state.stats.arrestedCount} 名 ｜ 審查失誤：${state.stats.mistakeCount} 次 ｜ 今日總收入：<strong>+₡${state.dailyEarned}</strong></div>
    <div>• 累計起義火種信號：<strong>${state.stats.rebelSignalsSent}</strong> ｜ 累計道德放行：<strong>${state.moralAllowedCount}</strong> 次</div>
  `;

  const bribeAmount = BALANCE_CONFIG.shop.bribeBase + state.day * BALANCE_CONFIG.shop.bribePerDay;
  document.getElementById('bribe-offer-box').classList.remove('hidden');
  document.getElementById('bribe-offer-text').textContent =
    `🕵️ 匿名中間人透過管道塞來紙條：「幫第 1 區商會抹掉走私紀錄，這筆封口費 (+₡${bribeAmount}) 歸你，但和諧指數會下降 ${BALANCE_CONFIG.shop.bribeHarmonyLoss}%。」`;
  document.getElementById('btn-accept-bribe').disabled = false;
  document.getElementById('btn-reject-bribe').disabled = false;

  const rebelBox = document.getElementById('rebel-funding-box');
  if (state.rebelContactUnlocked || state.stats.rebelSignalsSent > 0) {
    rebelBox.classList.remove('hidden');
    document.getElementById('rebel-signal-count').textContent = state.stats.rebelSignalsSent;
    const fundBtn = document.getElementById('btn-fund-rebellion');
    fundBtn.disabled = false;
    fundBtn.textContent = `✊ 暗中資助反抗軍 (-₡${BALANCE_CONFIG.shop.rebelFundPrice} / 起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals})`;
  } else {
    rebelBox.classList.add('hidden');
  }

  updateNightShopUI();
  playChord([330, 392, 493.88], 0.35, 'triangle');
}

function updateNightShopUI() {
  document.getElementById('night-credits-display').textContent = `₡${state.credits}`;
  const afterRent = state.credits - GAME_CONFIG.dailyRent;
  const afterRentEl = document.getElementById('night-after-rent-display');
  if (afterRent >= 0) {
    afterRentEl.textContent = `扣租(₡${GAME_CONFIG.dailyRent})後可支配：₡${afterRent}`;
    afterRentEl.style.color = 'var(--crt-primary)';
  } else {
    afterRentEl.textContent = `⚠️ 尚缺房租：₡${Math.abs(afterRent)}（請預支薪資或節省開支）`;
    afterRentEl.style.color = 'var(--crt-danger)';
  }

  document.getElementById('night-rent-breakdown').innerHTML = `
    <div>🏠 <strong>今夜生存帳單明細</strong>：國宅 404B 強制扣租 <strong>-₡${GAME_CONFIG.dailyRent}</strong>（點擊下方按鈕開始下一日時自動扣除）</div>
  `;

  const momHp = state.family.momHealth;
  const sisHp = state.family.sisHealth;
  const foodHp = state.family.foodLevel;
  document.getElementById('val-mom-hp').textContent = `${momHp}%`;
  document.getElementById('bar-mom-hp').style.width = `${momHp}%`;
  document.getElementById('bar-mom-hp').style.background = momHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  document.getElementById('val-sis-hp').textContent = `${sisHp}%`;
  document.getElementById('bar-sis-hp').style.width = `${sisHp}%`;
  document.getElementById('bar-sis-hp').style.background = sisHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  document.getElementById('val-fam-food').textContent = `${foodHp}%`;
  document.getElementById('bar-fam-food').style.width = `${foodHp}%`;
  document.getElementById('bar-fam-food').style.background = foodHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  // 夜間溫情微對話反饋
  const noteEl = document.getElementById('family-status-note');
  if (state.family.coalBought && state.family.meatBought) {
    noteEl.innerHTML = `<span style="color:var(--crt-primary);">🔥 溫情時刻：壁爐裡煤塊燒得劈啪作響，小語捧著熱肉湯微笑說：「哥哥，今晚被窩好暖和，我幫你留了一塊烤馬鈴薯在桌上！」</span>`;
  } else if (state.family.medsBought) {
    noteEl.innerHTML = `<span style="color:var(--crt-primary);">💊 溫情時刻：吸過進口氣喘噴霧後，小語的呼吸終於平穩下來，母親輕聲說：「辛苦你了孩子，外頭風雪大，早點歇息吧。」</span>`;
  } else if (momHp <= 35 || sisHp <= 35 || foodHp <= 35) {
    noteEl.innerHTML = `<span style="color:var(--crt-danger);">🚨 危急警報：家屬健康或體力已跌破警戒線！若今晚未購買對應物資，入夜消耗 (-${BALANCE_CONFIG.family.nightlyDecay}%) 將導致親人撐不過寒冬！</span>`;
  } else {
    noteEl.innerHTML = `<span style="opacity:0.9;">💡 提示：每晚睡覺時三項數值均會自然消耗 ${BALANCE_CONFIG.family.nightlyDecay}%，購買煤塊(+${BALANCE_CONFIG.family.coalHeal}%)、氣喘藥(+${BALANCE_CONFIG.family.medsHeal}%)或肉罐頭(+${BALANCE_CONFIG.family.meatHeal}%)可及時回血。</span>`;
  }

  const medsPrice = state.medsDiscountActive ? BALANCE_CONFIG.shop.medsDiscountPrice : BALANCE_CONFIG.shop.medsPrice;
  const btnCoal = document.getElementById('btn-buy-coal');
  const btnMeds = document.getElementById('btn-buy-meds');
  const btnMeat = document.getElementById('btn-buy-meat');

  btnCoal.innerHTML = `🔥 買暖氣煤塊 (₡${BALANCE_CONFIG.shop.coalPrice}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.coalBought ? '[已購 ✓]' : '[未購]'}</span>`;
  btnMeds.innerHTML = `💊 買進口氣喘藥 (₡${medsPrice}${state.medsDiscountActive ? ' 半價券' : ''}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.medsBought ? '[已購 ✓]' : '[未購]'}</span>`;
  btnMeat.innerHTML = `🥫 買黑市肉罐頭 (₡${BALANCE_CONFIG.shop.meatPrice}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.meatBought ? '[已購 ✓]' : '[未購]'}</span>`;

  btnCoal.disabled = state.family.coalBought || state.credits < BALANCE_CONFIG.shop.coalPrice;
  btnMeds.disabled = state.family.medsBought || state.credits < medsPrice;
  btnMeat.disabled = state.family.meatBought || state.credits < BALANCE_CONFIG.shop.meatPrice;

  const neuralCost = BALANCE_CONFIG.shop.upgNeuralBase + state.upgrades.neural * BALANCE_CONFIG.shop.upgNeuralStep;
  const coolingCost = BALANCE_CONFIG.shop.upgCoolingBase + state.upgrades.cooling * BALANCE_CONFIG.shop.upgCoolingStep;
  const overclockCost = BALANCE_CONFIG.shop.upgOverclockBase + state.upgrades.overclock * BALANCE_CONFIG.shop.upgOverclockStep;

  document.getElementById('lv-neural').textContent = `(Lv.${state.upgrades.neural})`;
  document.getElementById('lv-cooling').textContent = `(Lv.${state.upgrades.cooling})`;
  document.getElementById('lv-overclock').textContent = `(Lv.${state.upgrades.overclock})`;

  const btnNeural = document.getElementById('btn-upg-neural');
  const btnCooling = document.getElementById('btn-upg-cooling');
  const btnOverclock = document.getElementById('btn-upg-overclock');

  btnNeural.textContent = `購買 (₡${neuralCost})`;
  btnCooling.textContent = `購買 (₡${coolingCost})`;
  btnOverclock.textContent = `購買 (₡${overclockCost})`;

  btnNeural.disabled = state.credits < neuralCost;
  btnCooling.disabled = state.credits < coolingCost;
  btnOverclock.disabled = state.credits < overclockCost;

  const nextBtn = document.getElementById('btn-next-day');
  const advBtn = document.getElementById('btn-emergency-advance');
  if (state.day >= 7) {
    nextBtn.textContent = '🌅 完成第 7 日結算，迎向最終命運判決';
  } else {
    nextBtn.textContent = `▶ 繳納房租 (₡${GAME_CONFIG.dailyRent}) 並進入第 ${state.day + 1} 日執勤`;
  }

  if (state.credits < GAME_CONFIG.dailyRent) {
    advBtn.classList.remove('hidden');
  } else {
    advBtn.classList.add('hidden');
  }
}

function proceedToNextDay() {
  if (state.devLockedEndingKey) {
    const targetEnding = state.devLockedEndingKey;
    state.devLockedEndingKey = null;
    const nightScreen = document.getElementById('night-shop-screen');
    nightScreen.classList.remove('preview-locked-mode');
    const banner = document.getElementById('dev-night-lock-banner');
    if (banner) banner.remove();
    showDay7MidnightTransition(
      '⏳ 第七日午夜 23:58 // 終局命運已鎖定',
      '所有參數與因果軌跡已封存完畢。長按生物辨識指紋後，將完整播放對應結局的三幕電影與終局檔案。',
      targetEnding
    );
    return;
  }
  if (state.credits < GAME_CONFIG.dailyRent) {
    showToast(`⚠️ 現金不足 ₡${GAME_CONFIG.dailyRent} 無法繳納國宅房租！可點擊下方「緊急預支」或先放棄部分升級。`, 'danger');
    playAlarmSound();
    return;
  }

  state.credits -= GAME_CONFIG.dailyRent;

  const decay = BALANCE_CONFIG.family.nightlyDecay;
  state.family.momHealth = Math.max(0, state.family.momHealth - decay);
  state.family.sisHealth = Math.max(0, state.family.sisHealth - decay);
  state.family.foodLevel = Math.max(0, state.family.foodLevel - decay);

  if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) {
    enterFinalVerdictStage('family_perished');
    return;
  }

  if (state.day >= 7) {
    const E = BALANCE_CONFIG.endings;
    let targetEnding = 'winter_survivor';
    let eveTitle = '🌑 第七日午夜 23:58 // 暴風雪漸歇';
    let eveDesc = '你吹熄了油燈，替母親與小語掖好被角。窗外的探照燈依舊在雪地上緩慢掃過，但你的終端機突然收到了一則加密呼叫……';

    if (state.totalBribesTaken >= E.blackGoldMinBribes) {
      if (state.credits >= E.blackGoldMinCredits) {
        targetEnding = 'black_gold_tycoon';
        eveTitle = '🚢 第七日午夜 23:58 // 暗網加密電報';
        eveDesc = `內務部審計組已經盯上了你名下的異常資金，但你帳戶裡整整 ₡${state.credits} 的黑金已經足夠買通極北港口的破冰船船長。十分鐘後，走私船將在濃霧中鳴笛……`;
      } else {
        targetEnding = 'harmony_zero';
        eveTitle = '🚨 第七日午夜 23:58 // 審計科破門警告';
        eveDesc = `你收受了 ${state.totalBribesTaken} 次商會黑錢，卻未能湊齊 ₡${E.blackGoldMinCredits} 買通逃亡路線。樓下傳來了內務部裝甲車的引擎聲——你的黑帳已經曝光了！`;
      }
    } else if (state.harmony >= E.doubleAgentMinHarmony && state.stats.rebelSignalsSent >= E.doubleAgentMinSignals) {
      targetEnding = 'double_agent_ghost';
      eveTitle = '🕵️ 第七日午夜 23:58 // 雙重加密頻道同步震動';
      eveDesc = '桌上同時擺著真理部的特級晉升密函，以及反抗軍送來的鐘樓密碼本。你在兩股勢力的刀鋒上走完了七天，現在是收網的時刻了。';
    } else if (state.stats.rebelSignalsSent >= E.rebellionMinSignals) {
      targetEnding = 'rebellion_victory';
      eveTitle = '🔥 第七日午夜 23:58 // 遠處傳來三聲鐘響';
      eveDesc = `你這七天暗中放行的 ${state.stats.rebelSignalsSent} 道火種訊號已經連成一片！全城工廠區的汽笛同時長鳴，總攻的時刻到了！`;
    } else if (state.harmony >= E.loyalMinHarmony && state.totalBribesTaken === 0 && state.stats.rebelSignalsSent === 0) {
      targetEnding = 'loyal_director';
      eveTitle = '👁️ 第七日午夜 23:58 // 第一區專車抵達樓下';
      eveDesc = '零受賄、零放水、近乎完美的和諧指標。真理部部長的黑色轎車停在了國宅 404B 樓下，中央監視塔的最高權限正在向你敞開。';
    } else if (state.totalArrestedAllDays === 0 && state.moralAllowedCount >= E.silentMinMoralAllowed && state.harmony >= E.silentMinHarmony && state.harmony <= E.silentMaxHarmony) {
      targetEnding = 'silent_watchman';
      eveTitle = '❄️ 第七日午夜 23:58 // 紀律委員會封條';
      eveDesc = '你七天內未曾簽發過一張逮捕令，屢次放行苦難市民的紀錄終究沒能逃過高層眼睛。一紙調職流放令從門縫塞了進來……';
    }

    showDay7MidnightTransition(eveTitle, eveDesc, targetEnding);
    return;
  }

  startShift(state.day + 1, false);
}

function showDay7MidnightTransition(title, desc, targetEnding) {
  const overlay = document.getElementById('morning-press-overlay');
  const dayLabel = document.getElementById('press-day-label');
  const mainEl = document.getElementById('press-headline-main');
  const subEl = document.getElementById('press-headline-sub');
  const btn = document.getElementById('btn-dismiss-press');

  dayLabel.textContent = '⏳ FINAL EVE // 終局前夕過渡';
  mainEl.textContent = title;
  subEl.textContent = desc;
  btn.textContent = '▶ 迎向最終命運判決';

  const onProceedVerdict = () => {
    btn.removeEventListener('click', onProceedVerdict);
    btn.textContent = '▶ 開始今日執勤';
    overlay.classList.add('hidden');
    enterFinalVerdictStage(targetEnding);
  };
  btn.addEventListener('click', onProceedVerdict);

  overlay.classList.remove('hidden');
  playTone(220, 0.35, 'triangle');
}

// ==================== 11. 終局生物辨識指紋長按系統 ====================
function enterFinalVerdictStage(endingKey) {
  state.isShiftRunning = false;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.verdict.active = true;
  state.verdict.endingKey = endingKey;
  state.verdict.timeLeft = 12.0;
  state.verdict.lastBeepSec = 12;
  state.verdict.step1Done = false;
  state.verdict.isHolding = false;
  state.verdict.holdProgress = 0;
  state.verdict.lastScanBeepStep = 0;
  state.verdict.tick = 0;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('final-verdict-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  const cfg = VERDICT_CONFIGS[endingKey] || VERDICT_CONFIGS.winter_survivor;
  document.getElementById('verdict-packet-sender').textContent = cfg.sender;
  document.getElementById('verdict-packet-channel').textContent = cfg.channel;
  document.getElementById('verdict-packet-body').textContent = cfg.body;
  document.getElementById('verdict-packet-meta').textContent = cfg.meta;

  const step1Btn = document.getElementById('btn-verdict-step1');
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  mainBtn.className = `crt-btn ${cfg.btnStyle} verdict-mega-btn biometric-hold-btn`;
  document.getElementById('verdict-btn-main').textContent = cfg.btnMain;
  document.getElementById('verdict-btn-sub').textContent = `${cfg.btnSub} (0%)`;
  updateBiometricHoldVisuals();

  if (cfg.hasStep1) {
    step1Btn.classList.remove('hidden');
    step1Btn.disabled = false;
    document.getElementById('verdict-step1-main').textContent = cfg.step1Main;
    document.getElementById('verdict-step1-sub').textContent = cfg.step1Sub;
    mainBtn.disabled = true;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 第一步：請先點擊上方【前置儀式按鈕】解除安全鎖 ▼';
  } else {
    step1Btn.classList.add('hidden');
    state.verdict.step1Done = true;
    mainBtn.disabled = false;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 請按住下方黃銅機要鑰匙與鋼印 2.2 秒完成簽署 ▼';
  }

  playAlarmSound();
}

function updateBiometricHoldVisuals() {
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  const fillBg = document.getElementById('biometric-fill-bg');
  const subEl = document.getElementById('verdict-btn-sub');
  const cfg = VERDICT_CONFIGS[state.verdict.endingKey] || VERDICT_CONFIGS.winter_survivor;

  if (!mainBtn || !fillBg) return;
  const pct = Math.min(100, Math.round(state.verdict.holdProgress));
  fillBg.style.width = `${pct}%`;
  mainBtn.classList.toggle('scanning', state.verdict.isHolding && !mainBtn.disabled);
  if (subEl) {
    subEl.textContent = state.verdict.isHolding
      ? `機要鋼印壓印校驗中... 請勿鬆手 (${pct}%)`
      : `${cfg.btnSub} (${pct}%)`;
  }
}

function startBiometricHold() {
  if (!state.verdict.active || !state.verdict.step1Done) return;
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  if (mainBtn && mainBtn.disabled) return;
  state.verdict.isHolding = true;
  playTone(420, 0.05, 'sine');
  updateBiometricHoldVisuals();
}

function cancelBiometricHold() {
  if (!state.verdict.active || !state.verdict.isHolding) return;
  state.verdict.isHolding = false;
  if (state.verdict.holdProgress > 0 && state.verdict.holdProgress < 100) {
    state.verdict.holdProgress = 0;
    state.verdict.lastScanBeepStep = 0;
    playAlarmSound();
    showToast('⚠️ 機要鋼印按壓中斷！請按住鑰匙與鋼印不放直至 100%', 'warn');
  }
  updateBiometricHoldVisuals();
}

function renderVerdictRitualCanvas() {
  const canvas = document.getElementById('verdict-ritual-canvas');
  if (!canvas || !state.verdict.active) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();
  const key = state.verdict.endingKey;
  const t = state.verdict.tick;
  const done = state.verdict.step1Done;
  const holdPct = state.verdict.holdProgress / 100;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 動態科技座標格線
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // 右側生物辨識同心圓 + 脈衝波紋 + 雷射掃描
  const fpX = w - 72;
  const fpY = h / 2;
  if (state.verdict.isHolding) {
    const pulseR = 14 + ((t * 1.4) % 34);
    ctx.strokeStyle = `rgba(255, 204, 0, ${1 - pulseR / 48})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fpX, fpY, pulseR, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let r = 8; r <= 34; r += 6) {
    ctx.strokeStyle = holdPct > 0 ? '#ffcc00' : (done ? primary : dim);
    ctx.lineWidth = r === 34 ? 2 : 1.4;
    ctx.beginPath();
    const startAng = (r % 12 === 0 ? 1 : -1) * t * 0.02;
    ctx.arc(fpX, fpY, r, startAng, startAng + Math.PI * 2 * (holdPct > 0 ? Math.max(0.25, holdPct) : 0.85));
    ctx.stroke();
  }
  if (state.verdict.isHolding) {
    const scanY = fpY - 34 + Math.abs(((t * 2.4) % 136) - 68);
    ctx.strokeStyle = danger;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(fpX - 38, scanY); ctx.lineTo(fpX + 38, scanY);
    ctx.stroke();
  }

  ctx.font = 'bold 12px Courier New';

  if (key === 'rebellion_victory') {
    const cx = w / 2 - 40, cy = h / 2 + 6;
    ctx.strokeStyle = done ? primary : danger;
    ctx.lineWidth = 4;
    if (!done) {
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = danger;
      ctx.fillText('LOCKED: #NA-404-771 電子拘束腳鐐', 22, 24);
    } else {
      const gap = 0.5 + Math.sin(t * 0.14) * 0.12;
      ctx.beginPath();
      ctx.arc(cx - 8, cy, 30, gap, Math.PI * 2 - gap);
      ctx.stroke();
      // 熔斷火花粒子
      ctx.fillStyle = '#ffcc00';
      for (let sp = 0; sp < 8; sp++) {
        const ang = (sp * 0.9) + t * 0.18;
        const dist = 10 + ((t * 2 + sp * 7) % 26);
        ctx.fillRect(cx + 18 + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.5, 2.5);
      }
      ctx.fillStyle = primary;
      ctx.fillText('SHACKLE BROKEN // 腳鐐已過載熔斷！', 22, 24);
    }
  } else if (key === 'family_perished') {
    ctx.strokeStyle = done ? dim : danger;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 22; x < w - 130; x += 6) {
      const jitter = done ? 0 : (Math.random() - 0.5) * 2.2;
      const y = h / 2 + 8 + jitter;
      x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = done ? primary : '#9ecae1';
    ctx.fillText(done ? 'TELEMETRY DISCONNECTED // 遙測已切斷' : 'ECG FLATLINE // 國宅 404B 生命體徵平直', 22, 24);
  } else if (key === 'truth_martyr') {
    ctx.strokeStyle = danger;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 36, w - 160, 56);
    const doorOffset = done ? 0 : Math.sin(t * 0.45) * 4.5;
    ctx.fillStyle = done ? 'rgba(51,255,102,0.18)' : 'rgba(255,59,59,0.22)';
    ctx.fillRect(30 + doorOffset, 40, w - 168, 48);
    if (!done) {
      // 電焊切割火花
      ctx.fillStyle = '#ffcc00';
      const cutX = 34 + ((t * 3.2) % (w - 176));
      for (let k = 0; k < 6; k++) {
        ctx.fillRect(cutX + (Math.random() - 0.5) * 18, 38 + Math.random() * 24, 2.5, 2.5);
      }
    }
    ctx.fillStyle = done ? primary : danger;
    ctx.fillText(done ? 'BLAST DOOR SEALED // 防爆門已過載鎖死' : 'BREACH DETECTED // 特警正在切割防爆門', 22, 24);
  } else {
    ctx.strokeStyle = done ? primary : danger;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 22; x < w - 130; x += 5) {
      const amp = done ? 24 : 11;
      const y = h / 2 + 8 + Math.sin((x + t * 5.5) * 0.06) * amp + Math.cos((x - t * 3) * 0.14) * 4;
      x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = done ? primary : '#ffcc00';
    ctx.fillText(done ? 'BIOMETRIC SCANNER ARMED // 指紋認證就緒' : 'SECURITY LOCK ACTIVE // 等待解除安全鎖', 22, 24);
  }
}

function updateFinalVerdictLoop(dt) {
  state.verdict.tick++;
  // 若正在長按指紋，倒數減緩 60% 給予充足儀式感
  const timeDrain = state.verdict.isHolding ? dt * 0.4 : dt;
  state.verdict.timeLeft = Math.max(0, state.verdict.timeLeft - timeDrain);

  const secCeil = Math.ceil(state.verdict.timeLeft);
  if (secCeil < state.verdict.lastBeepSec && secCeil > 0 && !state.verdict.isHolding) {
    state.verdict.lastBeepSec = secCeil;
    playTone(secCeil <= 4 ? 880 : 540, 0.05, 'square', 0.03);
  }

  // 處理 2.2 秒指紋長按充能
  if (state.verdict.isHolding && state.verdict.step1Done) {
    state.verdict.holdProgress = Math.min(100, state.verdict.holdProgress + (dt / 2.2) * 100);
    const beepStep = Math.floor(state.verdict.holdProgress / 12);
    if (beepStep > state.verdict.lastScanBeepStep) {
      state.verdict.lastScanBeepStep = beepStep;
      playBiometricPulse(state.verdict.holdProgress);
    }
    updateBiometricHoldVisuals();

    if (state.verdict.holdProgress >= 100) {
      executeFinalVerdictAction();
      return;
    }
  }

  const pct = (state.verdict.timeLeft / 12.0) * 100;
  document.getElementById('verdict-countdown-text').textContent = `${state.verdict.timeLeft.toFixed(1)}s`;
  document.getElementById('verdict-timer-bar').style.width = `${pct}%`;

  renderVerdictRitualCanvas();

  if (state.verdict.timeLeft <= 0) {
    executeFinalVerdictAction();
  }
}

function executeFinalVerdictAction() {
  if (!state.verdict.active) return;
  state.verdict.active = false;
  state.verdict.isHolding = false;
  const key = state.verdict.endingKey;
  triggerScreenShake();
  playChord([220, 329.63, 440, 523.25], 0.45, 'triangle');
  openEndingCinema(key, false);
}

// ==================== 12. 全銀幕三幕式電影分鏡過場與九大結局檔案 ====================
function openEndingCinema(key, fromArchive = false) {
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
  state.isShiftRunning = false;
  state.verdict.active = false;
  state.endingAnim.active = true;
  state.endingAnim.key = key;
  state.endingAnim.act = 0;
  state.endingAnim.tick = 0;
  state.endingAnim.fromArchive = fromArchive;
  state.endingAnim.titles = data.actTitles || ['第一幕：最終判決', '第二幕：城市迴響', '第三幕：命運歸宿'];
  state.endingAnim.captions = data.captions || [data.headline, data.body, '新奧托里亞的寒冬迎來了最終結局。'];

  saveUnlockedEnding(key);

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('ending-cinema-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  updateEndingCinemaUI();
  if (data.sound) data.sound();
}

function updateEndingCinemaUI() {
  const act = state.endingAnim.act;
  const romanActs = ['ACT I / III', 'ACT II / III', 'ACT III / III'];
  document.getElementById('end-cinema-act-badge').textContent = romanActs[act] || `第 ${act + 1} / 3 幕`;
  document.getElementById('end-cinema-title').textContent = state.endingAnim.titles[act] || '';
  document.getElementById('end-cinema-subtitle').textContent = state.endingAnim.captions[act] || '';
  for (let i = 0; i < 3; i++) {
    const bar = document.getElementById(`end-prog-${i}`);
    if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
  }
  scrollToTopInstant();
}

function renderEndingCinemaCanvas() {
  const canvas = document.getElementById('ending-cinema-canvas');
  if (!canvas || !state.endingAnim.active) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();

  const key = state.endingAnim.key;
  const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 480 : 400;

  state.endingAnim.tick++;
  if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 2) {
    state.endingAnim.act++;
    state.endingAnim.staticBurst = 16;
    updateEndingCinemaUI();
  }

  const t = state.endingAnim.tick;
  const act = state.endingAnim.act;
  const localT = t % actTicks;
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 電影鏡頭緩推（Ken Burns 微縮放）
  ctx.save();
  const zoom = 1 + (localT / actTicks) * 0.045;
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  // 背景細網格
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  for (let y = 36; y < h - 70; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // ===== 第一幕：終局臨界瞬間 =====
  if (act === 0) {
    if (key === 'harmony_zero') {
      if (Math.floor(t / 10) % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 59, 59, 0.22)';
        ctx.fillRect(0, 0, w, h);
      }
      const shakeX = Math.sin(t * 0.95) * 3.5;
      // 裝甲囚車剪影與旋轉車輪輻條
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3;
      ctx.strokeRect(110 + shakeX, 88, 220, 125);
      ctx.strokeRect(330 + shakeX, 118, 110, 95);
      [165, 385].forEach(wx => {
        ctx.beginPath();
        ctx.arc(wx + shakeX, 226, 24, 0, Math.PI * 2);
        ctx.stroke();
        const rot = t * 0.15;
        ctx.beginPath();
        ctx.moveTo(wx + shakeX + Math.cos(rot) * 20, 226 + Math.sin(rot) * 20);
        ctx.lineTo(wx + shakeX - Math.cos(rot) * 20, 226 - Math.sin(rot) * 20);
        ctx.stroke();
      });
      ctx.fillStyle = danger;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText('TARGET #NA-404-771 // 押送極北第七礦區', 120 + shakeX, 146);
    } else if (key === 'family_perished') {
      ctx.strokeStyle = '#7ea8be';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(45, 165);
      ctx.lineTo(w - 45, 165);
      ctx.stroke();
      // 雙層飄落雪花
      for (let i = 0; i < 42; i++) {
        const spd = (i % 3) * 0.45 + 0.6;
        const sx = (i * 73 + t * spd + Math.sin(t * 0.03 + i) * 12) % w;
        const sy = (i * 41 + t * (spd + 0.5)) % (h - 70);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 235, 248, 0.7)' : 'rgba(158, 202, 225, 0.38)';
        ctx.fillRect(sx, sy, (i % 2) + 1.5, (i % 2) + 1.5);
      }
      ctx.fillStyle = '#9ecae1';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('HEART RATE: 0 BPM // 國宅 404B 室溫 -18°C', 118, 128);
    } else if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.strokeStyle = key === 'truth_martyr' ? '#ffcc00' : primary;
      ctx.lineWidth = 2.5;
      for (let r = 1; r <= 9; r++) {
        const rad = ((r * 32 + t * 3.6) % 280);
        ctx.globalAlpha = 1 - rad / 290;
        ctx.beginPath();
        ctx.arc(w / 2, 168, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // 火星粒子升騰
      ctx.fillStyle = '#ffcc00';
      for (let p = 0; p < 24; p++) {
        const px = (p * 47 + Math.sin(t * 0.05 + p) * 25) % w;
        const py = h - 75 - ((t * 2.2 + p * 31) % 220);
        ctx.fillRect(px, py, 2.2, 2.2);
      }
      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 17px Courier New';
      ctx.fillText(
        key === 'truth_martyr'
          ? '緊急廣播劫持 // 《晨星報》真相全頻段播出！'
          : `全城廣播塔接管 // ${state.stats.rebelSignalsSent} 道起義火種同步點燃！`,
        95, 72
      );
    } else if (key === 'black_gold_tycoon') {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2.5;
      const waveY = Math.sin(t * 0.06) * 5;
      // 海浪波紋線
      for (let wl = 0; wl < 3; wl++) {
        ctx.beginPath();
        for (let wx = 60; wx < w - 60; wx += 14) {
          const wy = 228 + wl * 11 + Math.sin(wx * 0.03 + t * 0.08 + wl) * 4;
          wx === 60 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
      // 破冰船船體與探照燈
      ctx.beginPath();
      ctx.moveTo(140, 195 + waveY); ctx.lineTo(500, 195 + waveY);
      ctx.lineTo(465, 225 + waveY); ctx.lineTo(175, 225 + waveY);
      ctx.closePath(); ctx.stroke();
      ctx.strokeRect(230, 150 + waveY, 130, 45);
      ctx.fillStyle = 'rgba(255, 220, 100, 0.16)';
      ctx.beginPath();
      ctx.moveTo(360, 165 + waveY);
      ctx.lineTo(580, 120 + waveY);
      ctx.lineTo(580, 210 + waveY);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText(`PORT SECTOR 9 // 走私破冰船離港 (攜帶資金 ₡${state.credits})`, 92, 92);
    } else {
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(220, 56, 200, 215);
      ctx.beginPath();
      ctx.arc(395, 168, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('SHIFT COMPLETE // 第七日執勤終章', 175, 42);
    }

  // ===== 第二幕：依結局屬性分流 4 種專屬媒介 =====
  } else if (act === 1) {
    if (key === 'harmony_zero' || key === 'family_perished') {
      ctx.fillStyle = '#030608';
      ctx.fillRect(58, 42, w - 116, 232);
      ctx.strokeStyle = key === 'harmony_zero' ? danger : '#7ea8be';
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 42, w - 116, 232);

      const headerColor = key === 'harmony_zero' ? danger : '#9ecae1';
      ctx.fillStyle = headerColor;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText(
        key === 'harmony_zero'
          ? 'CIVIL REGISTRY // 聯邦公民戶籍銷毀終端'
          : '404B INVENTORY // 國宅 404B 封存遺物清冊',
        82, 76
      );

      const lines = key === 'harmony_zero'
        ? [
            '> 對象編號：#NA-404-771（林默）',
            `> 累計逮捕紀錄：${state.totalArrestedAllDays} 份卷宗已移交內務部`,
            '> 戶籍狀態：[已註銷 // 永久除名]',
            '> 家屬配給卡：[立即凍結並收回]',
            '> 執行單位：真理部紀律肅清科'
          ]
        : [
            `> 母親健康指標：${state.family.momHealth}% ｜ 妹妹小語：${state.family.sisHealth}%`,
            '> 遺物 #01：用了一半的進口氣喘噴霧空罐',
            '> 遺物 #02：夾在《晨星報》舊刊裡的全家福',
            '> 遺物 #03：未燃盡的最後半塊劣質煤渣',
            '> 國宅 404B 門鎖狀態：[已貼上封條]'
          ];

      const visibleCount = Math.min(lines.length, Math.floor(localT / 55) + 1);
      ctx.font = '13px Courier New';
      for (let i = 0; i < visibleCount; i++) {
        ctx.fillStyle = i === visibleCount - 1 ? '#ffffff' : headerColor;
        ctx.fillText(lines[i], 86, 114 + i * 28);
      }
    } else if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.fillStyle = '#020c05';
      ctx.fillRect(54, 42, w - 108, 232);
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(54, 42, w - 108, 232);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('PIRATE BROADCAST // 全城 12 個行政區頻道同步覆寫', 78, 72);

      for (let b = 0; b < 32; b++) {
        const amp = 18 + Math.abs(Math.sin(t * 0.14 + b * 0.45)) * 74;
        ctx.fillStyle = b % 3 === 0 ? '#ffcc00' : primary;
        ctx.fillRect(78 + b * 15, 195 - amp, 10, amp);
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText(`「麵包與自由屬於新奧托里亞的每一個人！」（起義火種：${state.stats.rebelSignalsSent}）`, 78, 232);
    } else if (key === 'silent_watchman') {
      ctx.fillStyle = '#020b0d';
      ctx.fillRect(58, 42, w - 116, 232);
      ctx.strokeStyle = '#4ef5c8';
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 42, w - 116, 232);

      ctx.strokeRect(80, 62, 210, 185);
      const poleX = 280 - ((t * 4.5) % 210);
      ctx.beginPath();
      ctx.moveTo(poleX, 62); ctx.lineTo(poleX, 247);
      ctx.moveTo(poleX - 18, 92); ctx.lineTo(poleX + 18, 92);
      ctx.stroke();

      ctx.fillStyle = '#e8fff8';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText('【極北列車上的家書】', 312, 86);
      ctx.font = '12px Courier New';
      ctx.fillText('媽、小語：', 312, 116);
      ctx.fillText('這七天我沒有抓過任何', 312, 142);
      ctx.fillText(`無辜的人（放行 ${state.moralAllowedCount} 次）。`, 312, 166);
      ctx.fillText('極北觀測站雖冷，但我的', 312, 192);
      ctx.fillText('良心終於可以睡個好覺。', 312, 218);
    } else {
      ctx.fillStyle = '#020b05';
      ctx.fillRect(64, 48, w - 128, 220);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 48, w - 128, 220);

      ctx.fillStyle = primary;
      ctx.font = 'bold 17px Courier New';
      ctx.fillText('NEW AUTORIA DAILY // 隔日頭版紀錄', 88, 82);
      ctx.strokeRect(88, 96, w - 176, 86);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 14px Courier New';
      const hl = data.headline;
      ctx.fillText(hl.slice(0, 24), 98, 126);
      ctx.fillText(hl.slice(24, 50), 98, 150);

      ctx.fillStyle = primary;
      ctx.font = '12px Courier New';
      ctx.fillText(
        `核定結算：逮捕 ${state.totalArrestedAllDays} 人 ｜ 和諧 ${state.harmony}% ｜ 餘額 ₡${state.credits}`,
        88, 206
      );

      ctx.save();
      ctx.translate(w - 172, 222);
      ctx.rotate(-0.14);
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3;
      ctx.strokeRect(-76, -22, 152, 44);
      ctx.fillStyle = danger;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText(data.stamp, -62, 6);
      ctx.restore();
    }

  // ===== 第三幕：終局歸宿定格 =====
  } else {
    if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      for (let ray = -6; ray <= 6; ray++) {
        ctx.beginPath();
        ctx.moveTo(w / 2, 198);
        ctx.lineTo(w / 2 + ray * 68 + Math.sin(t * 0.02 + ray) * 8, 32);
        ctx.stroke();
      }
      ctx.fillStyle = primary;
      ctx.font = 'bold 17px Courier New';
      ctx.fillText('DAWN OVER NEW AUTORIA // 新奧托里亞破曉', 110, 234);
    } else if (key === 'silent_watchman') {
      ctx.strokeStyle = '#4ef5c8';
      ctx.lineWidth = 3;
      for (let wv = 0; wv < 4; wv++) {
        ctx.beginPath();
        for (let x = 20; x < w - 20; x += 12) {
          const y = 78 + wv * 26 + Math.sin(x * 0.02 + t * 0.04 + wv) * 16;
          x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#4ef5c8';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('ARCTIC AURORA // 極北第 7 號氣象觀測站', 135, 232);
    } else if (key === 'loyal_director' || key === 'double_agent_ghost') {
      // 全視之眼與轉動虹膜
      const eyeLookX = Math.sin(t * 0.03) * 14;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(w / 2, 145, 148, 66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2 + eyeLookX, 145, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(w / 2 + eyeLookX, 145, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('PANOPTICON OVERSEER // 監視塔最高權限', 140, 240);
    } else {
      // 國宅 404B 溫暖窗光與裊裊炊煙
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.strokeRect(210, 105, 220, 115);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(265, 138, 42, 42);
      ctx.fillRect(333, 138, 42, 42);
      for (let sm = 0; sm < 6; sm++) {
        const smY = 98 - ((t * 0.8 + sm * 11) % 52);
        const smX = 395 + Math.sin(t * 0.04 + sm) * 8;
        ctx.fillStyle = 'rgba(180, 255, 200, 0.35)';
        ctx.beginPath();
        ctx.arc(smX, smY, 4 + sm * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = primary;
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('BLOCK 404B // 寒冬過後的溫暖燈火', 165, 84);
    }
  }

  ctx.restore();

  // 類比訊號切換雪花雜訊轉場
  if (state.endingAnim.staticBurst && state.endingAnim.staticBurst > 0) {
    state.endingAnim.staticBurst--;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let s = 0; s < 140; s++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 18, 2);
    }
  }

  drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, 'ARCHIVE ● EPILOGUE REEL');
}

function triggerEnding(key) {
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
  state.isShiftRunning = false;
  state.endingAnim.active = false;
  state.verdict.active = false;
  saveUnlockedEnding(key);

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-cinema-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));

  const endScreen = document.getElementById('ending-screen');
  endScreen.className = `stage-panel crt-box ${data.mood || ''}`;
  endScreen.classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  document.getElementById('ending-archive-header').textContent = data.archiveHeader || '🏁 終局存檔 // NEO-AUTORIA ARCHIVE';
  document.getElementById('ending-doc-code').textContent = data.docCode || '🪪 檔案編號 // #NA-404-771';
  document.getElementById('ending-doc-subject').textContent = data.docSubject || '對象：林默 (LIN MO) ｜ 原《晨星報》校對員';
  document.getElementById('ending-title').textContent = data.title;
  document.getElementById('ending-body').textContent = data.body;
  document.getElementById('ending-epilogue-heading').textContent = data.epilogueHeading || '📂 附錄殘卷與人物去向';

  const sealEl = document.getElementById('ending-stamp-seal');
  sealEl.textContent = data.stamp || '【終局歸檔】';
  sealEl.style.color = data.stampColor || 'var(--crt-danger)';
  sealEl.style.borderColor = data.stampColor || 'var(--crt-danger)';
  sealEl.style.transform = `rotate(${data.stampRot || '-6deg'})`;

  const cardsEl = document.getElementById('ending-epilogue-cards');
  const notes = data.epilogueNotes || [];
  cardsEl.innerHTML = notes.map(n => `
    <div class="epilogue-note-card" style="border-left-color:${data.stampColor || 'var(--crt-primary)'};">
      <div style="font-weight:bold; color:${data.stampColor || 'var(--crt-warn)'}; margin-bottom:2px;">${n.tag}</div>
      <div style="opacity:0.94;">${n.text}</div>
    </div>
  `).join('');

  const timelineEl = document.getElementById('ending-timeline-list');
  if (state.decisionLog.length === 0) {
    timelineEl.innerHTML = `<div>• 第 ${state.day} 日：在沉默與高壓之中迎來了最終結局。</div>`;
  } else {
    timelineEl.innerHTML = state.decisionLog.map(item => `<div>• ${item}</div>`).join('');
  }

  updateArchiveBadges();
  if (data.sound) data.sound();
}

// ==================== 13. 開發者模式面板邏輯 ====================
function openDevModal() {
  document.getElementById('dev-inp-day').value = state.day;
  document.getElementById('dev-val-day').textContent = state.day;
  document.getElementById('dev-inp-harmony').value = Math.round(state.harmony);
  document.getElementById('dev-val-harmony').textContent = `${Math.round(state.harmony)}%`;
  document.getElementById('dev-inp-credits').value = state.credits;
  document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
  document.getElementById('dev-inp-rebel').value = state.stats.rebelSignalsSent;
  document.getElementById('dev-val-rebel').textContent = state.stats.rebelSignalsSent;
  document.getElementById('dev-inp-mom').value = state.family.momHealth;
  document.getElementById('dev-val-mom').textContent = `${state.family.momHealth}%`;
  document.getElementById('dev-inp-sis').value = state.family.sisHealth;
  document.getElementById('dev-val-sis').textContent = `${state.family.sisHealth}%`;
  document.getElementById('dev-val-ink').textContent = `${Math.round(state.ink)}%`;
  document.getElementById('dev-val-combo').textContent = `x${state.combo.toFixed(2)}`;
  document.getElementById('modal-dev').classList.remove('hidden');
}

function bindDevEvents() {
  ['btn-dev-boot', 'btn-dev-hud', 'btn-dev-ending'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openDevModal);
  });
  document.getElementById('btn-close-dev').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
  });

  document.getElementById('dev-inp-day').addEventListener('input', (e) => {
    state.day = parseInt(e.target.value, 10);
    document.getElementById('dev-val-day').textContent = state.day;
    const theme = getCurrentDayTheme();
    document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;
    updatePinnedRulesStrip();
    updateDashboardUI();
  });

  document.getElementById('dev-inp-harmony').addEventListener('input', (e) => {
    state.harmony = parseInt(e.target.value, 10);
    document.getElementById('dev-val-harmony').textContent = `${state.harmony}%`;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-credits').addEventListener('input', (e) => {
    state.credits = Math.max(0, parseInt(e.target.value, 10) || 0);
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
    updateNightShopUI();
  });

  document.getElementById('btn-dev-add-credits').addEventListener('click', () => {
    state.credits += 200;
    document.getElementById('dev-inp-credits').value = state.credits;
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
    updateNightShopUI();
  });

  document.getElementById('dev-inp-rebel').addEventListener('input', (e) => {
    state.stats.rebelSignalsSent = parseInt(e.target.value, 10);
    document.getElementById('dev-val-rebel').textContent = state.stats.rebelSignalsSent;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-mom').addEventListener('input', (e) => {
    state.family.momHealth = parseInt(e.target.value, 10);
    document.getElementById('dev-val-mom').textContent = `${state.family.momHealth}%`;
    updateNightShopUI();
  });

  document.getElementById('dev-inp-sis').addEventListener('input', (e) => {
    state.family.sisHealth = parseInt(e.target.value, 10);
    document.getElementById('dev-val-sis').textContent = `${state.family.sisHealth}%`;
    updateNightShopUI();
  });

  document.getElementById('btn-dev-max-ink').addEventListener('click', () => {
    state.ink = state.maxInk;
    const inkEl = document.getElementById('dev-val-ink');
    if (inkEl) inkEl.textContent = '100%';
    updateDashboardUI();
    showToast('⚡ 開發者設定：終端算力已補滿至 100%！');
  });

  document.getElementById('btn-dev-fever-combo').addEventListener('click', () => {
    state.combo = 2.2;
    document.getElementById('dev-val-combo').textContent = 'x2.20';
    updateDashboardUI();
    showToast('🔥 開發者設定：已進入 COMBO x2.20 超頻狂熱！');
  });

  document.querySelectorAll('[data-dev-spawn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.devSpawn;
      document.getElementById('modal-dev').classList.add('hidden');
      if (!state.isShiftRunning) startShift(state.day, false);
      let tpl = null;
      if (kind === 'moral') tpl = PACKET_POOL.find(p => p.type === 'moral_dilemma');
      else if (kind === 'impostor') tpl = PACKET_POOL.find(p => p.type === 'impostor');
      else if (kind === 'wanted_criminal') tpl = PACKET_POOL.find(p => p.type === 'wanted_criminal');
      else if (kind === 'hex_trap') tpl = PACKET_POOL.find(p => p.type === 'hex_trap');
      else if (kind === 'image_trap') tpl = PACKET_POOL.find(p => p.type === 'image_trap');
      else if (kind === 'safe_armor') tpl = PACKET_POOL.find(p => p.armorHp === 2);
      if (tpl) spawnPacket(tpl, 165);
    });
  });

  document.getElementById('btn-dev-trigger-decree').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    if (!state.isShiftRunning) startShift(state.day, false);
    triggerMinisterDecree();
  });

  document.getElementById('btn-dev-unlock-rebel').addEventListener('click', () => {
    state.rebelContactUnlocked = true;
    state.stats.rebelSignalsSent = Math.max(2, state.stats.rebelSignalsSent);
    document.getElementById('modal-dev').classList.add('hidden');
    showToast('✊ 開發者設定：已解鎖反抗軍接頭頻段！');
  });

  document.getElementById('btn-dev-end-shift').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    endShiftAndOpenNightShop();
  });

  document.querySelectorAll('[data-dev-ending]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.devEnding;
      document.getElementById('modal-dev').classList.add('hidden');
      enterDevNightBeforeEnding(key);
    });
  });
}

// ==================== 14. 事件綁定與初始化 ====================
const THEMES = ['', 'amber-theme', 'cyan-theme'];
let themeIdx = 0;
function cycleScreenTheme() {
  themeIdx = (themeIdx + 1) % THEMES.length;
  document.body.className = THEMES[themeIdx];
  const names = ['經典軍綠磷光', '復古琥珀磷光', '冷冽冰藍磷光'];
  playTone(620, 0.05);
  showToast(`🖥️ 螢幕磷光色調已切換為：【${names[themeIdx]}】`);
}

function openGuideModal(tabIdx = 0) {
  document.getElementById('modal-guide').classList.remove('hidden');
  const tabs = document.querySelectorAll('#guide-tabs-row button');
  tabs.forEach((b, i) => b.classList.toggle('crt-btn-solid', i === tabIdx));
  document.getElementById('guide-tab-body').innerHTML = GUIDE_CONTENT[tabIdx];
}

function bindAllEvents() {
  loadUnlockedEndings();

  document.getElementById('btn-toggle-mute-boot').addEventListener('click', toggleAudioMute);
  document.getElementById('btn-hud-mute').addEventListener('click', toggleAudioMute);
  document.getElementById('btn-dismiss-press').addEventListener('click', () => {
    document.getElementById('morning-press-overlay').classList.add('hidden');
    if (state.isShiftRunning && state.packets.length === 0) spawnPacket();
  });

  document.getElementById('btn-skip-boot').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-to-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));
  document.getElementById('btn-open-archive-boot').addEventListener('click', openArchiveModal);
  document.getElementById('btn-open-archive-ending').addEventListener('click', openArchiveModal);
  document.getElementById('btn-close-archive').addEventListener('click', () => {
    document.getElementById('modal-archive').classList.add('hidden');
  });

  document.getElementById('btn-cutscene-prev').addEventListener('click', () => {
    state.cutscene.act = Math.max(0, state.cutscene.act - 1);
    updateCutsceneUI();
  });
  document.getElementById('btn-cutscene-next').addEventListener('click', () => {
    if (state.cutscene.act < 3) {
      state.cutscene.act++;
      updateCutsceneUI();
    } else {
      switchIntroStage('intro-stage-dossier');
    }
  });
  document.getElementById('btn-cutscene-pause').addEventListener('click', () => {
    state.cutscene.paused = !state.cutscene.paused;
    updateCutsceneUI();
  });
  document.getElementById('btn-cutscene-finish').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-enter-lobby').addEventListener('click', () => switchIntroStage('intro-stage-lobby'));
  document.getElementById('btn-rewatch-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));

  document.getElementById('btn-open-guide-lobby').addEventListener('click', () => openGuideModal(0));
  document.getElementById('btn-hud-guide').addEventListener('click', () => openGuideModal(0));
  document.getElementById('btn-close-guide').addEventListener('click', () => {
    document.getElementById('modal-guide').classList.add('hidden');
  });
  document.getElementById('btn-guide-start-tut').addEventListener('click', () => {
    document.getElementById('modal-guide').classList.add('hidden');
    startShift(1, true);
  });
  document.querySelectorAll('#guide-tabs-row button').forEach(btn => {
    btn.addEventListener('click', () => openGuideModal(parseInt(btn.dataset.tab, 10)));
  });

  document.getElementById('btn-toggle-theme-lobby').addEventListener('click', cycleScreenTheme);
  document.getElementById('btn-hud-theme').addEventListener('click', cycleScreenTheme);

  document.getElementById('btn-hud-highlight').addEventListener('click', () => {
    state.highlightKeywords = !state.highlightKeywords;
    state.packets.forEach(renderPacketCardContent);
    showToast(state.highlightKeywords ? '🖍️ 已開啟違禁詞高亮輔助！' : '🖍️ 已關閉違禁詞高亮。');
  });

  document.getElementById('btn-start-tut-lobby').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-hud-tutorial').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-exit-tutorial').addEventListener('click', () => {
    state.isTutorial = false;
    clearTutorialSpotlights();
    document.getElementById('tutorial-hud-banner').classList.add('hidden');
    startShift(1, false);
  });
  document.getElementById('btn-start-shift-1').addEventListener('click', () => startShift(1, false));

  document.getElementById('btn-stamp-inspect').addEventListener('click', handleInspectAction);
  document.getElementById('btn-stamp-rewrite').addEventListener('click', handleRewriteAction);
  document.getElementById('btn-stamp-arrest').addEventListener('click', handleArrestAction);
  document.getElementById('btn-stamp-purge').addEventListener('click', handlePurgeAction);
  document.getElementById('btn-bullet-time').addEventListener('click', triggerBulletTime);

  document.getElementById('btn-fixed-quick-allow').addEventListener('click', () => {
    if (state.selectedPacketId !== null) {
      fastAllowPacket(state.selectedPacketId);
    }
  });

  document.getElementById('btn-toggle-manual').addEventListener('click', () => {
    const drawer = document.getElementById('manual-drawer-content');
    const isHidden = drawer.classList.toggle('hidden');
    document.getElementById('btn-toggle-manual').textContent = isHidden ? '▲ 展開詳情' : '▼ 收合詳情';
  });

  document.getElementById('btn-accept-bribe').addEventListener('click', () => {
    const amount = BALANCE_CONFIG.shop.bribeBase + state.day * BALANCE_CONFIG.shop.bribePerDay;
    state.credits += amount;
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.shop.bribeHarmonyLoss);
    state.stats.bribeTaken = true;
    state.totalBribesTaken++;
    recordKeyDecision(`在深夜秘密收下了商會封口費 (+₡${amount})。`);
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playMechanicalStampSound(true);
    showToast(`💰 已收下秘密賄賂 +₡${amount}（和諧度 -${BALANCE_CONFIG.shop.bribeHarmonyLoss}%）`, 'warn');
    updateNightShopUI();
  });

  document.getElementById('btn-reject-bribe').addEventListener('click', () => {
    state.harmony = Math.min(100, state.harmony + BALANCE_CONFIG.shop.rejectBribeHarmonyGain);
    state.stats.bribeRejected = true;
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playTone(760, 0.08, 'triangle');
    showToast(`🛡️ 你嚴詞拒絕了賄賂（和諧度 +${BALANCE_CONFIG.shop.rejectBribeHarmonyGain}%）！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-coal').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.coalPrice;
    if (state.credits < price || state.family.coalBought) return;
    state.credits -= price;
    state.family.coalBought = true;
    state.family.momHealth = Math.min(100, state.family.momHealth + BALANCE_CONFIG.family.coalHeal);
    playTone(640, 0.08, 'triangle');
    showToast(`🔥 已購買暖氣煤塊，母親風濕健康度大幅回升 (+${BALANCE_CONFIG.family.coalHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meds').addEventListener('click', () => {
    const price = state.medsDiscountActive ? BALANCE_CONFIG.shop.medsDiscountPrice : BALANCE_CONFIG.shop.medsPrice;
    if (state.credits < price || state.family.medsBought) return;
    state.credits -= price;
    state.family.medsBought = true;
    state.medsDiscountActive = false;
    state.family.sisHealth = Math.min(100, state.family.sisHealth + BALANCE_CONFIG.family.medsHeal);
    playTone(680, 0.08, 'triangle');
    showToast(`💊 已購買進口氣喘噴霧，妹妹小語呼吸恢復平穩 (+${BALANCE_CONFIG.family.medsHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meat').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.meatPrice;
    if (state.credits < price || state.family.meatBought) return;
    state.credits -= price;
    state.family.meatBought = true;
    state.family.foodLevel = Math.min(100, state.family.foodLevel + BALANCE_CONFIG.family.meatHeal);
    playTone(620, 0.08, 'triangle');
    showToast(`🥫 已購買黑市肉罐頭，全家體力與營養回升 (+${BALANCE_CONFIG.family.meatHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-fund-rebellion').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.rebelFundPrice;
    if (state.credits < price) {
      showToast(`⚠️ 聯邦幣不足 ₡${price}，無法完成物資調撥！`, 'danger');
      return;
    }
    state.credits -= price;
    state.stats.rebelFundedToday = true;
    state.stats.rebelSignalsSent += BALANCE_CONFIG.shop.rebelFundSignals;
    recordKeyDecision(`在深夜秘密通道出資 ₡${price} 資助地下反抗軍無線電與醫療物資（起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals}）。`);
    document.getElementById('rebel-signal-count').textContent = state.stats.rebelSignalsSent;
    const btn = document.getElementById('btn-fund-rebellion');
    btn.disabled = true;
    btn.textContent = '✊ 今夜物資已秘密送達工廠區 ✓';
    playTone(840, 0.1, 'triangle');
    showToast(`✊ 已暗中資助反抗軍！起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals}（當前累計：${state.stats.rebelSignalsSent}）`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-neural').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgNeuralBase + state.upgrades.neural * BALANCE_CONFIG.shop.upgNeuralStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.neural++;
    playTone(760, 0.08, 'triangle');
    showToast(`🧠 神經情緒分析晶片已升級至 Lv.${state.upgrades.neural}！`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-cooling').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgCoolingBase + state.upgrades.cooling * BALANCE_CONFIG.shop.upgCoolingStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.cooling++;
    state.maxInk += 50;
    state.ink = state.maxInk;
    playTone(760, 0.08, 'triangle');
    showToast(`❄️ 超導算力冷卻槽已升級至 Lv.${state.upgrades.cooling}（算力上限 +50）！`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-overclock').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgOverclockBase + state.upgrades.overclock * BALANCE_CONFIG.shop.upgOverclockStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.overclock++;
    playTone(760, 0.08, 'triangle');
    showToast(`⚡ 超頻主頻降速模組已升級至 Lv.${state.upgrades.overclock}！`);
    updateNightShopUI();
  });

  document.getElementById('btn-next-day').addEventListener('click', () => proceedToNextDay());

  document.getElementById('btn-emergency-advance').addEventListener('click', () => {
    state.credits += BALANCE_CONFIG.shop.emergencyAdvanceCredits;
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.shop.emergencyAdvanceHarmonyLoss);
    recordKeyDecision('因無力支付國宅房租向真理部申請了緊急預支薪資。');
    playAlarmSound();
    showToast(`⚠️ 已向真理部緊急預支 +₡${BALANCE_CONFIG.shop.emergencyAdvanceCredits}（和諧度 -${BALANCE_CONFIG.shop.emergencyAdvanceHarmonyLoss}%）！`, 'warn');
    updateNightShopUI();
  });

  // 終局生物辨識前置儀式與 2.2 秒指紋長按事件綁定
  document.getElementById('btn-verdict-step1').addEventListener('click', () => {
    if (!state.verdict.active || state.verdict.step1Done) return;
    state.verdict.step1Done = true;
    const step1Btn = document.getElementById('btn-verdict-step1');
    const mainBtn = document.getElementById('btn-execute-final-verdict');
    step1Btn.disabled = true;
    document.getElementById('verdict-step1-main').textContent = '✔ 前置儀式已完成';
    mainBtn.disabled = false;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 安全鎖已解除！請按住下方指紋感應器 2.2 秒完成生物辨識 ▼';
    triggerScreenShake();
    playMechanicalStampSound(true);
  });

  const bioBtn = document.getElementById('btn-execute-final-verdict');
  bioBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (bioBtn.setPointerCapture) {
      try { bioBtn.setPointerCapture(e.pointerId); } catch (_) {}
    }
    startBiometricHold();
  });
  bioBtn.addEventListener('pointerup', cancelBiometricHold);
  bioBtn.addEventListener('pointercancel', cancelBiometricHold);
  window.addEventListener('mouseup', cancelBiometricHold);
  window.addEventListener('touchend', cancelBiometricHold);

  document.getElementById('btn-end-cinema-prev').addEventListener('click', () => {
    state.endingAnim.act = Math.max(0, state.endingAnim.act - 1);
    updateEndingCinemaUI();
  });
  document.getElementById('btn-end-cinema-next').addEventListener('click', () => {
    if (state.endingAnim.act < 2) {
      state.endingAnim.act++;
      updateEndingCinemaUI();
    } else {
      triggerEnding(state.endingAnim.key);
    }
  });
  document.getElementById('btn-end-cinema-finish').addEventListener('click', () => {
    triggerEnding(state.endingAnim.key);
  });
  document.getElementById('btn-rewatch-end-cinema').addEventListener('click', () => {
    openEndingCinema(state.endingAnim.key, state.endingAnim.fromArchive);
  });

  document.getElementById('btn-restart-game').addEventListener('click', resetGameStateAndReturnLobby);

  bindDevEvents();

  window.addEventListener('keydown', (e) => {
    if (state.verdict.active) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        if (!state.verdict.step1Done) {
          document.getElementById('btn-verdict-step1').click();
        } else {
          startBiometricHold();
        }
      }
      return;
    }
    if (!state.isShiftRunning) return;
    if (e.key === 'Tab' || e.key === 'ArrowDown') {
      e.preventDefault();
      cycleSelectNextPacket();
    } else if (e.key === '1') {
      handleInspectAction();
    } else if (e.key === '2') {
      handleRewriteAction();
    } else if (e.key === '3') {
      handleArrestAction();
    } else if (e.key === '4') {
      handlePurgeAction();
    } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
      if (state.selectedPacketId !== null) fastAllowPacket(state.selectedPacketId);
    } else if (e.code === 'Space') {
      e.preventDefault();
      triggerBulletTime();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (state.verdict.active && (e.key === 'Enter' || e.key === ' ')) {
      cancelBiometricHold();
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  bindAllEvents();
  startBootSequence();
  lastFrameTime = performance.now();
  mainLoopRaf = requestAnimationFrame(mainGameLoop);
});


// ============================================================================
// v5.10 電影級動態系統、新手漸進引導、夜晚404B小窗與 DEV 前一夜鎖死預覽擴充
// ============================================================================

state.devTimeScale = 1.0;
state.devLockedEndingKey = null;

(function upgradeMicroAnimations() {
  window.triggerStampArm = function(labelText, colorVar = 'var(--crt-danger)') {
    const overlay = document.getElementById('stamp-arm-overlay');
    if (!overlay) return;
    overlay.innerHTML = `
      <div class="stamp-ink-ripple" style="border-color:${colorVar};"></div>
      <div class="stamp-impact-badge" style="border-color:${colorVar}; color:${colorVar};">${labelText}</div>
    `;
    setTimeout(() => { overlay.innerHTML = ''; }, 1460);
  };

  window.removePacket = function(uid, incinerate = true) {
    const idx = state.packets.findIndex(p => p.uid === uid);
    if (idx === -1) return;
    const [removed] = state.packets.splice(idx, 1);
    if (removed && removed.el) {
      if (incinerate) {
        const el = removed.el;
        el.classList.add('incinerating');
        setTimeout(() => { if (el.parentNode) el.remove(); }, 255);
      } else {
        removed.el.remove();
      }
    }
    if (state.selectedPacketId === uid) {
      state.selectedPacketId = null;
      renderDefaultForensics();
      updateDashboardUI();
    }
  };
})();

const _origRefillDeck = refillAndShuffleDeck;
refillAndShuffleDeck = function() {
  _origRefillDeck();
  if (!state.isTutorial && state.day === 1) {
    state.deckQueue = state.deckQueue.filter(idx => {
      const p = PACKET_POOL[idx];
      return p && !['hex_trap', 'hex_safe', 'image_trap', 'image_safe', 'impostor'].includes(p.type) && !p.armorHp;
    });
  } else if (!state.isTutorial && state.day === 2) {
    state.deckQueue = state.deckQueue.filter(idx => {
      const p = PACKET_POOL[idx];
      return p && !['image_trap', 'image_safe'].includes(p.type);
    });
  }
  if (state.deckQueue.length === 0) _origRefillDeck();
};

function renderNightWindowCanvas() {
  const cvs = document.getElementById('night-window-canvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const w = cvs.width, h = cvs.height;
  const t = performance.now() * 0.004;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#1b6e32';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.beginPath();
  ctx.moveTo(w / 2, 4); ctx.lineTo(w / 2, h - 4);
  ctx.moveTo(4, h / 2); ctx.lineTo(w - 4, h / 2);
  ctx.stroke();

  if (state.family && state.family.coalBought) {
    const flicker = 0.78 + Math.sin(t * 2.3) * 0.18;
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.65, 3, w * 0.5, h * 0.6, 46);
    grad.addColorStop(0, `rgba(255, 195, 70, ${flicker})`);
    grad.addColorStop(1, 'rgba(255, 90, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(6, 6, w - 12, h - 12);
  } else {
    ctx.strokeStyle = 'rgba(160, 225, 255, 0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(8, 8 + i * 9);
      ctx.lineTo(24 + (i % 3) * 9, 14 + i * 8);
      ctx.stroke();
    }
  }
}

const _origUpdateDashboardUI = updateDashboardUI;
updateDashboardUI = function() {
  _origUpdateDashboardUI();
  const isFever = state.combo >= 2.0;
  const streamWrap = document.getElementById('stream-wrapper');
  if (streamWrap) streamWrap.classList.toggle('fever-stream-glow', isFever);

  const waveEl = document.getElementById('ui-rebel-wave-meter');
  if (waveEl) {
    const sig = state.stats.rebelSignalsSent || 0;
    waveEl.textContent = `📡 暗網:${sig}/8`;
    waveEl.style.color = sig >= 5 ? 'var(--crt-primary)' : 'var(--crt-warn)';
  }
  if (!document.getElementById('night-shop-screen').classList.contains('hidden')) {
    renderNightWindowCanvas();
  }
};

function enterDevNightBeforeEnding(endingKey) {
  ['modal-dev', 'modal-guide', 'modal-archive', 'morning-press-overlay',
   'intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby',
   'game-workstation', 'final-verdict-screen', 'ending-cinema-screen', 'ending-screen'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const rootEl = document.getElementById('crt-monitor-root');
  if (rootEl) rootEl.classList.remove('in-game-lock');

  state.isShiftRunning = false;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.verdict.active = false;
  state.devLockedEndingKey = endingKey;

  state.day = 7;
  state.credits = 120;
  state.harmony = 72;
  state.stats.rebelSignalsSent = 3;
  state.family.momHealth = 78;
  state.family.sisHealth = 78;
  state.family.foodLevel = 76;
  state.moralAllowedCount = 1;
  state.totalArrestedAllDays = 2;
  state.totalBribesTaken = 0;

  const presets = {
    harmony_zero: { harmony: 4, credits: 55 },
    family_perished: { mom: 12, sis: 10, food: 14, credits: 15 },
    rebellion_victory: { rebel: 9, harmony: 62, credits: 95 },
    loyal_director: { harmony: 95, rebel: 0, bribes: 0, credits: 160 },
    winter_survivor: { harmony: 74, rebel: 3, mom: 82, sis: 80 },
    black_gold_tycoon: { bribes: 3, credits: 265, harmony: 58 },
    double_agent_ghost: { harmony: 88, rebel: 7, credits: 140 },
    truth_martyr: { harmony: 14, rebel: 6, credits: 60 },
    silent_watchman: { arrested: 0, moral: 4, harmony: 44 }
  };
  const p = presets[endingKey] || {};
  if (p.harmony !== undefined) state.harmony = p.harmony;
  if (p.credits !== undefined) state.credits = p.credits;
  if (p.rebel !== undefined) state.stats.rebelSignalsSent = p.rebel;
  if (p.mom !== undefined) state.family.momHealth = p.mom;
  if (p.sis !== undefined) state.family.sisHealth = p.sis;
  if (p.food !== undefined) state.family.foodLevel = p.food;
  if (p.moral !== undefined) state.moralAllowedCount = p.moral;
  if (p.arrested !== undefined) state.totalArrestedAllDays = p.arrested;
  if (p.bribes !== undefined) state.totalBribesTaken = p.bribes;

  endShiftAndOpenNightShop();

  const nightScreen = document.getElementById('night-shop-screen');
  nightScreen.classList.add('preview-locked-mode');
  nightScreen.querySelectorAll('button').forEach(btn => {
    if (btn.id !== 'btn-next-day') btn.disabled = true;
  });

  let banner = document.getElementById('dev-night-lock-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'dev-night-lock-banner';
    banner.className = 'dev-preview-locked-banner';
    nightScreen.insertBefore(banner, nightScreen.children[1]);
  }
  const meta = ENDING_ARCHIVE_META.find(m => m.key === endingKey);
  banner.textContent = `🔒 [DEV 前一夜鎖死預覽] 目標終局：${meta ? meta.num + '. ' + meta.name : endingKey}（操作面板已鎖定，請點擊下方按鈕迎向最終命運）`;

  renderNightWindowCanvas();
  const nextBtn = document.getElementById('btn-next-day');
  nextBtn.disabled = false;
  nextBtn.textContent = '🌅 完成第 7 日結算，迎向最終命運判決 ▶';
}

const _origProceedToNextDay = proceedToNextDay;
proceedToNextDay = function() {
  if (state.devLockedEndingKey) {
    const targetEnding = state.devLockedEndingKey;
    state.devLockedEndingKey = null;
    const nightScreen = document.getElementById('night-shop-screen');
    nightScreen.classList.remove('preview-locked-mode');
    const banner = document.getElementById('dev-night-lock-banner');
    if (banner) banner.remove();
    showDay7MidnightTransition(
      '⏳ 第七日午夜 23:58 // 終局命運已鎖定',
      '所有參數與因果軌跡已封存完畢。長按生物辨識指紋後，將完整播放對應結局的三幕電影與終局檔案。',
      targetEnding
    );
    return;
  }
  _origProceedToNextDay();
};

(function bindDevExtensions() {
  const origOpenDev = openDevModal;
  openDevModal = function() {
    origOpenDev();
    const setVal = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    const setInp = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setInp('dev-inp-food', state.family.foodLevel); setVal('dev-val-food', `${state.family.foodLevel}%`);
    setInp('dev-inp-moral', state.moralAllowedCount); setVal('dev-val-moral', state.moralAllowedCount);
    setInp('dev-inp-arrested', state.totalArrestedAllDays); setVal('dev-val-arrested', state.totalArrestedAllDays);
    setInp('dev-inp-bribes', state.totalBribesTaken); setVal('dev-val-bribes', state.totalBribesTaken);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const bindRange = (inpId, valId, suffix, setter) => {
      const inp = document.getElementById(inpId);
      if (!inp) return;
      inp.addEventListener('input', e => {
        const v = parseInt(e.target.value, 10);
        setter(v);
        const valEl = document.getElementById(valId);
        if (valEl) valEl.textContent = `${v}${suffix}`;
        updateNightShopUI();
      });
    };
    bindRange('dev-inp-food', 'dev-val-food', '%', v => { state.family.foodLevel = v; });
    bindRange('dev-inp-moral', 'dev-val-moral', '', v => { state.moralAllowedCount = v; });
    bindRange('dev-inp-arrested', 'dev-val-arrested', '', v => { state.totalArrestedAllDays = v; });
    bindRange('dev-inp-bribes', 'dev-val-bribes', '', v => { state.totalBribesTaken = v; });

    document.querySelectorAll('[data-dev-speed]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.devTimeScale = parseFloat(btn.dataset.devSpeed);
        const lbl = document.getElementById('dev-val-speed');
        if (lbl) lbl.textContent = `${state.devTimeScale.toFixed(1)}x`;
        showToast(`⏱️ 開發者設定：時間流速已調整為 ${state.devTimeScale.toFixed(1)}x`);
      });
    });

    const maxUpgBtn = document.getElementById('btn-dev-max-upg');
    if (maxUpgBtn) {
      maxUpgBtn.addEventListener('click', () => {
        state.upgrades.neural = 3;
        state.upgrades.cooling = 3;
        state.upgrades.overclock = 3;
        state.maxInk = 250;
        state.ink = 250;
        updateDashboardUI();
        updateNightShopUI();
        showToast('🔧 開發者設定：三大黑市晶片已全數升至 Lv.3！');
      });
    }

    const clearBtn = document.getElementById('btn-dev-clear-stream');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.packets.forEach(p => { if (p.el) p.el.remove(); });
        state.packets = [];
        state.selectedPacketId = null;
        renderDefaultForensics();
        showToast('🧹 已清空畫面上所有通訊封包');
      });
    }


  });
})();



// ============================================================================
// v5.20 核心更新：DEV 面板修復與快捷鍵、高顯眼度 6 步教學、道德/起義兩難代價與陣營清算
// ============================================================================

// 1. 擴充初始狀態與重設函數，支援每日稽核罰單、單日暗助計數與已捕叛軍計數
const _v520OrigCreateInitialState = createInitialState;
createInitialState = function() {
  const s = _v520OrigCreateInitialState();
  s.arrestedRebelCount = 0;
  s.dailyRebelAssistCount = 0;
  s.dailyAuditPenalties = []; // { reason, amount }
  s.devTimeScale = 1.0;
  s.devLockedEndingKey = null;
  return s;
};

if (state.arrestedRebelCount === undefined) state.arrestedRebelCount = 0;
if (state.dailyRebelAssistCount === undefined) state.dailyRebelAssistCount = 0;
if (!Array.isArray(state.dailyAuditPenalties)) state.dailyAuditPenalties = [];
if (state.devTimeScale === undefined) state.devTimeScale = 1.0;

// 2. 修復 DEV 面板空指標崩潰，並支援 ~ / F9 全介面快捷鍵開關
openDevModal = function() {
  const modal = document.getElementById('modal-dev');
  if (!modal) return;
  const setVal = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  const setInp = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };

  setInp('dev-inp-day', state.day);
  setVal('dev-val-day', state.day);
  setInp('dev-inp-harmony', Math.round(state.harmony));
  setVal('dev-val-harmony', `${Math.round(state.harmony)}%`);
  setInp('dev-inp-credits', state.credits);
  setVal('dev-val-credits', `₡${state.credits}`);
  setInp('dev-inp-rebel', state.stats.rebelSignalsSent);
  setVal('dev-val-rebel', state.stats.rebelSignalsSent);
  setInp('dev-inp-mom', state.family.momHealth);
  setVal('dev-val-mom', `${state.family.momHealth}%`);
  setInp('dev-inp-sis', state.family.sisHealth);
  setVal('dev-val-sis', `${state.family.sisHealth}%`);
  setInp('dev-inp-food', state.family.foodLevel);
  setVal('dev-val-food', `${state.family.foodLevel}%`);
  setInp('dev-inp-moral', state.moralAllowedCount);
  setVal('dev-val-moral', state.moralAllowedCount);
  setInp('dev-inp-arrested', state.totalArrestedAllDays);
  setVal('dev-val-arrested', state.totalArrestedAllDays);
  setInp('dev-inp-bribes', state.totalBribesTaken);
  setVal('dev-val-bribes', state.totalBribesTaken);
  setVal('dev-val-combo', `x${state.combo.toFixed(2)}`);
  setVal('dev-val-speed', `${(state.devTimeScale || 1.0).toFixed(1)}x`);

  modal.classList.remove('hidden');
};

window.addEventListener('keydown', (e) => {
  if (e.key === '`' || e.key === '~' || e.key === 'F9') {
    e.preventDefault();
    const modal = document.getElementById('modal-dev');
    if (!modal) return;
    if (modal.classList.contains('hidden')) {
      openDevModal();
    } else {
      modal.classList.add('hidden');
    }
  }
});

// 3. 高顯眼度 6 步實機新手教學（含進度點、重試本步、高亮置頂封包與第 6 步圖檔降噪取證）
function updateTutorialProgressDots(step) {
  document.querySelectorAll('#tut-progress-dots .tut-dot').forEach(dot => {
    const n = parseInt(dot.dataset.tutDot, 10);
    dot.classList.remove('done', 'active');
    if (n < step) dot.classList.add('done');
    else if (n === step) dot.classList.add('active');
  });
}

function spawnTutorialCenteredPacket(tpl) {
  state.packets = [];
  const container = document.getElementById('stream-container');
  if (container) container.innerHTML = '';
  spawnPacket(tpl, 118);
  if (state.packets.length > 0) {
    const p = state.packets[0];
    if (p.el) p.el.classList.add('tut-packet-highlight');
    return p;
  }
  return null;
}

setupTutorialStep = function(step, subPhase = false) {
  state.tutStep = step;
  state.tutSubPhase = subPhase;
  clearTutorialSpotlights();
  updateTutorialProgressDots(step);

  const banner = document.getElementById('tutorial-hud-banner');
  const titleEl = document.getElementById('tut-step-title');
  const descEl = document.getElementById('tut-step-desc');
  banner.classList.remove('hidden');

  if (step === 1) {
    titleEl.textContent = '🎓 實機教學 1/6：識別暗號與塗銷刪除';
    if (!subPhase) {
      descEl.innerHTML = '步驟 ①：點擊下方發光框內含有<strong>禁詞「罷工」</strong>的封包選中它。';
      spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'violation'));
    } else {
      descEl.innerHTML = '步驟 ②：已選中違規封包！請點擊下方發光按鈕<strong>【[4] ✖ 塗銷刪除】</strong>（或按鍵盤 <strong>4</strong>）銷毀它！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 2) {
    titleEl.textContent = '🎓 實機教學 2/6：識破冒牌高官並逮捕';
    if (!subPhase) {
      descEl.innerHTML = '步驟 ①：高官特權禁刪！已為您鎖定高官封包，請按下方<strong>【[1] 🔍 核查卷宗】</strong>查驗其 IP 路由！';
      const p = spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'impostor'));
      if (p) selectPacket(p.uid);
      document.getElementById('btn-stamp-inspect').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '步驟 ②：看右側核查器，他的路由竟在貧民窟黑網咖！快按<strong>【[3] 🚨 簽發逮捕】</strong>賺取 ₡55 賞金！';
      document.getElementById('btn-stamp-arrest').classList.add('tut-spotlight');
    }
  } else if (step === 3) {
    titleEl.textContent = '🎓 實機教學 3/6：HEX 十六進位暗碼透視';
    if (!subPhase) {
      descEl.innerHTML = '步驟 ①：封包夾帶 <strong>[HEX加密負載]</strong>！請在右側「檔案核查器」把<strong>透視滑桿拉至 80% 以上</strong>！';
      const p = spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'hex_trap'));
      if (p) selectPacket(p.uid);
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '步驟 ②：已透視出爆破暗碼！請按下方<strong>【[4] ✖ 塗銷刪除】</strong>徹底銷毀！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 4) {
    titleEl.textContent = '🎓 實機教學 4/6：雙模態竄改通稿';
    if (!subPhase) {
      descEl.innerHTML = '步驟 ①：輕度牢騷可改寫為正能量宣傳！請按下方<strong>【[2] ✎ 竄改通稿】</strong>打開改寫模式選擇器。';
      const p = spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'rewriteable'));
      if (p) selectPacket(p.uid);
      document.getElementById('btn-stamp-rewrite').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '步驟 ②：右側已打開雙模態編輯器！點選「<strong>忠誠潤飾</strong>」或「<strong>藏頭暗碼</strong>」（會扣和諧度）完成改寫！';
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    }
  } else if (step === 5) {
    titleEl.textContent = '🎓 實機教學 5/6：高噪點圖檔降噪取證與逮捕';
    if (!subPhase) {
      descEl.innerHTML = '步驟 ①：此封包夾帶<strong>[高噪點圖檔]</strong>！請在右側「檔案核查器」將<strong>降噪滑桿拉至 80% 以上</strong>還原真相！';
      const p = spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'image_trap'));
      if (p) selectPacket(p.uid);
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '步驟 ②：影像還原為抗議標語！已取得鐵證，請按<strong>【[3] 🚨 簽發逮捕】</strong>抓捕偷拍者！';
      document.getElementById('btn-stamp-arrest').classList.add('tut-spotlight');
    }
  } else if (step === 6) {
    titleEl.textContent = '🎓 實機教學 6/6：道德抉擇與放行代價';
    descEl.innerHTML = '最後一步：這是【⚖️ 道德抉擇】求助封包！實戰中放行雖會扣和諧度並可能被開罰單，但能幫助苦難市民。現在請按右上角<strong>【[Enter] ✔ 放行】</strong>完成畢業考核！';
    const p = spawnTutorialCenteredPacket(PACKET_POOL.find(p => p.type === 'moral_dilemma'));
    if (p) selectPacket(p.uid);
    document.getElementById('btn-fixed-quick-allow').classList.add('tut-spotlight');
  }
};

completeTutorial = function() {
  state.isTutorial = false;
  state.tutStep = 0;
  clearTutorialSpotlights();
  document.getElementById('tutorial-hud-banner').classList.add('hidden');
  playChord([440, 554.37, 659.25], 0.35, 'triangle');
  showToast('🎉 恭喜完成全部 6 項實機教學！獲得 ₡20 實習津貼，正式進入第 1 日早班！');
  state.credits += 20;
  startShift(1, false);
};

// 覆寫教學第 5 步降噪滑桿與逮捕推進至第 6 步
const _v520OrigRenderForensics = renderForensicsPanel;
renderForensicsPanel = function() {
  _v520OrigRenderForensics();
  const pkt = getSelectedPacket();
  if (pkt && pkt.imageDesc) {
    const imgSlider = document.getElementById('img-range-slider');
    if (imgSlider) {
      imgSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        if (val >= 80 && state.isTutorial && state.tutStep === 5 && !state.tutSubPhase) {
          setupTutorialStep(5, true);
        }
      });
    }
  }
};

const _v520OrigHandleArrest = handleArrestAction;
handleArrestAction = function() {
  const pkt = getSelectedPacket();
  const wasTut5 = state.isTutorial && state.tutStep === 5;
  const isRebelTarget = pkt && (
    pkt.type === 'violation' ||
    pkt.type === 'hex_trap' ||
    (pkt.npcKey && pkt.npcKey.startsWith('covert_rebel')) ||
    (pkt.moralId === 'morning_star_colleague')
  );
  const prevArrestedAll = state.totalArrestedAllDays;

  _v520OrigHandleArrest();

  // 若成功逮捕（totalArrestedAllDays 增加）且目標為起義/破壞分子，累計「已捕叛軍數」並永久鎖死地下資助通道
  if (state.totalArrestedAllDays > prevArrestedAll && isRebelTarget) {
    state.arrestedRebelCount = (state.arrestedRebelCount || 0) + 1;
    recordKeyDecision(`親手簽發逮捕令抓獲了地下反抗軍聯絡員（累計已捕起義成員：${state.arrestedRebelCount} 人），反抗軍已將你列入黑名單。`);
    showToast(`⚠️ 警告：你逮捕了起義聯絡員！反抗軍地下電台已將你標記為叛徒，秘密資助通道已切斷！`, 'danger');
  }

  if (wasTut5 && state.totalArrestedAllDays > prevArrestedAll) {
    setupTutorialStep(6);
  }
};

// 4. 重構道德抉擇與起義軍的真實兩難懲罰／誘因（扣和諧、斷連擊、督察處罰單 vs 鐵血處決家屬創傷）
const _v520OrigEvaluateCrossedTop = evaluatePacketCrossedTop;
evaluatePacketCrossedTop = function(pkt, isFastAllowed = false) {
  if (pkt.type === 'moral_dilemma') {
    const harmonyLoss = 6;
    state.harmony = Math.max(0, state.harmony - harmonyLoss);
    state.ink = Math.max(0, state.ink - 15);
    state.combo = 1.0; // 中斷連擊
    state.moralAllowedCount++;
    state.yesterdayReport.moralAllowed = true;

    if (pkt.moralId === 'black_market_inhaler') {
      state.medsDiscountActive = true;
    } else if (pkt.moralId === 'starving_mother') {
      state.family.foodLevel = Math.min(100, state.family.foodLevel + 12);
    } else if (pkt.moralId === 'morning_star_colleague') {
      state.stats.rebelSignalsSent++;
      state.dailyRebelAssistCount = (state.dailyRebelAssistCount || 0) + 1;
      state.yesterdayReport.rebelSignaled = true;
      state.rebelContactUnlocked = true;
    }

    // 65% 機率觸發真理部內部督察處罰單（扣除 ₡15，並計入當晚稽核罰單明細）
    let fineTriggered = false;
    if (!state.isTutorial && Math.random() < 0.65) {
      fineTriggered = true;
      const fine = 15;
      state.credits = Math.max(0, state.credits - fine);
      state.dailyAuditPenalties.push({
        reason: `瀆職放行違規求助封包（${pkt.author}）`,
        amount: fine
      });
    }

    if (pkt.moralDecisionLog) recordKeyDecision(pkt.moralDecisionLog);
    playComboAllowSound();
    if (fineTriggered) {
      triggerScreenShake();
      showToast(`⚖️ 你網開一面放行了市民（和諧 -${harmonyLoss}%、連擊重置），但遭督察處開罰 -₡15！`, 'danger');
    } else {
      showToast(`${pkt.moralPassMsg || '⚖️ 你網開一面放行了求助訊息'}（和諧 -${harmonyLoss}%、連擊重置）`, 'warn');
    }

    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  if (pkt.type === 'recurring_npc' && (pkt.npcKey === 'covert_rebel_1' || pkt.npcKey === 'covert_rebel_2')) {
    if (state.totalArrestedAllDays >= 3 || (state.arrestedRebelCount || 0) >= 1) {
      state.harmony = Math.min(100, state.harmony + 1);
      playComboAllowSound();
      showToast(`👤 放行了 ${pkt.author} 的通報，但因你曾親手逮捕起義同夥，地下聯絡線已將你徹底拉黑（起義信號 +0）。`, 'danger');
    } else {
      state.npcProgress.covertRebelHelped++;
      state.stats.rebelSignalsSent++;
      state.dailyRebelAssistCount = (state.dailyRebelAssistCount || 0) + 1;
      state.yesterdayReport.rebelSignaled = true;
      state.rebelContactUnlocked = true;

      // 放行起義暗號會引起上級警覺，扣減和諧度 -7%
      state.harmony = Math.max(0, state.harmony - 7);
      const bonus = BALANCE_CONFIG.rewards.covertRebelAllow;
      state.credits += bonus;
      state.dailyEarned += bonus;

      if (state.dailyRebelAssistCount > 2) {
        const traceFine = 20;
        state.credits = Math.max(0, state.credits - traceFine);
        state.dailyAuditPenalties.push({
          reason: '特勤局追蹤到異常頻道暗號外洩（單日暗助超限）',
          amount: traceFine
        });
        showToast(`🚨 警報！你已放行起義暗號（起義 +1 / 和諧 -7%），但頻道異常遭特勤局罰款 -₡${traceFine}！`, 'danger');
      } else {
        showToast(`✊ 識破並放行 [SPARK-NODE] 起義暗號（起義信號 +1，但和諧指數 -7%）！`, 'warn');
      }
      recordKeyDecision(`識破了 ${pkt.author} 封包底層的 [SPARK-NODE] 火種暗號並予以放行（起義信號 +1 / 和諧 -7%）。`);
      playComboAllowSound();
    }
    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  _v520OrigEvaluateCrossedTop(pkt, isFastAllowed);
};

// 覆寫「藏頭暗碼」竄改代價：和諧度 -7% 且單日超過 2 次觸發特勤局罰款 ₡20
const _v520OrigExecuteRewrite = executeRewriteWithMode;
executeRewriteWithMode = function(pkt, mode) {
  if (mode === 'covert' && pkt && pkt.type === 'rewriteable') {
    if (!consumeInk(BALANCE_CONFIG.inkCost.rewrite)) return;
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(BALANCE_CONFIG.rewards.rewriteCovertBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.max(0, state.harmony - 7); // 暗藏起義暗碼導致官方和諧度下降 -7%
    state.stats.rewrittenCount++;
    state.stats.rebelSignalsSent++;
    state.dailyRebelAssistCount = (state.dailyRebelAssistCount || 0) + 1;
    state.yesterdayReport.rebelSignaled = true;

    triggerScreenShake();
    triggerStampArm('藏頭暗碼 // 和諧 -7%', 'var(--crt-warn)');
    playMechanicalStampSound(true);

    if (!state.isTutorial && state.dailyRebelAssistCount > 2) {
      const traceFine = 20;
      state.credits = Math.max(0, state.credits - traceFine);
      state.dailyAuditPenalties.push({
        reason: '通稿出現異常藏頭密文（特勤局訊號追蹤罰金）',
        amount: traceFine
      });
      showToast(`🚨 嵌入【藏頭暗碼】成功（起義 +1），但和諧 -7% 且遭特勤局追罰 -₡${traceFine}！`, 'danger');
    } else {
      showToast(`✊ 已嵌入【藏頭暗碼】！賞金 +₡${reward}（起義信號 +1，但和諧指數 -7%）`, 'warn');
    }

    removePacket(pkt.uid);
    updateDashboardUI();
    if (state.isTutorial && state.tutStep === 4) {
      setupTutorialStep(5);
    }
    return;
  }
  _v520OrigExecuteRewrite(pkt, mode);
};

// 覆寫冷酷塗銷道德求助封包的代價：賺取賞金但親人心理受創（健康 -6%）
const _v520OrigHandlePurge = handlePurgeAction;
handlePurgeAction = function() {
  const pkt = getSelectedPacket();
  if (pkt && pkt.type === 'moral_dilemma' && (!pkt.armorHp || pkt.armorHp <= 1)) {
    if (!consumeInk(BALANCE_CONFIG.inkCost.purge)) return;
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round((BALANCE_CONFIG.rewards.purgeMoralBase + 4) * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 4);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.purgedCount++;

    // 親人心理受創代價
    state.family.sisHealth = Math.max(5, state.family.sisHealth - 6);
    if (pkt.moralPurgeLog) recordKeyDecision(pkt.moralPurgeLog + '（妹妹小語得知悲劇後夜裡噩夢驚醒，健康 -6%）。');
    triggerScreenShake();
    triggerStampArm(`冷酷塗銷 // +₡${reward}`, 'var(--crt-primary)');
    playMechanicalStampSound(true);
    showToast(`✖ 已塗銷求助訊息並領取忠誠獎金 +₡${reward}（和諧 +4%，但小語心理受創健康 -6%）`, 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }
  _v520OrigHandlePurge();
};

// 5. 夜間結算：顯示每日稽核罰單明細 ＋ 若曾親手逮捕起義軍則永久封鎖秘密資助通道
const _v520OrigEndShift = endShiftAndOpenNightShop;
endShiftAndOpenNightShop = function() {
  _v520OrigEndShift();

  // 顯示當日督察處／特勤局稽核罰單明細
  const penaltyBox = document.getElementById('night-audit-penalties');
  if (penaltyBox) {
    if (state.dailyAuditPenalties && state.dailyAuditPenalties.length > 0) {
      const totalFine = state.dailyAuditPenalties.reduce((acc, item) => acc + item.amount, 0);
      const rows = state.dailyAuditPenalties.map(it => `<div>• ${it.reason}：<strong>-₡${it.amount}</strong></div>`).join('');
      penaltyBox.innerHTML = `
        <div style="color:var(--crt-danger); font-weight:bold; margin-bottom:2px;">🚨 真理部督察處・今日違規稽核罰單（已自帳戶扣除 ₡${totalFine}）</div>
        ${rows}
      `;
      penaltyBox.classList.remove('hidden');
    } else {
      penaltyBox.classList.add('hidden');
    }
  }

  // 陣營信任熔斷：若曾經抓捕過起義聯絡員，鎖死夜間秘密資助反抗軍通道
  const rebelBox = document.getElementById('rebel-funding-box');
  const fundBtn = document.getElementById('btn-fund-rebellion');
  if (rebelBox && !rebelBox.classList.contains('hidden') && (state.arrestedRebelCount || 0) >= 1) {
    if (fundBtn) {
      fundBtn.disabled = true;
      fundBtn.className = 'crt-btn crt-btn-danger';
      fundBtn.textContent = `🚫 聯絡頻段已遭反抗軍永久拉黑（你曾親手逮捕 ${state.arrestedRebelCount} 名起義成員）`;
    }
  }

  // 重置單日統計供隔日使用
  state.dailyRebelAssistCount = 0;
  state.dailyAuditPenalties = [];
};

// 6. 第 7 日終局清算：若逮捕過多名起義軍卻又靠其他途徑湊滿起義信號，總攻前夕觸發「地下法庭清算」改判鐵幕清洗
const _v520OrigProceedNext = proceedToNextDay;
proceedToNextDay = function() {
  if (!state.devLockedEndingKey && state.day >= 7 && state.credits >= GAME_CONFIG.dailyRent) {
    const E = BALANCE_CONFIG.endings;
    if (state.stats.rebelSignalsSent >= E.rebellionMinSignals && (state.arrestedRebelCount || 0) >= 2) {
      state.credits -= GAME_CONFIG.dailyRent;
      recordKeyDecision('第 7 日午夜起義軍攻入監視塔時，地下法庭翻出你親手逮捕起義烈士的檔案，判定你為雙重叛徒！');
      showDay7MidnightTransition(
        '⚖️ 第七日午夜 23:58 // 地下革命法庭清算',
        `起義軍確實攻破了外圍防線，但地下情報處從檔案室搜出了你親手簽發逮捕令抓捕 ${state.arrestedRebelCount} 名起義同夥的鐵證！全城廣播隨即宣讀了對你的叛徒審判令……`,
        'harmony_zero'
      );
      return;
    }
  }
  _v520OrigProceedNext();
};

// 7. 綁定教學「↻ 重試本步」按鈕
document.addEventListener('DOMContentLoaded', () => {
  const retryBtn = document.getElementById('btn-retry-tut-step');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (state.isTutorial && state.tutStep >= 1) {
        setupTutorialStep(state.tutStep, false);
        showToast(`↻ 已重新發送第 ${state.tutStep}/6 步教學封包！`);
      }
    });
  }
});


// ============================================================================
// v5.30 高顯眼度教練指令卡、封包貼身浮標與第 6 步放行按鈕解鎖強化
// ============================================================================
function attachTutorialInlineCallout(pkt, labelText) {
  if (!pkt || !pkt.el) return;
  const old = pkt.el.querySelector('.tut-inline-callout');
  if (old) old.remove();
  const tag = document.createElement('div');
  tag.className = 'tut-inline-callout';
  tag.textContent = labelText;
  pkt.el.insertBefore(tag, pkt.el.firstChild);
}

const _v530OrigSetupTutorialStep = setupTutorialStep;
setupTutorialStep = function(step, subPhase = false) {
  _v530OrigSetupTutorialStep(step, subPhase);

  const banner = document.getElementById('tutorial-hud-banner');
  const badgeEl = document.getElementById('tut-step-badge');
  const titleEl = document.getElementById('tut-step-title');
  const descEl = document.getElementById('tut-step-desc');
  const wsEl = document.getElementById('game-workstation');

  if (wsEl) wsEl.classList.add('tut-focus-active');

  if (banner) {
    banner.classList.remove('step-updated', 'step-cleared');
    void banner.offsetWidth;
    banner.classList.add('step-updated');
  }

  const stepNames = {
    1: '識別暗號與塗銷刪除',
    2: '識破冒牌高官並逮捕',
    3: 'HEX 十六進位暗碼透視',
    4: '雙模態竄改通稿',
    5: '高噪點圖檔降噪取證',
    6: '道德抉擇與放行考核'
  };

  if (badgeEl) badgeEl.textContent = `🎯 訓練任務 ${step}/6`;
  if (titleEl) titleEl.textContent = stepNames[step] || '實機操作訓練';

  const pkt = state.packets[0];
  if (pkt) {
    const callouts = {
      1: subPhase ? '⚡ 已鎖定違禁封包 → 請按下方【[4] ✖ 塗銷刪除】' : '👇 第一步：請先點擊此封包選中它',
      2: subPhase ? '🚨 已查出假高官 IP → 請按【[3] 🚨 簽發逮捕】' : '🔍 高官禁刪！請按下方【[1] 🔍 核查卷宗】',
      3: subPhase ? '💣 已還原爆破暗碼 → 請按【[4] ✖ 塗銷刪除】' : '👉 請在右側「檔案核查器」把透視滑桿拉至 80% 以上',
      4: subPhase ? '✍️ 請在右側編輯器點選「忠誠潤飾」或「藏頭暗碼」' : '✎ 請按下方【[2] ✎ 竄改通稿】開啟雙模態編輯器',
      5: subPhase ? '📸 影像還原為抗議標語 → 請按【[3] 🚨 簽發逮捕】' : '👉 請在右側「檔案核查器」把降噪滑桿拉至 80% 以上',
      6: '⚖️ 市民求助封包 → 請按核查器右上角【[Enter] ✔ 放行】'
    };
    attachTutorialInlineCallout(pkt, callouts[step] || '👇 請依上方教練指令操作');
  }

  // 確保第 6 步「放行」按鈕絕對可點擊並加上聚光燈
  if (step === 6) {
    const allowBtn = document.getElementById('btn-fixed-quick-allow');
    if (allowBtn) {
      allowBtn.disabled = false;
      allowBtn.classList.add('tut-spotlight');
    }
    if (descEl) {
      descEl.innerHTML = '最後一步：這是【⚖️ 道德抉擇】求助封包！請點擊檔案核查器右上角發光的 <strong>【[Enter] ✔ 放行】</strong>（或直接按鍵盤 <strong>Enter</strong>）完成畢業考核！';
    }
  }
};

const _v530OrigCompleteTutorial = completeTutorial;
completeTutorial = function() {
  const wsEl = document.getElementById('game-workstation');
  if (wsEl) wsEl.classList.remove('tut-focus-active');
  _v530OrigCompleteTutorial();
};


// ============================================================================
// v5.33 九大結局專屬「前一晚（第 7 日夜）＋ 終局前夕過渡」差異化視覺與動態窗景
// ============================================================================
const FINAL_EVE_PRESETS = {
  harmony_zero: {
    title: '🚨 第七日午夜 23:58 // 內務部肅清令已簽發',
    desc: '樓下傳來沉重的軍靴聲與裝甲車引擎低鳴，紅藍警燈透過結霜的窗縫映在牆上——你的審查紀錄已觸發最高級別紀律肅清！',
    windowMood: 'siren',
    note: '🚨 門外走廊傳來急促的敲門與拉栓聲，母親緊緊抱住小語縮在牆角……'
  },
  family_perished: {
    title: '🕯️ 第七日午夜 23:58 // 國宅 404B 爐火熄滅',
    desc: '零下十八度的寒風灌進屋內，壁爐裡最後一點餘燼徹底冷卻。床頭的生命體徵監測儀發出一聲長鳴，再無起伏……',
    windowMood: 'frost_dead',
    note: '❄️ 窗玻璃結滿厚厚的冰花，屋裡安靜得只剩風雪拍打鐵皮的聲音。'
  },
  rebellion_victory: {
    title: '🔥 第七日午夜 23:58 // 全城鐘樓三響齊鳴',
    desc: '你暗中放出的火種訊號已點燃整座工業區！遠處無線電塔冒出沖天火光，街頭傳來無數市民敲擊鐵鍋與高唱自由之歌的回聲！',
    windowMood: 'rebellion_fire',
    note: '🔥 窗外夜空被起義的信號彈映得通紅，小語趴在窗邊驚喜地指著遠方的火光！'
  },
  loyal_director: {
    title: '👁️ 第七日午夜 23:58 // 第一區黑色專車抵達',
    desc: '零受賄、零放水、近乎完美的和諧指標。真理部部長的防彈轎車停在了國宅樓下，中央監視塔的最高權限正等待你親手接管。',
    windowMood: 'panopticon_gold',
    note: '🎖️ 內務部禮賓官已在樓下候命，母親替你撫平了制服領口上的每一道皺摺。'
  },
  winter_survivor: {
    title: '🌑 第七日午夜 23:58 // 暴風雪漸歇',
    desc: '你吹熄了油燈，替母親與小語掖好被角。窗外的探照燈依舊在雪地上緩慢掃過，但你們終究一起熬過了這個最冷的冬天。',
    windowMood: 'warm_hearth',
    note: '🕯️ 壁爐裡還留著一絲暖意，小語在睡夢中安穩地翻了個身。'
  },
  black_gold_tycoon: {
    title: '🚢 第七日午夜 23:58 // 極北九號碼頭加密電報',
    desc: '審計科已經盯上了你的異常資金，但帳戶裡鉅額的黑金足以買通破冰船船長。十分鐘後，走私船將在濃霧中鳴笛啟航……',
    windowMood: 'harbor_fog',
    note: '💼 兩只裝滿不記名金券與船票的皮箱已經鎖好，靜靜放在玄關門邊。'
  },
  double_agent_ghost: {
    title: '🕵️ 第七日午夜 23:58 // 雙重加密頻道同步震動',
    desc: '桌上同時擺著真理部的特級晉升密函，以及反抗軍送來的鐘樓密碼本。你在兩股勢力的刀鋒上走完了七天，現在是收網的時刻了。',
    windowMood: 'dual_cipher',
    note: '🎭 終端機螢幕上綠色與琥珀色兩道加密游標同時閃爍，等待最後指令。'
  },
  truth_martyr: {
    title: '📡 第七日午夜 23:58 // 《晨星報》底片載入廣播塔',
    desc: '防爆門外已經響起特警切割鎖芯的電鋸火花，你將父親留下的大饑荒底片推入全頻段發射槽——真相即將在十秒後響徹全城！',
    windowMood: 'broadcast_spark',
    note: '⚡ 整棟樓的燈光隨著發射機滿載運轉而劇烈閃爍，空氣中瀰漫著臭氧味。'
  },
  silent_watchman: {
    title: '❄️ 第七日午夜 23:58 // 紀律委員會調職封條',
    desc: '你七天內未曾簽發過一張逮捕令，屢次放行苦難市民的紀錄終究沒能逃過高層眼睛。一紙極北氣象觀測站的流放令從門縫塞了進來……',
    windowMood: 'aurora_train',
    note: '🚂 遠處傳來開往極北冰原的夜班列車汽笛聲，行囊裡只裝著全家福與舊圍巾。'
  }
};

function resolveDay7EndingKey() {
  if (state.devLockedEndingKey) return state.devLockedEndingKey;
  if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) return 'family_perished';
  if (state.harmony <= 0) return 'harmony_zero';
  const E = BALANCE_CONFIG.endings;
  if (state.totalBribesTaken >= E.blackGoldMinBribes) {
    return state.credits >= E.blackGoldMinCredits ? 'black_gold_tycoon' : 'harmony_zero';
  }
  if (state.harmony >= E.doubleAgentMinHarmony && state.stats.rebelSignalsSent >= E.doubleAgentMinSignals) {
    return 'double_agent_ghost';
  }
  if (state.stats.rebelSignalsSent >= E.rebellionMinSignals) {
    if ((state.arrestedRebelCount || 0) >= 2) return 'harmony_zero';
    return 'rebellion_victory';
  }
  if (state.harmony >= E.loyalMinHarmony && state.totalBribesTaken === 0 && state.stats.rebelSignalsSent === 0) {
    return 'loyal_director';
  }
  if (state.totalArrestedAllDays === 0 && state.moralAllowedCount >= E.silentMinMoralAllowed &&
      state.harmony >= E.silentMinHarmony && state.harmony <= E.silentMaxHarmony) {
    return 'silent_watchman';
  }
  return 'winter_survivor';
}

function applyNightEndingAtmosphere(endingKey) {
  const nightScreen = document.getElementById('night-shop-screen');
  if (!nightScreen) return;
  nightScreen.className = nightScreen.className.replace(/\beve-mood-[a-z_]+\b/g, '').trim();
  if (!endingKey) return;
  const cfg = FINAL_EVE_PRESETS[endingKey] || FINAL_EVE_PRESETS.winter_survivor;
  nightScreen.classList.add(`eve-mood-${cfg.windowMood}`);
  const noteEl = document.getElementById('family-status-note');
  if (noteEl && state.day >= 7) {
    noteEl.innerHTML = `<span style="color:var(--crt-warn); font-weight:bold;">${cfg.note}</span>`;
  }
}

const _v533OrigUpdateNightShopUI = updateNightShopUI;
updateNightShopUI = function() {
  _v533OrigUpdateNightShopUI();
  if (state.day >= 7) {
    const projected = resolveDay7EndingKey();
    applyNightEndingAtmosphere(projected);
    const titleEl = document.getElementById('night-summary-title');
    const meta = ENDING_ARCHIVE_META.find(m => m.key === projected);
    if (titleEl && meta) {
      titleEl.textContent = `🌙 第 7 日終夜結算 // 命運傾向：【${meta.name}】`;
    }
  } else {
    applyNightEndingAtmosphere(null);
  }
};

const _v533OrigShowDay7MidnightTransition = showDay7MidnightTransition;
showDay7MidnightTransition = function(title, desc, targetEnding) {
  const cfg = FINAL_EVE_PRESETS[targetEnding] || {};
  const finalTitle = cfg.title || title;
  const finalDesc = cfg.desc || desc;
  _v533OrigShowDay7MidnightTransition(finalTitle, finalDesc, targetEnding);
  const dayLabel = document.getElementById('press-day-label');
  const meta = ENDING_ARCHIVE_META.find(m => m.key === targetEnding);
  if (dayLabel && meta) {
    dayLabel.textContent = `⏳ FINAL EVE // 終局前夕過渡 [${meta.num}. ${meta.name}]`;
  }
};

renderNightWindowCanvas = function() {
  const cvs = document.getElementById('night-window-canvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const w = cvs.width, h = cvs.height;
  const t = performance.now() * 0.001;
  const endingKey = state.day >= 7 ? resolveDay7EndingKey() : null;
  const mood = endingKey && FINAL_EVE_PRESETS[endingKey]
    ? FINAL_EVE_PRESETS[endingKey].windowMood
    : (state.family && state.family.coalBought ? 'warm_hearth' : 'cold_snow');

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 遠景城市建築剪影
  ctx.fillStyle = '#04140a';
  ctx.fillRect(6, h * 0.56, 18, h * 0.38);
  ctx.fillRect(28, h * 0.42, 22, h * 0.52);
  ctx.fillRect(54, h * 0.50, 20, h * 0.44);
  ctx.fillRect(78, h * 0.60, 18, h * 0.34);

  if (mood === 'siren') {
    const redPhase = Math.sin(t * 9.5) > 0;
    const grad = ctx.createRadialGradient(w * 0.3, h * 0.72, 2, w * 0.5, h * 0.5, 58);
    grad.addColorStop(0, redPhase ? 'rgba(255, 45, 45, 0.78)' : 'rgba(60, 145, 255, 0.68)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(4, 4, w - 8, h - 8);
  } else if (mood === 'rebellion_fire' || mood === 'broadcast_spark') {
    const flicker = 0.65 + Math.sin(t * 7.8) * 0.25;
    const grad = ctx.createLinearGradient(0, h, 0, 8);
    grad.addColorStop(0, `rgba(255, 110, 20, ${flicker})`);
    grad.addColorStop(0.6, 'rgba(255, 204, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#ffcc00';
    for (let i = 0; i < 14; i++) {
      const ex = (i * 17 + Math.sin(t * 2 + i) * 8) % (w - 10) + 5;
      const ey = h - ((t * 30 + i * 19) % (h - 10));
      ctx.fillRect(ex, ey, 1.8, 1.8);
    }
  } else if (mood === 'aurora_train') {
    ctx.strokeStyle = 'rgba(78, 245, 200, 0.7)';
    ctx.lineWidth = 2;
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      for (let x = 6; x < w - 6; x += 6) {
        const y = 16 + wave * 9 + Math.sin(x * 0.08 + t * 2.6 + wave) * 4;
        x === 6 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (mood === 'harbor_fog' || mood === 'dual_cipher') {
    const beamX = w * 0.5 + Math.sin(t * 1.8) * 38;
    ctx.fillStyle = mood === 'harbor_fog' ? 'rgba(255, 215, 80, 0.24)' : 'rgba(51, 255, 102, 0.24)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 12);
    ctx.lineTo(beamX - 16, h - 4);
    ctx.lineTo(beamX + 16, h - 4);
    ctx.closePath();
    ctx.fill();
  } else if (mood === 'warm_hearth' || mood === 'panopticon_gold') {
    const flicker = 0.74 + Math.sin(t * 3.1) * 0.16;
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.72, 3, w * 0.5, h * 0.62, 52);
    grad.addColorStop(0, `rgba(255, 195, 70, ${flicker})`);
    grad.addColorStop(1, 'rgba(255, 90, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(5, 5, w - 10, h - 10);
  }

  // 飄雪粒子
  ctx.fillStyle = mood === 'frost_dead' ? 'rgba(190, 235, 255, 0.85)' : 'rgba(180, 255, 200, 0.45)';
  for (let s = 0; s < 16; s++) {
    const sx = (s * 13 + t * (10 + (s % 3) * 5)) % (w - 8) + 4;
    const sy = (s * 19 + t * (14 + (s % 2) * 8)) % (h - 8) + 4;
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }

  // 木質十字窗框
  ctx.strokeStyle = '#1b6e32';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.beginPath();
  ctx.moveTo(w / 2, 4); ctx.lineTo(w / 2, h - 4);
  ctx.moveTo(4, h / 2); ctx.lineTo(w - 4, h / 2);
  ctx.stroke();
};


// ============================================================================
// v5.40 新手教學去雜亂與手機修復 ＋ 網管終端演出 ＋ 冷戰去科幻化 ＋ 3位新人物與提前可選結局
// ============================================================================
(function initV540Upgrade() {
  // 1. 註冊 3 個新結局資料（10. 邊境擺渡人 / 11. 體制的年輕鷹犬 / 12. 南方郵電所）
  if (typeof ENDING_ARCHIVE_META !== 'undefined' && !ENDING_ARCHIVE_META.some(m => m.key === 'border_ferryman')) {
    ENDING_ARCHIVE_META.push(
      { key: 'border_ferryman', num: 'X', name: '邊境擺渡人', hint: '第5夜可選：暗助起義(信號≥3)且未抓捕反抗軍，接受老周越境接應。' },
      { key: 'young_hawk', num: 'XI', name: '體制的年輕鷹犬', hint: '第4夜可選：高和諧(≥78%)、零受賄且積極逮捕(≥2)，接受陳科長偽證招攬。' },
      { key: 'southern_post', num: 'XII', name: '南方郵電所', hint: '第5夜可選：多次道德放行(≥2)且維持基本和諧(≥45%)，接受王大姐南下調職信。' }
    );
  }

  if (typeof ENDINGS_DATA !== 'undefined') {
    ENDINGS_DATA.border_ferryman = {
      archiveHeader: '🏁 終局存檔 X // BORDER CROSSING',
      docCode: '🪪 檔案狀態 // #NA-404-771 [邊境失蹤]',
      docSubject: '對象：林默、母親、林小語 ｜ 協同人員：老周（原電信局維修工）',
      title: '結局 X：【邊境擺渡人】',
      stamp: '【越境脫離】',
      stampColor: '#66e0ff',
      mood: 'eve-mood-border_truck',
      actTitles: ['第一幕：廢棄電纜車的暗號', '第二幕：雪原鐵路維修道', '第三幕：界河彼岸的晨曦'],
      captions: [
        '第5日深夜，老周開著滿載舊電纜的電信局維修卡車停在404B樓下，用三長兩短的喇叭聲接走了你們一家。',
        '憑藉老周在電信局三十年的舊通行證與手繪邊防換崗表，卡車熄燈滑過了零下二十度的界河防線。',
        '當探照燈在身後漸漸遠去，小語在鄰國邊境小鎮的診所裡吸到了第一口暖氣，你們終於自由了。'
      ],
      body: '你在第4日放行了老周發出的紡織廠鍋爐預警，救下了數十名女工；第5日面對內務部稽查時，你寧可被扣光薪水也死守住老周的秘密。這份在寒冬裡以命相交的情義，換來了通往自由邊境的最後一張車票。',
      epilogueNotes: [
        { tag: '🚛 老周（周國棟）', text: '在鄰國邊境小鎮開了一家老式收音機修理鋪，每天清晨都會為小語留一瓶熱羊奶。' },
        { tag: '🏠 林默一家', text: '雖然失去了所有聯邦積蓄與公民檔案，但母親的風濕與小語的氣喘在妥善治療下日漸好轉。' }
      ],
      sound: () => playChord([330, 440, 554.37], 0.45, 'triangle')
    };

    ENDINGS_DATA.young_hawk = {
      archiveHeader: '🏁 終局存檔 XI // FIRST DISTRICT PROMOTION',
      docCode: '🪪 檔案狀態 // #NA-404-771 [特調處升遷]',
      docSubject: '對象：林默（内務部第三處特別審查組副組長）',
      title: '結局 XI：【體制的年輕鷹犬】',
      stamp: '【特調晉升】',
      stampColor: '#ffd700',
      mood: 'eve-mood-hawk_coat',
      actTitles: ['第一幕：鋼筆落下的重量', '第二幕：第一區暖氣公寓', '第三幕：黑色呢子大衣'],
      captions: [
        '第4日深夜，你在陳科長遞來的《晨星報》主編偽造罪證上簽下了名字，換取全家即刻遷入第一區的調令。',
        '次日清晨，母親與小語住進了恆溫供暖的中央醫院特護病房，再也不必為煤塊與噴霧發愁。',
        '你換上了與陳科長一模一樣的黑色呢子大衣，站在監視塔落地窗前俯瞰這座你親手鎖死的城市。'
      ],
      body: '你展現了令內務部欣賞的冷酷與務實。為了讓母親與妹妹活下去，你親手埋葬了昔日新聞人的良知，成為陳科長麾下最鋒利的一把刀。在這個冬天裡，你們家再也不會挨餓受凍了。',
      epilogueNotes: [
        { tag: '🧥 陳科長', text: '拍著你的肩膀笑道：「在這種時代，能活下來並保護家人的人，才配談未來。」' },
        { tag: '📰 昔日《晨星報》', text: '隨著主編的「認罪書」見報，城裡最後一家獨立報社徹底成為歷史塵埃。' }
      ],
      sound: () => playChord([220, 277.18, 329.63], 0.45, 'sawtooth')
    };

    ENDINGS_DATA.southern_post = {
      archiveHeader: '🏁 終局存檔 XII // SOUTHERN TOWNSHIP POST',
      docCode: '🪪 檔案狀態 // #NA-404-771 [平調離任]',
      docSubject: '對象：林默（南溪鎮郵電所分揀員） ｜ 擔保人：王大姐',
      title: '結局 XII：【南方郵電所】',
      stamp: '【平調南下】',
      stampColor: '#7dff9b',
      mood: 'eve-mood-south_train',
      actTitles: ['第一幕：門縫裡的調職信', '第二幕：開往產糧區的慢車', '第三幕：沒有審查機的春天'],
      captions: [
        '第5日下班後，王大姐把南方鄉鎮郵電所的平調介紹信與三張火車票塞進了404B門縫。',
        '你兩次冒險銷毀對她的舉報、替她掩蓋多領兩罐奶粉的帳目，而她也用最後的人脈替你鋪好了退路。',
        '三天後，你們在南方溫暖濕潤的小鎮郵局分揀家書，小語在院子裡追逐著久違的陽光。'
      ],
      body: '你沒有成為英雄，也沒有成為權貴，只是在力所能及的範圍內護住了樓下那對孤兒寡母。善意在寒冬裡悄然流轉，最終帶著你們一家離開了這座令人窒息的監視之城。',
      epilogueNotes: [
        { tag: '✉️ 王大姐與孩子', text: '隨後也帶著孩子南下投奔親戚，兩家人逢年過節總會聚在一起包餃子。' },
        { tag: '📮 404B 的燈火', text: '那盞在寒夜裡亮了五天的舊檯燈，被你們一路帶到了南方小鎮的窗台上。' }
      ],
      sound: () => playChord([392, 493.88, 587.33], 0.45, 'sine')
    };
  }

  if (typeof VERDICT_CONFIGS !== 'undefined') {
    VERDICT_CONFIGS.border_ferryman = {
      sender: '發訊源：老周的舊維修卡車 // 界河暗道',
      channel: '[加密短波・越境接應]',
      body: '老周已發動卡車在國宅後巷等候，通行證與防寒毯已備妥。轉動黃銅鑰匙蓋下離職鋼印，立即出發。',
      meta: '路線：第404號機房暗道 ➔ 北境鐵路維修橋',
      btnStyle: 'crt-btn-solid',
      btnMain: '蓋下離職鋼印：連夜隨老周越境',
      btnSub: '長按確認放棄公民身分並離境',
      hasStep1: false
    };
    VERDICT_CONFIGS.young_hawk = {
      sender: '發訊源：內務部第三處 // 陳科長辦公室',
      channel: '[機密特調・第一區通行證]',
      body: '《晨星報》主編罪證已擬妥，第一區幹部住宅與中央醫院床位已為林默家屬保留。蓋印即刻生效。',
      meta: '晉升職務：內務部特別審查組副組長',
      btnStyle: 'crt-btn-warn',
      btnMain: '蓋下特調鋼印：簽署罪證並赴任',
      btnSub: '長按確認接受第一區調職令',
      hasStep1: false
    };
    VERDICT_CONFIGS.southern_post = {
      sender: '發訊源：城南鐵路客運站 // 402B王大姐',
      channel: '[平調介紹信・南下慢車]',
      body: '開往南方產糧區鄉鎮郵電所的列車即將檢票，母親與小語已安全上車。蓋印註銷404號工位權限。',
      meta: '新任職位：南溪鎮郵電所普通分揀員',
      btnStyle: 'crt-btn-solid',
      btnMain: '蓋下平調鋼印：搭車前往南方小鎮',
      btnSub: '長按確認調離中央監視塔',
      hasStep1: false
    };
  }

  // 2. 修復手機端新手教學封包位置（依據容器實際高度置中，絕不被底部切斷）
  spawnTutorialCenteredPacket = function(tpl) {
    state.packets = [];
    const container = document.getElementById('stream-container');
    if (container) container.innerHTML = '';
    const containerH = container ? container.clientHeight : 180;
    const safeY = Math.max(26, Math.min(115, Math.floor((containerH - 94) / 2)));
    spawnPacket(tpl, safeY);
    if (state.packets.length > 0) {
      const p = state.packets[0];
      if (p.el) {
        p.el.classList.add('tut-packet-highlight');
        requestAnimationFrame(() => {
          if (!p.el || !container) return;
          const maxTop = Math.max(24, container.clientHeight - p.el.offsetHeight - 4);
          if (p.y > maxTop) {
            p.y = maxTop;
            p.el.style.top = `${p.y}px`;
          }
        });
      }
      return p;
    }
    return null;
  };

  // 3. 網管終端數位路由覆寫演出（取代實體蓋章）
  const _origTriggerStamp = window.triggerStampArm;
  window.triggerStampArm = function(labelText, colorVar = 'var(--crt-danger)') {
    const netLabel = labelText
      .replace('塗銷存檔', '封包塗黑 [REDACTED]')
      .replace('冷酷塗銷', '封包塗黑 [REDACTED]')
      .replace('誤刪良民', '路由誤殺 [404 DROP]')
      .replace('逮捕令執行', 'IP追蹤鎖定 [TRACE_LOCK]')
      .replace('誤捕良民', '誤鎖民用IP [ERR_TRACE]')
      .replace('忠誠潤飾', '通稿覆寫 [200 OK]');
    _origTriggerStamp(netLabel, colorVar);

    const sel = state.packets.find(p => p.uid === state.selectedPacketId);
    if (sel && sel.el) {
      if (labelText.includes('塗銷') || labelText.includes('誤刪')) {
        sel.el.classList.add('netadmin-redacting');
        const bodyEl = sel.el.querySelector('.packet-body-text');
        if (bodyEl) bodyEl.textContent = '████████████████████████████ [DATA_PURGED]';
      } else if (labelText.includes('逮捕')) {
        sel.el.classList.add('netadmin-trace-lock');
      }
    }
  };

  // 4. 擴充 DEV 前一夜預覽支援 12 結局
  if (typeof FINAL_EVE_PRESETS !== 'undefined') {
    FINAL_EVE_PRESETS.border_ferryman = {
      title: '🚛 第五日深夜 23:40 // 國宅後巷的舊維修卡車',
      desc: '老周已熄火停在後巷雪地裡，手持電信局舊通行證與邊防換崗表，隨時準備帶你們全家穿越界河。',
      windowMood: 'border_truck',
      note: '🚛 窗外後巷閃過三長兩短的手電筒暗號——那是老周的接應信號！'
    };
    FINAL_EVE_PRESETS.young_hawk = {
      title: '✒️ 第四日深夜 23:30 // 內務部特調處委任狀',
      desc: '陳科長將鋼筆與《晨星報》主編的偽造認罪書推到你面前，第一區幹部住宅的鑰匙就在一旁。',
      windowMood: 'hawk_coat',
      note: '🧥 桌上放著一盒第一區特供白麵包與進口氣喘噴霧，只差你落筆簽字。'
    };
    FINAL_EVE_PRESETS.southern_post = {
      title: '🎫 第五日深夜 23:20 // 南方鄉鎮郵電所平調信',
      desc: '王大姐託人辦妥了南方產糧區郵電所的調職手續與三張火車票，明早就能離開這座冰冷的監視之城。',
      windowMood: 'south_train',
      note: '🎫 母親已經把舊毛毯與小語的噴霧裝進了帆布包，靜靜等著你的決定。'
    };
  }

  // 5. 提前結局雙選項抉擇視窗（允許玩家自主選擇「立即觸發結局」或「婉拒並繼續遊戲」）
  function showOptionalEarlyEndingChoice({ headerTag, title, desc, acceptLabel, declineLabel, endingKey, onDecline }) {
    const overlay = document.getElementById('morning-press-overlay');
    const dayLabel = document.getElementById('press-day-label');
    const mainEl = document.getElementById('press-headline-main');
    const subEl = document.getElementById('press-headline-sub');
    const defaultBtn = document.getElementById('btn-dismiss-press');
    if (!overlay || !defaultBtn) return;

    dayLabel.textContent = headerTag;
    mainEl.textContent = title;
    subEl.innerHTML = `${desc}<div style="margin-top:8px; color:var(--crt-warn); font-size:0.72rem;">※ 提示：選擇第一項將立即進入該人物專屬結局；若想挑戰第 7 日主線結局，可選擇婉拒並繼續執勤。</div>`;
    defaultBtn.classList.add('hidden');

    const box = defaultBtn.parentElement;
    const oldRow = document.getElementById('early-ending-choice-row');
    if (oldRow) oldRow.remove();

    const choiceRow = document.createElement('div');
    choiceRow.id = 'early-ending-choice-row';
    choiceRow.style.cssText = 'display:flex; flex-direction:column; gap:6px; margin-top:6px;';

    const btnAccept = document.createElement('button');
    btnAccept.className = 'crt-btn crt-btn-solid';
    btnAccept.style.cssText = 'padding:8px 10px; font-size:0.78rem; text-align:left;';
    btnAccept.textContent = acceptLabel;

    const btnDecline = document.createElement('button');
    btnDecline.className = 'crt-btn crt-btn-warn';
    btnDecline.style.cssText = 'padding:7px 10px; font-size:0.76rem; text-align:left;';
    btnDecline.textContent = declineLabel;

    const cleanup = () => {
      choiceRow.remove();
      defaultBtn.classList.remove('hidden');
      overlay.classList.add('hidden');
    };

    btnAccept.onclick = () => {
      cleanup();
      recordKeyDecision(`接受了關鍵人物的提議，提前迎來【${ENDINGS_DATA[endingKey]?.title || endingKey}】。`);
      showDay7MidnightTransition(title, desc, endingKey);
    };

    btnDecline.onclick = () => {
      cleanup();
      if (onDecline) onDecline();
    };

    choiceRow.appendChild(btnAccept);
    choiceRow.appendChild(btnDecline);
    box.appendChild(choiceRow);
    overlay.classList.remove('hidden');
    playChord([330, 392], 0.25, 'triangle');
  }

  // 6. 在第 4 夜與第 5 夜結算開啟時，依玩家表現觸發陳科長、老周、王大姐的提前結局抉擇
  const _v540OrigEndShift = endShiftAndOpenNightShop;
  endShiftAndOpenNightShop = function() {
    _v540OrigEndShift();
    if (state.devLockedEndingKey) return;

    // 第 4 天夜：陳科長招攬（條件：和諧度 >= 78 且 0 受賄 且 累計逮捕 >= 2）
    if (state.day === 4 && !state.v540ChenTriggered && state.harmony >= 78 && state.totalBribesTaken === 0 && state.totalArrestedAllDays >= 2) {
      state.v540ChenTriggered = true;
      setTimeout(() => {
        showOptionalEarlyEndingChoice({
          headerTag: '🧥 第 4 日深夜 // 內務部第三處特別督察來訪',
          title: '陳科長帶來了第一區調職令與一份偽造罪證',
          desc: '戴金絲眼鏡的陳科長將一盒進口白麵包與小語的特效藥放在桌上：「林默，你在終端前的鐵面無私我們都看在眼裡。只要在這份《晨星報》主編的認罪書上簽字，明天一早專車就接你們全家搬進第一區幹部樓。」',
          acceptLabel: '✒️ 簽字接受調職（立即觸發結局 XI：【體制的年輕鷹犬】）',
          declineLabel: '🔥 推回鋼筆婉拒：「我只做本分審查，不簽偽證」（繼續第 5 日執勤）',
          endingKey: 'young_hawk',
          onDecline: () => {
            state.harmony = Math.max(0, state.harmony - 4);
            recordKeyDecision('第 4 夜婉拒了陳科長的偽造罪證招攬，選擇繼續留在 404 號工位。');
            updateNightShopUI();
            showToast('🛡️ 你婉拒了陳科長的招攬（和諧度 -4%），繼續堅守本心。', 'warn');
          }
        });
      }, 450);
      return;
    }

    // 第 5 天夜：老周偷渡接應（條件：起義信號 >= 3 且 未抓捕過反抗軍）
    if (state.day === 5 && !state.v540ZhouTriggered && state.stats.rebelSignalsSent >= 3 && (state.arrestedRebelCount || 0) === 0) {
      state.v540ZhouTriggered = true;
      setTimeout(() => {
        showOptionalEarlyEndingChoice({
          headerTag: '🚛 第 5 日深夜 // 機房老技術員老周的秘密接應',
          title: '老周開著電信局舊維修卡車停在了國宅後巷',
          desc: '患有塵肺病的老周壓低帽簷敲開了 404B 的門：「林默，內務部已經開始清查這幾天的異常放行紀錄了。我手裡有電信局的舊通行證和邊境鐵路維修暗道圖，今晚就能帶你和阿姨、小語穿過界河！」',
          acceptLabel: '🚛 連夜收拾行囊跟老周走（立即觸發結局 X：【邊境擺渡人】）',
          declineLabel: '🤝 婉拒好意：「這座城還需要有人守住電報線」（收下 +₡25 繼續遊戲）',
          endingKey: 'border_ferryman',
          onDecline: () => {
            state.credits += 25;
            recordKeyDecision('第 5 夜婉拒了老周的越境接應，收下他留下的 ₡25 繼續留守。');
            updateNightShopUI();
            showToast('🤝 老周嘆了口氣，塞給你 ₡25 應急現金後獨自駕車離去。');
          }
        });
      }, 450);
      return;
    }

    // 第 5 天夜：王大姐南方調職信（條件：道德放行 >= 2 且 和諧度 >= 45）
    if (state.day === 5 && !state.v540WangTriggered && state.moralAllowedCount >= 2 && state.harmony >= 45) {
      state.v540WangTriggered = true;
      setTimeout(() => {
        showOptionalEarlyEndingChoice({
          headerTag: '🎫 第 5 日深夜 // 國宅 402B 鄰居王大姐的報恩',
          title: '門縫裡塞進了一封南方鄉鎮郵電所平調介紹信',
          desc: '樓下配給站會計王大姐紅著眼眶站在門外：「多虧你前幾天放過那些苦命人、也替我們家遮掩了奶粉帳目。我託亡夫在南方產糧區的老戰友辦了平調手續與三張火車票，那裡沒有寒冬也沒有審查機，快帶小語走吧！」',
          acceptLabel: '🎫 收下車票連夜南下（立即觸發結局 XII：【南方郵電所】）',
          declineLabel: '✉️ 退還車票：「這張票留給妳和孩子吧」（收下糧票體力 +20% 繼續遊戲）',
          endingKey: 'southern_post',
          onDecline: () => {
            state.family.foodLevel = Math.min(100, state.family.foodLevel + 20);
            recordKeyDecision('第 5 夜將南下車票讓給了王大姐孤兒寡母，收下她留下的罐頭繼續撐過寒冬。');
            updateNightShopUI();
            showToast('🥫 王大姐含淚收下車票，留下了家裡的罐頭與糧票（全家體力 +20%）。');
          }
        });
      }, 450);
    }
  };

  updateArchiveBadges();
})();


// ============================================================================
// v5.50 全 12 結局群像後日談擴充 ＋ 12 結局專屬指紋儀式 ＋ 12 結局三幕電影重繪
// ============================================================================
(function initV550EndingsOverhaul() {
  if (typeof ENDINGS_DATA === 'undefined' || typeof VERDICT_CONFIGS === 'undefined') return;

  // --------------------------------------------------------------------------
  // 1. 擴充全部 12 個結局的深度群像後日談（每結局 5 張交織命運卡片）
  // --------------------------------------------------------------------------
  const EXPANDED_EPILOGUES = {
    harmony_zero: [
      { tag: '⛓️ 林默（#NA-404-771）', text: '被判處「反和諧煽動罪」終身苦役，押往極北第七號瀝青礦區，終生不得接觸任何紙筆與電報設備。' },
      { tag: '🏠 母親與妹妹小語', text: '國宅 404B 的配給卡當晚即遭凍結，鄰居王大姐冒險將她們藏進地下鍋爐房，靠偷省下來的配給粥勉強度過最冷的臘月。' },
      { tag: '🧥 陳科長（內務部第三處）', text: '親自簽發了對你的逮捕令，並在次日晨會上將你的工位作為「審查員失職的典型反面教材」通報全塔。' },
      { tag: '🚛 老周（電信局維修工）', text: '聽聞你被押走的消息後連夜銷毀了所有地下聯絡線，帶著你的舊工作證消失在北境雪原的貨運列車上。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '僅僅過了六小時，一名剛從警校畢業的年輕審查員便坐上了你的椅子，螢幕上閃爍著全新的「和諧指數 100%」。' }
    ],
    family_perished: [
      { tag: '🕯️ 國宅 404B 室', text: '母親在彌留之際仍緊握著小語冰冷的手，桌上那張還沒來得及兌換的半價氣喘藥券，被寒風吹落在結霜的地板上。' },
      { tag: '👤 林默的餘生', text: '你沒有逃跑，也沒有反抗，只是每天準時走進監視塔按部就班地蓋章；同僚說你的眼神像一台早已燒壞顯像管的舊螢幕。' },
      { tag: '✉️ 鄰居王大姐', text: '自責沒能早點發現 404B 的異常，她悄悄替母女倆縫製了兩件乾淨的棉襖，並在城郊無名墓園立了一塊沒有刻字的木牌。' },
      { tag: '📰 《晨星報》舊同仁', text: '地下印刷所的夥伴曾試圖聯絡你，但看到你行屍走肉般的模樣後，最終選擇默默替你點亮了一盞守夜的白蠟燭。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查零失誤率成為了全塔第一，內務部為你頒發了「模範忠誠獎章」，而你把它隨手丟進了鍋爐房的灰燼裡。' }
    ],
    rebellion_victory: [
      { tag: '📻 自由新奧托里亞廣播電台', text: '你留守在主控室里，將過去七天攔截的所有黑幕檔案與起義宣言向十二個行政區循環播送了整整三天三夜。' },
      { tag: '🏠 母親與妹妹小語', text: '臨時自治委員會成立後第一時間開放了第一區醫藥倉庫，小語終於用上了足量的支氣管擴張劑，第一次在陽光下奔跑。' },
      { tag: '🚛 老周與工人糾察隊', text: '老周帶著電信局與紡織廠工人接管了中央變電站，他拍著你的肩膀大笑：「林默，這條線路這次終於通向光明了！」' },
      { tag: '🧥 陳科長的末路', text: '試圖焚燒內務部秘密檔案逃往港口時，被昔日受他迫害的《晨星報》記者當場截獲，如今正關押在曾經審訊別人的地下室裡。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '這座象徵高壓監控的終端機被搬進了市民歷史博物館，螢幕上永遠定格著你最後按下的「全頻段解密放行」指令。' }
    ],
    truth_martyr: [
      { tag: '📡 全城最後三分鐘的真相', text: '在特警破門前的一百八十秒裡，《晨星報》被查封的頭版與第一區特權配給帳本印在了全城每一台終端與街頭大螢幕上。' },
      { tag: '🏠 母親與妹妹小語', text: '暴動爆發的市民衝破了國宅封鎖線，王大姐與老周聯手護送母女倆撤往城南安全區；小語始終把你的工牌貼身收在胸口。' },
      { tag: '📰 地下火種的燎原', text: '無數印刷機在那一夜同時開動，你的名字與《晨星報》的報頭成為街頭巷尾傳唱的暗號，聯邦的謊言高牆從內部徹底崩塌。' },
      { tag: '🧥 陳科長的恐慌', text: '面對失控的全城抗議浪潮，陳科長在辦公室裡瘋狂撥打第一區求援電話，卻發現所有專線都已被憤怒的電信工人切斷。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '彈孔穿透了防爆玻璃與你的座椅，但主機硬碟裡那份無法被刪除的唯讀廣播紀錄，直到十年後仍在教材裡被反覆播放。' }
    ],
    loyal_director: [
      { tag: '🎖️ 資訊審查總局局長林默', text: '你親手設計了新一代「關鍵詞自動獵殺演算法」，讓整個城市的異議聲音在發出前 0.3 秒便被無聲抹除。' },
      { tag: '🏠 母親與妹妹小語', text: '搬進第一區恆溫別墅後，小語有了專屬私人醫生，但母親每次看著你穿著筆挺黑色制服回家時，總會默默轉過身去擦拭舊照片。' },
      { tag: '🧥 前輩陳科長', text: '既欣慰又忌憚你的狠辣手腕，半年後陳科長被「平調」至閒職養老，而你正式接管了內務部第三處的全部秘密檔案庫。' },
      { tag: '🚛 老周與王大姐', text: '在隨後的「冬末大清查」中，電信局老維修工與 402B 鄰居的名字出現在你的簽署名單上，你面無表情地蓋下了紅章。' },
      { tag: '🖥️ 中央監視塔頂層', text: '你不再需要坐在 404 號工位前逐條審查，如今整座塔樓的數百塊螢幕，都在替你一個人監視著這座沉默的城市。' }
    ],
    black_gold_tycoon: [
      { tag: '🚢 自由港的匿名富商', text: '帶著在黑市與權貴之間周旋賺來的巨額資金，你買通第九港口的破冰船船長，在暴風雪夜悄然駛離了聯邦領海。' },
      { tag: '🏠 母親與妹妹小語', text: '在氣候溫暖的南方中立港市，你買下一棟帶花園的白色洋房，小語的氣喘再也沒有發作過，母親也在院子裡種滿了山茶花。' },
      { tag: '🧥 陳科長的暴怒', text: '發現機密帳本與大筆走私保證金不翼而飛後，陳科長下達了全境海捕文書，卻對早已更換新身分的你們無可奈何。' },
      { tag: '✉️ 留給王大姐的匿名匯票', text: '臨行前你在 402B 門縫裡塞了一張足夠她們母子衣食無憂十年的不記名銀行匯票，沒有留下任何署名。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '稽核人員在你的抽屜裡只找到一枚生鏽的黃銅鑰匙和一張寫著「再見，寒冬」的空白便條紙。' }
    ],
    double_agent_ghost: [
      { tag: '👤 沒有名字的「幽靈」', text: '白天你是內務部最信任的鐵腕審查官，深夜你卻用最高權限為地下反抗軍修改通行證、提前洩漏每一次搜捕行動的座標。' },
      { tag: '🏠 母親與妹妹小語', text: '享受著中層幹部的穩定配給與暖氣供應，她們以為你只是在政府部門做著普通的文書工作，並不知道你每晚都在刀尖上行走。' },
      { tag: '🚛 老周的秘密單線聯繫', text: '全城只有老周知道「幽靈」的真實身分，每當電信局線路閃過三次微弱電流，他就知道你又替夥伴們擋下了一場滅頂之災。' },
      { tag: '🧥 陳科長的盲區', text: '陳科長始終將你視為最得力的心腹，甚至把內務部內部抓捕內鬼的專案小組也交由你全權負責。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你依然坐在這張椅子上，在系統日誌的每一行程式碼縫隙裡，繼續編織著埋葬這座高牆的倒數計時。' }
    ],
    silent_watchman: [
      { tag: '❄️ 極北第 7 號氣象觀測站', text: '因為拒絕逮捕任何無辜平民，你被流放至距離首都兩千公里的冰原哨所，每天對著極光與風速儀發送枯燥的氣象電報。' },
      { tag: '🏠 母親與妹妹小語', text: '臨行前你把所有積蓄留給了家裡，王大姐主動搬來與母親作伴照料小語；每個月的補給火車都會帶來小語畫滿太陽的信紙。' },
      { tag: '📰 那些被你放過的人', text: '你曾網開一面的落魄詩人、偷藥父親與老教師都在這場寒冬裡活了下來，他們在地下集會裡彼此傳頌著「404 號工位的善意」。' },
      { tag: '🧥 陳科長的冷笑', text: '陳科長在你的調令上批註：「軟弱的理想主義者，只配去跟冰山講道理。」但他不知道，你離開時嘴角帶著久違的笑意。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查紀錄本乾淨得令人震撼——零誤殺、零冤案，成為後來許多新進審查員私下傳閱的傳說。' }
    ],
    winter_survivor: [
      { tag: '🕯️ 國宅 404B 的平凡日常', text: '你既沒有改變世界，也沒有出賣靈魂，只是用七天的疲憊與妥協，換來了壁爐裡微弱卻真實的火光與桌上的熱湯。' },
      { tag: '🏠 母親與妹妹小語', text: '開春融雪那天，小語裹著厚圍巾走到樓下曬太陽，母親輕輕撫摸著你熬夜生出白髮的鬢角，什麼也沒說。' },
      { tag: '✉️ 鄰居王大姐', text: '兩家人依然在走廊裡互相借鹽、分擔柴火，在這個冰冷的體制縫隙裡，底層鄰里間的微溫成了彼此唯一的依靠。' },
      { tag: '🚛 老周與陳科長', text: '老周繼續在電信局修補著老舊電纜，陳科長依舊在塔樓裡巡視，這座城市的齒輪在經歷短暫震顫後又恢復了緩慢轉動。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '第八天的清晨，你像往常一樣打卡坐下，在心底默默計算著距離下一次發薪日還有多少個小時。' }
    ],
    border_ferryman: [
      { tag: '🚛 老周（周國棟）', text: '在鄰國邊境小鎮開了一家老式收音機修理鋪，每天清晨都會替小語溫一瓶熱羊奶，櫃檯下還藏著那台陪你們越境的短波機。' },
      { tag: '🏠 母親與妹妹小語', text: '雖然失去了所有聯邦積蓄與公民檔案，但母親的風濕與小語的氣喘在邊境教會醫院的妥善治療下日漸好轉，臉上終於有了血色。' },
      { tag: '📰 海外流亡《晨星報》特刊', text: '你憑記憶默寫出的內務部審查黑名單與機密代號，在鄰國自由報刊上連載發表，讓外界第一次看清了高牆內的真相。' },
      { tag: '🧥 陳科長與 402B 王大姐', text: '陳科長因失察導致機要員外逃而遭降職處分；王大姐則在你們留下的煤塊與糧票幫助下，平安帶著孩子熬過了最冷的二月。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '那張空蕩蕩的轉椅被內務部貼上了「叛逃人員遺留物」的黃色封條，而通往北境的電纜溝裡，依然留著你們並肩走過的雪地腳印。' }
    ],
    young_hawk: [
      { tag: '🧥 導師陳科長', text: '拍著你的肩膀笑道：「在這種時代，能放下無謂的同情心、先讓家人活下來的人，才配在第一區擁有未來。」' },
      { tag: '🏠 母親與妹妹小語', text: '住進第一區恆溫幹部公寓後，小語的氣喘迅速痊癒，但她總覺得這座寬敞明亮的房子太過安靜，再也聽不到樓下王大姐的招呼聲。' },
      { tag: '📰 昔日《晨星報》主編', text: '隨著你親筆簽署的偽造「認罪書」登上頭版，主編被判處二十年監禁，城裡最後一家獨立報社徹底成為歷史塵埃。' },
      { tag: '🚛 老周與王大姐的命運', text: '失去了你在終端前的暗中庇護，老周因「擅自維修違規線路」遭開除公職，王大姐也因奶粉帳目問題被調離配給站。' },
      { tag: '🖥️ 內務部特別審查組', text: '你親手將昔日的 404 號工位改造成自動化監聽中樞，每當夜深人靜時，你總會下意識摸向口袋裡那支冰冷的純金鋼筆。' }
    ],
    southern_post: [
      { tag: '✉️ 鄰居王大姐與孩子', text: '隨後也帶著孩子搭上南下列車投奔親戚，兩家人在南溪鎮隔街而居，逢年過節總會聚在院子裡包餃子、曬臘肉。' },
      { tag: '🏠 母親與妹妹小語', text: '南方濕潤溫暖的氣候徹底治癒了小語的慢性氣喘，母親在郵電所後院開闢了一小塊菜圃，臉上重現了久違的笑容。' },
      { tag: '📮 南溪鎮郵電所窗口', text: '你每天的工作不再是塗黑與逮捕，而是替不識字的老農朗讀家書、在寄往遠方的包裹上蓋下清脆的綠色郵戳。' },
      { tag: '🧥 陳科長與老周的消息', text: '偶爾從北方寄來的舊報紙上，你看到內務部仍在進行無休止的肅清，而老周寄來的一張無字風景明信片，讓你確定老友依然平安。' },
      { tag: '🏮 404B 的舊檯燈', text: '那盞在北方寒夜裡陪伴你們五天的黃銅舊檯燈，被擦得鋥亮，靜靜擺在南方小鎮沒有鐵絲網的木窗台上。' }
    ]
  };

  Object.keys(EXPANDED_EPILOGUES).forEach(k => {
    if (ENDINGS_DATA[k]) {
      ENDINGS_DATA[k].epilogueNotes = EXPANDED_EPILOGUES[k];
      ENDINGS_DATA[k].headline = ENDINGS_DATA[k].headline || ENDINGS_DATA[k].title;
    }
  });

  // --------------------------------------------------------------------------
  // 2. 補齊所有 12 結局的專屬指紋認證視覺（VERDICT_CONFIGS + Canvas + 按鈕風格）
  // --------------------------------------------------------------------------
  const EXTRA_VERDICT_CONFIGS = {
    loyal_director: {
      sender: '發訊源：真理部最高委員會 // 總局人事處',
      channel: '[特級密令・總局長委任]',
      body: '第七日審查績效評定為「卓越忠誠」。轉動最高權限金鑰，正式接管資訊審查總局。',
      meta: '權限等級：SSS // 全城終端最高覆寫權',
      btnStyle: 'crt-btn-warn',
      btnMain: '蓋下總局長金印：接管全城審查權',
      btnSub: '長按確認宣誓效忠聯邦最高委員會',
      hasStep1: false
    },
    black_gold_tycoon: {
      sender: '發訊源：第九港口暗樁 // 破冰船「信天翁號」',
      channel: '[加密海事頻道・離境倒數]',
      body: '走私保證金已全數入帳，家屬已登船進入底艙密室。銷毀工位檔案並立即撤離。',
      meta: '航線：第九港口 ➔ 南方中立自由港',
      btnStyle: 'crt-btn-warn',
      btnMain: '啟動硬碟熔毀：攜款登船離境',
      btnSub: '長按確認抹除所有財務與戶籍軌跡',
      hasStep1: false
    },
    double_agent_ghost: {
      sender: '發訊源：地下反抗軍總部 // 暗號「幽靈」',
      channel: '[雙重加密・潛伏協議]',
      body: '內務部晉升令與反抗軍最高密鑰已同步送達。繼續留在心臟地帶，成為刺向高牆的暗刃。',
      meta: '雙重身分：內務部高級督察 / 反抗軍情報源',
      btnStyle: 'crt-btn-solid',
      btnMain: '寫入雙重密鑰：啟動長期潛伏模式',
      btnSub: '長按確認將後門程式植入核心主機',
      hasStep1: false
    },
    silent_watchman: {
      sender: '發訊源：人事調配處 // 極北邊防氣象局',
      channel: '[行政處分・流放派遣令]',
      body: '因長期消極執行逮捕指標，現將你調往極北第 7 號氣象觀測站。蓋印領取單程車票。',
      meta: '目的地：極北冰原第 7 號觀測哨所',
      btnStyle: 'crt-btn-solid',
      btnMain: '蓋下離任鋼印：領取極北單程車票',
      btnSub: '長按確認交還 404 號工位權限',
      hasStep1: false
    },
    winter_survivor: {
      sender: '發訊源：中央監視塔 // 404 號終端排班系統',
      channel: '[常規結算・第八日續聘通知]',
      body: '七日試用期已平安度過，國宅 404B 租約自動續簽。按下指紋確認明日準時到崗。',
      meta: '狀態：存活 // 明日班次 08:00 準時開啟',
      btnStyle: 'crt-btn-solid',
      btnMain: '蓋下續聘指紋：迎接第八天的清晨',
      btnSub: '長按確認繼續平凡而艱難的日常',
      hasStep1: false
    }
  };

  Object.assign(VERDICT_CONFIGS, EXTRA_VERDICT_CONFIGS);

  const VERDICT_THEME_STYLES = {
    rebellion_victory: { accent: '#33ff66', glow: 'rgba(51,255,102,0.35)', hint: '▼ 腳鐐已熔斷！請按住起義廣播發射鈕 2.2 秒點燃全城 ▼' },
    truth_martyr:      { accent: '#ff4444', glow: 'rgba(255,68,68,0.45)',  hint: '▼ 防爆門已鎖死！請按住全頻段強制廣播鍵 2.2 秒傳播真相 ▼' },
    harmony_zero:      { accent: '#ff3b3b', glow: 'rgba(255,59,59,0.4)',   hint: '▼ 紀律肅清程序啟動，請按住指紋確認移交檔案 ▼' },
    family_perished:   { accent: '#8ecae6', glow: 'rgba(142,202,230,0.3)', hint: '▼ 生命遙測已中斷，請按住指紋封存 404B 檔案 ▼' },
    loyal_director:    { accent: '#ffd700', glow: 'rgba(255,215,0,0.4)',   hint: '▼ 最高權限就緒！請按住總局長金印 2.2 秒完成加冕 ▼' },
    young_hawk:        { accent: '#ffd700', glow: 'rgba(255,215,0,0.4)',   hint: '▼ 第一區調令已備妥！請按住特調鋼印 2.2 秒簽署罪證 ▼' },
    black_gold_tycoon: { accent: '#ffaa00', glow: 'rgba(255,170,0,0.4)',   hint: '▼ 破冰船即將鳴笛離港！請按住銷毀鍵 2.2 秒抹除痕跡 ▼' },
    double_agent_ghost:{ accent: '#00f5d4', glow: 'rgba(0,245,212,0.35)',  hint: '▼ 雙重後門已開啟！請按住加密指紋 2.2 秒進入潛伏 ▼' },
    border_ferryman:   { accent: '#66e0ff', glow: 'rgba(102,224,255,0.4)', hint: '▼ 老周的卡車已在後巷熄火等候！請按住離職鋼印 2.2 秒越境 ▼' },
    southern_post:     { accent: '#7dff9b', glow: 'rgba(125,255,155,0.4)', hint: '▼ 南下列車即將檢票！請按住平調鋼印 2.2 秒奔赴溫暖南方 ▼' },
    silent_watchman:   { accent: '#4ef5c8', glow: 'rgba(78,245,200,0.35)', hint: '▼ 極北專列已進站！請按住離任鋼印 2.2 秒踏上流放之旅 ▼' },
    winter_survivor:   { accent: '#33ff66', glow: 'rgba(51,255,102,0.3)',  hint: '▼ 寒冬已過！請按住續聘指紋 2.2 秒迎接第八天的陽光 ▼' }
  };

  const _origEnterVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    _origEnterVerdict(endingKey);
    const theme = VERDICT_THEME_STYLES[endingKey] || VERDICT_THEME_STYLES.winter_survivor;
    const mainBtn = document.getElementById('btn-execute-final-verdict');
    const fillBg = document.getElementById('biometric-fill-bg');
    const hintEl = document.getElementById('verdict-ritual-hint');
    if (mainBtn) {
      mainBtn.style.borderColor = theme.accent;
      mainBtn.style.boxShadow = `0 0 14px ${theme.glow}`;
    }
    if (fillBg) {
      fillBg.style.background = `linear-gradient(90deg, transparent, ${theme.glow}, ${theme.accent})`;
    }
    if (hintEl && !VERDICT_CONFIGS[endingKey]?.hasStep1) {
      hintEl.textContent = theme.hint;
      hintEl.style.color = theme.accent;
    }
  };

  renderVerdictRitualCanvas = function() {
    const canvas = document.getElementById('verdict-ritual-canvas');
    if (!canvas || !state.verdict.active) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const { primary, dim, danger } = getThemeColors();
    const key = state.verdict.endingKey;
    const t = state.verdict.tick;
    const done = state.verdict.step1Done;
    const holdPct = state.verdict.holdProgress / 100;
    const theme = VERDICT_THEME_STYLES[key] || VERDICT_THEME_STYLES.winter_survivor;

    ctx.fillStyle = '#010703';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = dim;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const fpX = w - 72;
    const fpY = h / 2;
    if (state.verdict.isHolding) {
      const pulseR = 14 + ((t * 1.6) % 36);
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = Math.max(0.1, 1 - pulseR / 50);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(fpX, fpY, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let r = 8; r <= 34; r += 6) {
      ctx.strokeStyle = holdPct > 0 ? theme.accent : (done ? primary : dim);
      ctx.lineWidth = r === 34 ? 2.2 : 1.4;
      ctx.beginPath();
      const startAng = (r % 12 === 0 ? 1 : -1) * t * 0.025;
      ctx.arc(fpX, fpY, r, startAng, startAng + Math.PI * 2 * (holdPct > 0 ? Math.max(0.25, holdPct) : 0.85));
      ctx.stroke();
    }
    if (state.verdict.isHolding) {
      const scanY = fpY - 34 + Math.abs(((t * 2.6) % 136) - 68);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fpX - 38, scanY); ctx.lineTo(fpX + 38, scanY);
      ctx.stroke();
    }

    ctx.font = 'bold 12px Courier New';
    const leftW = w - 135;

    if (key === 'rebellion_victory') {
      const cx = leftW / 2, cy = h / 2 + 8;
      ctx.strokeStyle = done ? primary : danger;
      ctx.lineWidth = 4;
      if (!done) {
        ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = danger;
        ctx.fillText('LOCKED: #NA-404-771 電子拘束腳鐐', 22, 24);
      } else {
        const gap = 0.55 + Math.sin(t * 0.14) * 0.12;
        ctx.beginPath(); ctx.arc(cx - 6, cy, 28, gap, Math.PI * 2 - gap); ctx.stroke();
        ctx.fillStyle = '#ffcc00';
        for (let sp = 0; sp < 8; sp++) {
          const ang = sp * 0.9 + t * 0.18;
          const dist = 10 + ((t * 2 + sp * 7) % 24);
          ctx.fillRect(cx + 16 + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.5, 2.5);
        }
        ctx.fillStyle = primary;
        ctx.fillText('SHACKLE BROKEN // 腳鐐已過載熔斷！', 22, 24);
      }
    } else if (key === 'family_perished') {
      ctx.strokeStyle = done ? dim : '#8ecae6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 22; x < leftW; x += 6) {
        const jitter = done ? 0 : (Math.random() - 0.5) * 2;
        const y = h / 2 + 10 + jitter;
        x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#8ecae6';
      ctx.fillText(done ? 'TELEMETRY DISCONNECTED // 遙測已切斷' : 'ECG FLATLINE // 國宅 404B 生命體徵平直', 22, 24);
    } else if (key === 'truth_martyr') {
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3;
      ctx.strokeRect(26, 36, leftW - 32, 54);
      const doorOffset = done ? 0 : Math.sin(t * 0.45) * 4.5;
      ctx.fillStyle = done ? 'rgba(51,255,102,0.18)' : 'rgba(255,59,59,0.22)';
      ctx.fillRect(30 + doorOffset, 40, leftW - 40, 46);
      ctx.fillStyle = done ? primary : danger;
      ctx.fillText(done ? 'BLAST DOOR SEALED // 防爆門已鎖死' : 'BREACH DETECTED // 特警正在切割防爆門', 22, 24);
    } else if (key === 'border_ferryman') {
      ctx.strokeStyle = '#66e0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 42, 110, 44);
      ctx.strokeRect(136, 54, 46, 32);
      const beamAlpha = (Math.sin(t * 0.25) > 0) ? 0.45 : 0.08;
      ctx.fillStyle = `rgba(102, 224, 255, ${beamAlpha})`;
      ctx.beginPath();
      ctx.moveTo(182, 66); ctx.lineTo(leftW - 10, 38); ctx.lineTo(leftW - 10, 94);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#66e0ff';
      ctx.fillText('BORDER RADAR // 老周維修卡車暗號確認', 22, 24);
    } else if (key === 'young_hawk' || key === 'loyal_director') {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2.5;
      const cx = leftW / 2, cy = h / 2 + 8;
      ctx.strokeRect(cx - 75, cy - 24, 150, 48);
      ctx.fillStyle = 'rgba(255, 215, 0, 0.14)';
      ctx.fillRect(cx - 75, cy - 24, 150 * Math.max(0.2, holdPct), 48);
      ctx.fillStyle = '#ffd700';
      ctx.fillText(key === 'young_hawk' ? 'SPECIAL TRIBUNAL // 第一區特調處委任鋼印' : 'SUPREME DIRECTOR // 審查總局最高金印', 22, 24);
    } else if (key === 'southern_post' || key === 'silent_watchman') {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 54); ctx.lineTo(leftW - 12, 54);
      ctx.moveTo(24, 82); ctx.lineTo(leftW - 12, 82);
      ctx.stroke();
      const shift = (t * 2.5) % 24;
      for (let rx = 28 - shift; rx < leftW - 14; rx += 24) {
        ctx.beginPath(); ctx.moveTo(rx, 48); ctx.lineTo(rx, 88); ctx.stroke();
      }
      ctx.fillStyle = theme.accent;
      ctx.fillText(key === 'southern_post' ? 'SOUTHBOUND EXPRESS // 南溪鎮平調列車檢票' : 'ARCTIC LINE // 極北第 7 觀測站專列發車', 22, 24);
    } else if (key === 'black_gold_tycoon') {
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 2;
      for (let b = 0; b < 14; b++) {
        const bh = 10 + ((b * 9 + Math.floor(t * 0.4)) % 38);
        ctx.strokeRect(28 + b * 24, 92 - bh, 16, bh);
      }
      ctx.fillStyle = '#ffaa00';
      ctx.fillText(`OFFSHORE TRANSFER // 離岸資金 ₡${state.credits} 加密清算`, 22, 24);
    } else if (key === 'double_agent_ghost') {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 22; x < leftW; x += 6) {
        const y1 = h / 2 + 8 + Math.sin((x + t * 4) * 0.08) * 16;
        const y2 = h / 2 + 8 - Math.sin((x + t * 4) * 0.08) * 16;
        ctx.strokeRect(x, y1, 2, 2);
        ctx.strokeRect(x, y2, 2, 2);
      }
      ctx.fillStyle = '#00f5d4';
      ctx.fillText('GHOST PROTOCOL // 內務部與反抗軍雙重密鑰同步', 22, 24);
    } else {
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 22; x < leftW; x += 5) {
        const y = h / 2 + 8 + Math.sin((x + t * 4.5) * 0.06) * 16;
        x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.fillText('SHIFT 07 COMPLETE // 國宅 404B 續聘指紋認證', 22, 24);
    }
  };

  // --------------------------------------------------------------------------
  // 3. 重繪 12 結局三幕式電影動畫（修復穿幫與空白門框 Bug）
  // --------------------------------------------------------------------------
  const _origOpenEndingCinema = openEndingCinema;
  openEndingCinema = function(key, fromArchive = false) {
    state.endingAnim.staticBurst = 0;
    _origOpenEndingCinema(key, fromArchive);
  };

  const _origRenderEndingCinema = renderEndingCinemaCanvas;
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim.active) return;
    const key = state.endingAnim.key;
    const customKeys = ['border_ferryman', 'young_hawk', 'southern_post', 'loyal_director', 'double_agent_ghost', 'silent_watchman'];

    if (!customKeys.includes(key)) {
      _origRenderEndingCinema();
      return;
    }

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const { primary, dim, danger } = getThemeColors();
    const actTicks = 420;

    state.endingAnim.tick++;
    if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 2) {
      state.endingAnim.act++;
      state.endingAnim.staticBurst = 16;
      updateEndingCinemaUI();
    }

    const t = state.endingAnim.tick;
    const act = state.endingAnim.act;
    const localT = t % actTicks;
    const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;

    ctx.fillStyle = '#010703';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    const zoom = 1 + (localT / actTicks) * 0.045;
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    ctx.strokeStyle = dim;
    ctx.lineWidth = 1;
    for (let y = 36; y < h - 70; y += 34) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    if (act === 0) {
      if (key === 'border_ferryman') {
        ctx.strokeStyle = '#66e0ff';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(110, 120, 210, 88);
        ctx.strokeRect(320, 144, 85, 64);
        [155, 365].forEach(wx => {
          ctx.beginPath(); ctx.arc(wx, 214, 18, 0, Math.PI * 2); ctx.stroke();
        });
        const flash = (Math.floor(t / 18) % 3 !== 0);
        if (flash) {
          ctx.fillStyle = 'rgba(102, 224, 255, 0.25)';
          ctx.beginPath();
          ctx.moveTo(405, 165); ctx.lineTo(590, 125); ctx.lineTo(590, 205);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#66e0ff';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText('ALLEY 404B // 老周維修卡車三長兩短車燈暗號', 105, 82);
      } else if (key === 'young_hawk' || key === 'loyal_director') {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(140, 74, 360, 175);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.12)';
        ctx.fillRect(156, 92, 328, 36);
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText(key === 'young_hawk' ? 'SPECIAL APPOINTMENT // 第一區特調處委任狀' : 'SUPREME DIRECTIVE // 審查總局最高任命書', 168, 115);
        ctx.beginPath();
        const sigW = Math.min(220, localT * 1.4);
        for (let sx = 0; sx < sigW; sx += 8) {
          const sy = 195 + Math.sin(sx * 0.15) * 9;
          sx === 0 ? ctx.moveTo(200 + sx, sy) : ctx.lineTo(200 + sx, sy);
        }
        ctx.stroke();
      } else if (key === 'southern_post') {
        ctx.strokeStyle = '#7dff9b';
        ctx.lineWidth = 2.5;
        const slideY = Math.max(96, 180 - localT * 0.8);
        ctx.strokeRect(160, slideY, 320, 130);
        ctx.strokeRect(360, slideY + 18, 96, 44);
        ctx.fillStyle = '#7dff9b';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText('TRANSFER ORDER // 南溪鎮郵電所平調介紹信', 180, slideY + 46);
        ctx.font = '13px Courier New';
        ctx.fillText('隨附：城南站 ➔ 南溪鎮 軟座車票 x 3 張', 180, slideY + 92);
      } else {
        ctx.strokeStyle = '#00f5d4';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(130, 76, 380, 170);
        ctx.fillStyle = '#00f5d4';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText(key === 'double_agent_ghost' ? 'GHOST NODE // 最高權限加密後門已寫入' : 'CLEAN RECORD // 零冤案審查終端已封存', 155, 115);
      }
    } else if (act === 1) {
      if (key === 'border_ferryman') {
        ctx.fillStyle = '#020912';
        ctx.fillRect(58, 44, w - 116, 228);
        ctx.strokeStyle = '#66e0ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(58, 44, w - 116, 228);
        const beamX = w / 2 + Math.sin(t * 0.035) * 160;
        ctx.fillStyle = 'rgba(102, 224, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(w / 2, 48); ctx.lineTo(beamX - 55, 268); ctx.lineTo(beamX + 55, 268);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#66e0ff';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText('SECTOR NORTH BORDER // 熄燈穿越零下二十度界河防線', 84, 78);
        ctx.font = '13px Courier New';
        ctx.fillText('> 憑藉老周三十年前的電信局維修通行證通過第一道哨卡', 84, 132);
        ctx.fillText('> 妹妹小語裹緊防寒毯躲在後車廂電纜捲筒後方', 84, 166);
        ctx.fillText('> 探照燈光束擦過車尾，界河對岸的燈火已清晰可見', 84, 200);
      } else if (key === 'southern_post') {
        ctx.fillStyle = '#031208';
        ctx.fillRect(58, 44, w - 116, 228);
        ctx.strokeStyle = '#7dff9b';
        ctx.lineWidth = 2;
        ctx.strokeRect(82, 66, 230, 180);
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath(); ctx.arc(255, 112, 22, 0, Math.PI * 2); ctx.fill();
        const poleX = 300 - ((t * 4.2) % 210);
        ctx.beginPath(); ctx.moveTo(poleX, 66); ctx.lineTo(poleX, 246); ctx.stroke();
        ctx.fillStyle = '#e8fff0';
        ctx.font = 'bold 14px Courier New';
        ctx.fillText('【開往南方的慢車】', 332, 92);
        ctx.font = '12px Courier New';
        ctx.fillText('車窗外的積雪漸漸融化，', 332, 126);
        ctx.fillText('露出了綠油油的麥田。', 332, 152);
        ctx.fillText('小語靠在母親肩頭熟睡，', 332, 178);
        ctx.fillText('呼吸平穩而均勻。', 332, 204);
      } else {
        ctx.fillStyle = '#020b05';
        ctx.fillRect(64, 48, w - 128, 220);
        ctx.strokeStyle = data.stampColor || primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(64, 48, w - 128, 220);
        ctx.fillStyle = data.stampColor || primary;
        ctx.font = 'bold 16px Courier New';
        ctx.fillText('ARCHIVE RECORD // 終局人事與城市檔案', 88, 82);
        ctx.fillStyle = '#ffcc00';
        ctx.font = 'bold 14px Courier New';
        const hl = data.headline || data.title;
        ctx.fillText(hl.slice(0, 26), 88, 124);
        ctx.fillStyle = primary;
        ctx.font = '12px Courier New';
        ctx.fillText(`最終結算：逮捕 ${state.totalArrestedAllDays} 人 ｜ 和諧 ${Math.round(state.harmony)}% ｜ 餘額 ₡${state.credits}`, 88, 168);
        ctx.fillText(`歸檔狀態：${data.stamp}`, 88, 202);
      }
    } else {
      if (key === 'border_ferryman') {
        ctx.strokeStyle = '#66e0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(40, 195); ctx.lineTo(w - 40, 195);
        ctx.stroke();
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(w / 2, 195, 58, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#66e0ff';
        ctx.font = 'bold 16px Courier New';
        ctx.fillText('FREE BORDER TOWN // 界河彼岸的自由晨曦', 135, 84);
      } else if (key === 'southern_post') {
        ctx.strokeStyle = '#7dff9b';
        ctx.lineWidth = 2;
        ctx.strokeRect(180, 96, 280, 125);
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath(); ctx.arc(510, 82, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7dff9b';
        ctx.font = 'bold 16px Courier New';
        ctx.fillText('NANXI POST OFFICE // 南溪鎮郵電所的溫暖春天', 118, 72);
      } else if (key === 'young_hawk' || key === 'loyal_director' || key === 'double_agent_ghost') {
        const eyeLookX = Math.sin(t * 0.03) * 14;
        const eyeColor = key === 'double_agent_ghost' ? '#00f5d4' : '#ffd700';
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(w / 2, 145, 148, 66, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(w / 2 + eyeLookX, 145, 36, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = eyeColor;
        ctx.beginPath(); ctx.arc(w / 2 + eyeLookX, 145, 12, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 15px Courier New';
        ctx.fillText(
          key === 'young_hawk'
            ? 'FIRST DISTRICT OVERSEER // 俯瞰全城的黑衣鷹犬'
            : 'PANOPTICON OVERSEER // 監視塔最高權限',
          135, 240
        );
      } else if (key === 'silent_watchman') {
        ctx.strokeStyle = '#4ef5c8';
        ctx.lineWidth = 3;
        for (let wv = 0; wv < 4; wv++) {
          ctx.beginPath();
          for (let x = 20; x < w - 20; x += 12) {
            const y = 78 + wv * 26 + Math.sin(x * 0.02 + t * 0.04 + wv) * 16;
            x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#4ef5c8';
        ctx.font = 'bold 15px Courier New';
        ctx.fillText('ARCTIC AURORA // 極北第 7 號氣象觀測站', 135, 232);
      }
    }

    ctx.restore();

    if (state.endingAnim.staticBurst && state.endingAnim.staticBurst > 0) {
      state.endingAnim.staticBurst--;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let s = 0; s < 140; s++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 18, 2);
      }
    }

    drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, 'ARCHIVE ● EPILOGUE REEL');
  };
})();


// =========================================================================
// v5.60 新手教學「防迷失」階段切換過場、按鈕防誤觸鎖定與激進反抗文本強化
// =========================================================================
(function initV560TutorialAndRadicalText() {
  const STEP_SHORT_LABELS = ['1.塗銷', '2.查IP', '3.HEX', '4.改寫', '5.降噪', '6.放行'];
  const STEP_BUTTON_WHITELIST = {
    '1_false': [], // 僅點擊封包
    '1_true':  ['btn-stamp-purge'],
    '2_false': ['btn-stamp-inspect'],
    '2_true':  ['btn-stamp-arrest'],
    '3_false': [], // 拉動右側 HEX 滑桿
    '3_true':  ['btn-stamp-purge'],
    '4_false': ['btn-stamp-rewrite'],
    '4_true':  [], // 點擊右側雙模態按鈕
    '5_false': [], // 拉動右側降噪滑桿
    '5_true':  ['btn-stamp-arrest'],
    '6_false': ['btn-fixed-quick-allow'],
    '6_true':  ['btn-fixed-quick-allow']
  };

  function applyTutorialButtonLocks(step, subPhase) {
    const allActionIds = [
      'btn-stamp-inspect',
      'btn-stamp-rewrite',
      'btn-stamp-arrest',
      'btn-stamp-purge',
      'btn-fixed-quick-allow'
    ];
    const key = `${step}_${!!subPhase}`;
    const allowed = STEP_BUTTON_WHITELIST[key] || [];
    allActionIds.forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      if (allowed.includes(id)) {
        btn.classList.remove('tut-locked-btn');
        btn.disabled = false;
      } else {
        btn.classList.add('tut-locked-btn');
      }
    });
  }

  function releaseAllTutorialButtonLocks() {
    document.body.classList.remove('in-tutorial-mode');
    document.querySelectorAll('.tut-locked-btn').forEach(el => {
      el.classList.remove('tut-locked-btn');
      el.disabled = false;
    });
  }

  if (typeof setupTutorialStep === 'function') {
    const _v560OrigSetupStep = setupTutorialStep;
    let _lastCompletedStep = 0;

    setupTutorialStep = function(step, subPhase = false) {
      document.body.classList.add('in-tutorial-mode');
      const banner = document.getElementById('tutorial-hud-banner');
      const titleEl = document.getElementById('tut-step-title');
      const descEl = document.getElementById('tut-step-desc');

      // 若從上一個大步驟晉級 (subPhase 為 false 且 step > _lastCompletedStep)，先播放 0.75 秒過關過場
      if (!subPhase && step > 1 && _lastCompletedStep !== step) {
        _lastCompletedStep = step;
        if (banner) {
          banner.classList.remove('hidden');
          banner.classList.add('tut-stage-flash');
        }
        if (titleEl) titleEl.textContent = `✔ 訓練項目 ${step - 1}/6 通過！`;
        if (descEl) {
          descEl.innerHTML = `<span style="color:#7dff9b;">▶ 考核通過！正在清空舊封包並載入【訓練樣本 #0${step} / #06】...</span>`;
        }
        if (typeof playChord === 'function') {
          playChord([523.25, 659.25, 783.99], 0.22, 'triangle');
        }
        setTimeout(() => {
          if (!state.isTutorial) return;
          if (banner) banner.classList.remove('tut-stage-flash');
          runActualStepSetup(step, false);
        }, 750);
        return;
      }

      if (step === 1 && !subPhase) _lastCompletedStep = 1;
      runActualStepSetup(step, subPhase);
    };

    function runActualStepSetup(step, subPhase) {
      _v560OrigSetupStep(step, subPhase);
      applyTutorialButtonLocks(step, subPhase);

      // 進度條補上清楚文字標籤
      document.querySelectorAll('#tut-progress-dots .tut-dot').forEach((dot, idx) => {
        const n = idx + 1;
        const prefix = n < step ? '✔' : (n === step ? '▶' : '');
        dot.textContent = `${prefix}${STEP_SHORT_LABELS[idx]}`;
        dot.style.cssText = `
          height: auto; padding: 2px 3px; font-size: 0.65rem; font-weight: bold; text-align: center;
          border: 1px solid ${n <= step ? '#ffe866' : 'rgba(255,232,102,0.35)'};
          background: ${n < step ? 'rgba(51,255,102,0.28)' : (n === step ? '#ffe866' : 'rgba(0,0,0,0.45)')};
          color: ${n === step ? '#050804' : (n < step ? '#7dff9b' : '#ffe866')};
        `;
      });

      // 在教學封包上烙印醒目的【訓練樣本 #0X / #06】編號，杜絕「不知道已換下一個封包」
      const pkt = state.packets[0];
      if (pkt && pkt.el) {
        const headerRow = pkt.el.querySelector('.packet-header-row strong');
        if (headerRow && !headerRow.innerHTML.includes('訓練樣本')) {
          headerRow.innerHTML = `<span class="tut-sample-tag">訓練樣本 #0${step}/#06</span>` + headerRow.innerHTML;
        }
      }
    }
  }

  if (typeof completeTutorial === 'function') {
    const _v560OrigCompleteTutorial = completeTutorial;
    completeTutorial = function() {
      releaseAllTutorialButtonLocks();
      _v560OrigCompleteTutorial();
    };
  }

  const exitTutBtn = document.getElementById('btn-exit-tutorial');
  if (exitTutBtn) {
    exitTutBtn.addEventListener('click', () => {
      releaseAllTutorialButtonLocks();
    });
  }

  // 強化部分通訊封包的激進反抗張力 (執行時動態覆寫 PACKET_POOL 關鍵條目)
  if (typeof PACKET_POOL !== 'undefined' && Array.isArray(PACKET_POOL)) {
    PACKET_POOL.forEach(item => {
      if (item.type === 'violation' && item.text && item.text.includes('罷工')) {
        item.text = '第三兵工廠全線罷工！第一區權貴在暖氣房裡開香檳，卻要我們餓著肚子替他們造子彈——今晚八點鍋爐房集合，砸爛配給枷鎖！';
      } else if (item.type === 'hex_trap') {
        item.text = '【轉發】舊城區變電站維修排程表已更新，附帶底層校驗參數 [HEX加密負載]。';
        item.hexPayload = '<!-- [起義密令] 午夜 00:00 切斷中央監視塔備用電纜並爆破干擾天線，讓全城聽見《晨星報》真相！ -->';
      } else if (item.type === 'image_trap') {
        item.imageDesc = '牆面噴漆高清特寫：「高牆擋不住飢餓，內務部走狗血債血償！明晨中央廣場見！」';
      } else if (item.moralId === 'morning_star_colleague') {
        item.text = '【《晨星報》地下印刷所】林默，我們弄到了第一區權貴私吞救災糧與軍火走私的完整帳本底片！放我們過去，明天全城就會醒過來！';
      } else if (item.type === 'impostor') {
        item.text = '【特級督察指令】把底層那群吵著要麵包的賤民全給我封口，誰敢放行一個字就以叛國罪處決！';
      }
    });
  }
})();


// =========================================================================
// v5.70 防彈出虛擬鍵盤、視線跟隨教學指標與極權寒冬沉浸感系統
// =========================================================================
(function initV570ImmersionAndUxOverhaul() {
  // -----------------------------------------------------------------------
  // 1. 全局防彈出手機/平板虛擬鍵盤
  // -----------------------------------------------------------------------
  function enforceNoVirtualKeyboard() {
    document.body.setAttribute('inputmode', 'none');
    document.querySelectorAll('button, .packet-card, [role="button"]').forEach(el => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    });

    document.addEventListener('pointerdown', (e) => {
      const target = e.target;
      if (!target) return;
      const isRealInput = target.closest('#modal-dev') && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!isRealInput) {
        if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
      }
    }, true);

    document.addEventListener('click', (e) => {
      const isRealInput = e.target && e.target.closest('#modal-dev') && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
      if (!isRealInput && document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }, true);
  }

  // -----------------------------------------------------------------------
  // 2. 新手教學「視線跟隨浮動指標氣泡」與「目標脈衝高亮」
  // -----------------------------------------------------------------------
  function clearFloatingTutorialPointer() {
    const oldPtr = document.getElementById('tut-floating-pointer');
    if (oldPtr) oldPtr.remove();
    document.querySelectorAll('.tut-target-pulse').forEach(el => el.classList.remove('tut-target-pulse'));
  }

  function showFloatingTutorialPointer(targetEl, text) {
    clearFloatingTutorialPointer();
    if (!targetEl || !state.isTutorial) return;
    targetEl.classList.add('tut-target-pulse');

    const rect = targetEl.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const ptr = document.createElement('div');
    ptr.id = 'tut-floating-pointer';
    ptr.className = 'tut-floating-pointer';
    ptr.textContent = text;
    document.body.appendChild(ptr);

    const ptrRect = ptr.getBoundingClientRect();
    let topPos = rect.top - ptrRect.height - 8;
    if (topPos < 8) topPos = rect.bottom + 8;
    let leftPos = rect.left + (rect.width - ptrRect.width) / 2;
    leftPos = Math.max(8, Math.min(window.innerWidth - ptrRect.width - 8, leftPos));

    ptr.style.top = `${Math.round(topPos)}px`;
    ptr.style.left = `${Math.round(leftPos)}px`;
  }

  if (typeof runActualStepSetup === 'function') {
    const _v570OrigRunActualStep = runActualStepSetup;
    runActualStepSetup = function(step, subPhase) {
      _v570OrigRunActualStep(step, subPhase);
      clearFloatingTutorialPointer();

      setTimeout(() => {
        if (!state.isTutorial) return;
        const pktEl = state.packets[0] && state.packets[0].el;
        const map = {
          '1_false': { el: pktEl, text: '👇 點擊這張封包選中它！' },
          '1_true':  { el: document.getElementById('btn-stamp-purge'), text: '▼ 點這裡！【[4] 塗銷刪除】' },
          '2_false': { el: document.getElementById('btn-stamp-inspect'), text: '▼ 第一步：先按【[1] 核查卷宗】' },
          '2_true':  { el: document.getElementById('btn-stamp-arrest'), text: '▼ 假冒高官！按【[3] 簽發逮捕】' },
          '3_false': { el: document.getElementById('forensics-body'), text: '👉 拉動此處【HEX 透視滑桿】至 80%' },
          '3_true':  { el: document.getElementById('btn-stamp-purge'), text: '▼ 發現爆破暗碼！按【[4] 塗銷刪除】' },
          '4_false': { el: document.getElementById('btn-stamp-rewrite'), text: '▼ 先按【[2] 竄改通稿】開啟編輯器' },
          '4_true':  { el: document.getElementById('forensics-body'), text: '👉 在此點選「忠誠潤飾」或「藏頭暗碼」' },
          '5_false': { el: document.getElementById('forensics-body'), text: '👉 拉動此處【圖檔降噪滑桿】至 80%' },
          '5_true':  { el: document.getElementById('btn-stamp-arrest'), text: '▼ 證據確鑿！按【[3] 簽發逮捕】' },
          '6_false': { el: document.getElementById('btn-fixed-quick-allow'), text: '▼ 點這裡！【✔ 放行】求助封包' },
          '6_true':  { el: document.getElementById('btn-fixed-quick-allow'), text: '▼ 點這裡！【✔ 放行】求助封包' }
        };
        const cfg = map[`${step}_${!!subPhase}`];
        if (cfg && cfg.el) {
          showFloatingTutorialPointer(cfg.el, cfg.text);
        }
      }, 60);
    };
  }

  if (typeof completeTutorial === 'function') {
    const _v570OrigComplete = completeTutorial;
    completeTutorial = function() {
      clearFloatingTutorialPointer();
      _v570OrigComplete();
    };
  }

  const exitTutBtn = document.getElementById('btn-exit-tutorial');
  if (exitTutBtn) {
    exitTutBtn.addEventListener('click', () => {
      clearFloatingTutorialPointer();
    });
  }

  // -----------------------------------------------------------------------
  // 3. 沉浸感升級：環境遙測狀態條、家庭字條微敘事、心跳警告與道德子彈時間
  // -----------------------------------------------------------------------
  function mountEnvironmentTelemetry() {
    const ws = document.getElementById('game-workstation');
    const streamWrap = document.getElementById('stream-wrapper');
    if (!ws || !streamWrap || document.getElementById('env-telemetry-strip')) return;

    const strip = document.createElement('div');
    strip.id = 'env-telemetry-strip';
    strip.innerHTML = `
      <span id="env-temp-readout">🌡 塔外氣溫: -24°C</span>
      <span id="env-boiler-readout">🔥 國宅供暖: 偏低</span>
      <span id="env-wiretap-readout">📡 內務部監聽頻率: 活躍</span>
    `;
    streamWrap.parentNode.insertBefore(strip, streamWrap);
  }

  const FAMILY_WHISPERS = [
    '📝【門縫字條】母親：「默兒，別為了省錢不吃熱飯，小語今晚咳得比昨天輕些了。」',
    '📝【門縫字條】妹妹小語：「哥，王大姐剛才悄悄塞給我們兩塊蜂窩煤，說等你下班一起烤火。」',
    '📝【門縫字條】母親：「樓下巡邏隊剛走，聽說第一區今晚又在開慶功宴……你在塔裡千萬小心。」',
    '📝【門縫字條】妹妹小語：「我把《晨星報》舊剪報藏在床板下了，等你回來念給我聽。」'
  ];
  let _lastWhisperShiftDay = -1;
  let _whisperTriggeredThisDay = false;

  function triggerFamilyWhisperNote() {
    if (document.getElementById('family-whisper-note')) return;
    const note = document.createElement('div');
    note.id = 'family-whisper-note';
    const text = FAMILY_WHISPERS[(state.day + Math.floor(Math.random() * FAMILY_WHISPERS.length)) % FAMILY_WHISPERS.length];
    note.textContent = text;
    document.body.appendChild(note);
    if (typeof playTone === 'function') playTone(520, 0.08, 'sine', 0.025);
    setTimeout(() => {
      if (note.parentNode) note.remove();
    }, 6200);
  }

  let _lastHeartbeatTime = 0;
  if (typeof mainGameLoop === 'function') {
    const _v570OrigLoop = mainGameLoop;
    mainGameLoop = function(now) {
      _v570OrigLoop(now);

      if (!state.isShiftRunning || state.isTutorial) return;

      if (_lastWhisperShiftDay !== state.day) {
        _lastWhisperShiftDay = state.day;
        _whisperTriggeredThisDay = false;
      }
      if (!_whisperTriggeredThisDay && state.shiftTimeLeft < 42 && state.shiftTimeLeft > 15) {
        _whisperTriggeredThisDay = true;
        triggerFamilyWhisperNote();
      }

      const ws = document.getElementById('game-workstation');
      if (ws) {
        ws.classList.toggle('ink-overheat-warn', state.ink <= 20);
        const hasMoralOnScreen = state.packets.some(p => p.type === 'moral_dilemma');
        ws.classList.toggle('moral-slowmo-active', hasMoralOnScreen);
        if (hasMoralOnScreen) {
          state.packets.forEach(p => {
            if (p.type === 'moral_dilemma' && p.y > 45) {
              p.y += 0.22;
            }
          });
        }
      }

      const tempEl = document.getElementById('env-temp-readout');
      const boilerEl = document.getElementById('env-boiler-readout');
      if (tempEl) tempEl.textContent = `🌡 塔外氣溫: -${21 + state.day}°C`;
      if (boilerEl && state.family) {
        boilerEl.textContent = state.family.foodLevel < 40 ? '🔥 國宅供暖: 危急' : '🔥 國宅供暖: 維持中';
      }

      const dangerPkt = state.packets.find(p => p.y < 110 && (p.type === 'violation' || p.type === 'impostor' || p.type === 'hex_trap'));
      if (dangerPkt && now - _lastHeartbeatTime > 950) {
        _lastHeartbeatTime = now;
        if (typeof playTone === 'function') playTone(95, 0.09, 'sine', 0.04);
      }
    };
  }

  enforceNoVirtualKeyboard();
  mountEnvironmentTelemetry();
})();


// =========================================================================
// v5.80 教學徹底防殘留修復 + 因果動態5卡結局(總篇幅恆定) + 全沉浸感系統
// =========================================================================
(function initV580CompleteImmersionAndFixes() {
  // -----------------------------------------------------------------------
  // 1. 徹底修復「跳過教學後下方框框與按鈕鎖定殘留」Bug
  // -----------------------------------------------------------------------
  let _tutPendingTimers = [];
  function scheduleTutTimer(fn, delay) {
    const id = setTimeout(() => {
      if (!state.isTutorial) {
        purgeAllTutorialArtifacts();
        return;
      }
      fn();
    }, delay);
    _tutPendingTimers.push(id);
    return id;
  }

  function purgeAllTutorialArtifacts() {
    _tutPendingTimers.forEach(id => clearTimeout(id));
    _tutPendingTimers = [];

    document.body.classList.remove('in-tutorial-mode');
    const ws = document.getElementById('game-workstation');
    if (ws) ws.classList.remove('tut-focus-active');

    const banner = document.getElementById('tutorial-hud-banner');
    if (banner) {
      banner.classList.add('hidden');
      banner.classList.remove('tut-stage-flash', 'step-updated', 'step-cleared');
    }

    const ptr = document.getElementById('tut-floating-pointer');
    if (ptr) ptr.remove();

    document.querySelectorAll('.tut-inline-callout').forEach(el => el.remove());
    document.querySelectorAll('.tut-target-pulse, .tut-spotlight, .tut-locked-btn').forEach(el => {
      el.classList.remove('tut-target-pulse', 'tut-spotlight', 'tut-locked-btn');
      if (el.tagName === 'BUTTON') el.disabled = false;
    });

    ['btn-stamp-inspect', 'btn-stamp-rewrite', 'btn-stamp-arrest', 'btn-stamp-purge', 'btn-fixed-quick-allow']
      .forEach(id => {
        const b = document.getElementById(id);
        if (b) {
          b.classList.remove('tut-locked-btn', 'tut-target-pulse', 'tut-spotlight');
          b.disabled = false;
        }
      });
  }

  // 覆寫 setupTutorialStep，確保所有延遲排程都受 state.isTutorial 嚴格守護
  if (typeof setupTutorialStep === 'function') {
    const _v580OrigSetupTut = setupTutorialStep;
    setupTutorialStep = function(step, subPhase = false) {
      if (!state.isTutorial) {
        purgeAllTutorialArtifacts();
        return;
      }
      _v580OrigSetupTut(step, subPhase);
      scheduleTutTimer(() => {
        if (!state.isTutorial) purgeAllTutorialArtifacts();
      }, 120);
      scheduleTutTimer(() => {
        if (!state.isTutorial) purgeAllTutorialArtifacts();
      }, 820);
    };
  }

  if (typeof startShift === 'function') {
    const _v580OrigStartShift = startShift;
    startShift = function(dayNum = 1, isTut = false) {
      if (!isTut) purgeAllTutorialArtifacts();
      _v580OrigStartShift(dayNum, isTut);
      if (!isTut) {
        purgeAllTutorialArtifacts();
        playShackleLockSound(true);
        setInnerMonologue(dayNum === 1
          ? '「腳鐐扣環已通電鎖定……只要撐過這七天，就能替小語買到足夠的藥。」'
          : `「第 ${dayNum} 天的班次開始了。盯緊螢幕，別讓任何錯誤毀掉這個家。」`
        );
      }
    };
  }

  if (typeof completeTutorial === 'function') {
    const _v580OrigCompleteTut = completeTutorial;
    completeTutorial = function() {
      state.isTutorial = false;
      purgeAllTutorialArtifacts();
      _v580OrigCompleteTut();
      purgeAllTutorialArtifacts();
    };
  }

  if (typeof resetGameStateAndReturnLobby === 'function') {
    const _v580OrigResetLobby = resetGameStateAndReturnLobby;
    resetGameStateAndReturnLobby = function() {
      state.isTutorial = false;
      purgeAllTutorialArtifacts();
      _v580OrigResetLobby();
    };
  }

  const exitTutBtn = document.getElementById('btn-exit-tutorial');
  if (exitTutBtn) {
    exitTutBtn.addEventListener('click', () => {
      state.isTutorial = false;
      purgeAllTutorialArtifacts();
    }, true);
  }

  // -----------------------------------------------------------------------
  // 2. 因果動態組裝 5 張後日談卡片（未互動配角不裝熟，並以深度細節補齊總篇幅）
  // -----------------------------------------------------------------------
  function buildCausalEpilogueCards(endingKey, data) {
    const momHp = state.family ? state.family.momHealth : 60;
    const sisHp = state.family ? state.family.sisHealth : 60;
    const foodHp = state.family ? state.family.foodLevel : 60;
    const avgFam = (momHp + sisHp + foodHp) / 3;

    // 判斷玩家本局與各配角/勢力的真實互動紀錄
    const logText = (state.decisionLog || []).join(' | ');
    const helpedRebel = (state.stats && state.stats.rebelSignalsSent >= 2) || logText.includes('起義') || logText.includes('老周') || logText.includes('罷工');
    const helpedMorningStar = logText.includes('晨星報') || (state.moralAllowedCount >= 2);
    const interactedWang = (state.moralAllowedCount >= 1) || avgFam >= 55;
    const interactedChen = (state.totalBribesTaken >= 1) || (state.totalArrestedAllDays >= 4) || ['loyal_director', 'young_hawk', 'harmony_zero'].includes(endingKey);

    const baseNotes = (data.epilogueNotes || []).slice();
    const finalCards = [];

    // 篩選原始卡片：若卡片涉及特定配角但玩家本局根本沒互動，則剔除並改用深度主體卡片補齊至 5 張
    baseNotes.forEach(note => {
      const tag = note.tag || '';
      const text = note.text || '';

      // 家人卡片：強制依據真實健康/食物數值校準描寫，避免數值與文字打架
      if (tag.includes('母親') || tag.includes('小語') || tag.includes('404B')) {
        let calibratedText = text;
        if (endingKey !== 'family_perished') {
          if (avgFam < 42) {
            calibratedText += '（由於過去七天物資極度匱乏，母親的風濕與小語的氣喘仍留下嚴重病根，往後仍需漫長而艱辛的調養。）';
          } else if (avgFam >= 78) {
            calibratedText += '（得益於你在七天嚴冬裡不惜代價購回的煤塊、肉罐頭與進口藥劑，母女倆的氣色明顯紅潤許多，總算熬過了最致命的寒潮。）';
          }
        }
        finalCards.push({ tag, text: calibratedText });
        return;
      }

      // 老周卡片：僅在有地下聯絡/反抗互動或邊境路線時保留
      if (tag.includes('老周') || text.includes('老周')) {
        if (helpedRebel || endingKey === 'border_ferryman' || endingKey === 'rebellion_victory') {
          finalCards.push(note);
        }
        return;
      }

      // 陳科長卡片：僅在走體制、收賄、大量逮捕或遭肅清時保留
      if (tag.includes('陳科長') || text.includes('陳科長')) {
        if (interactedChen) {
          finalCards.push(note);
        }
        return;
      }

      // 王大姐卡片：僅在曾伸出援手或維持基本鄰里互動時保留
      if (tag.includes('王大姐') || text.includes('王大姐')) {
        if (interactedWang) {
          finalCards.push(note);
        }
        return;
      }

      // 《晨星報》卡片：僅在曾放行真相/道德封包或起義路線時保留
      if (tag.includes('晨星報') || text.includes('晨星報')) {
        if (helpedMorningStar || helpedRebel || endingKey === 'truth_martyr' || endingKey === 'rebellion_victory') {
          finalCards.push(note);
        }
        return;
      }

      finalCards.push(note);
    });

    // 總篇幅恆定補償池：當有配角卡片因「未互動」被剔除時，自動補入同等字數與深度的主體/世界觀卡片，確保永遠滿 5 張
    const fillerPool = [
      {
        tag: '國宅 404B 室內生活切片',
        text: avgFam >= 55
          ? '煤爐裡的火光在牆壁上投下搖晃的暖影。母親把你這七天省吃儉用換來的藥瓶整齊排在木架上，小語則趴在窗台邊，哈出一口白氣，在結霜的玻璃上畫了一隻展翅的飛鳥。這七天的每一次煎熬與妥協，終於換來了屋簷下片刻的安穩。'
          : '寒風從老舊窗框的縫隙裡鑽進屋內，吹得桌上的油燈明滅不定。母親把僅剩的一條厚毛毯全蓋在小語身上，自己披著舊大衣坐在床沿守夜；這七天的薪水幾乎全填進了房租與物價的無底洞，活下去本身就已耗盡全部力氣。'
      },
      {
        tag: '新奧托里亞街頭剪影',
        text: '第八天清晨六點，高音喇叭依舊準時在積雪未融的十字路口響起。配給站前排起長長的隊伍，人們裹緊領口沉默地跺著腳，偶爾有人低聲交換著昨夜聽來的只言片語，又在巡邏隊皮靴聲靠近時迅速散開——這座龐大的機器仍在冷酷地向前滾動。'
      },
      {
        tag: '內務部人事檔案 #NA-404-771',
        text: `終期考評附註：該員於七日任期內累計處置通訊封包若干，簽發逮捕令 ${state.totalArrestedAllDays || 0} 次，收受額外資金紀錄 ${state.totalBribesTaken || 0} 筆。檔案已按甲級保密條例封存於中央監視塔地下室，不對外公開任何個人功過細節。`
      },
      {
        tag: '《真理報》第八日社論摘錄',
        text: '頭版以通欄黑體字刊登著〈嚴冬中的秩序之光〉：「感謝全體堅守崗位的基層審查員，正是因為有無數雙在黑暗中保持警惕的眼睛，新奧托里亞聯邦才得以在風雪中巍然屹立。」報紙角落沒有留下任何一個具體的名字。'
      }
    ];

    let fillerIdx = 0;
    while (finalCards.length < 5 && fillerIdx < fillerPool.length) {
      finalCards.push(fillerPool[fillerIdx++]);
    }

    return finalCards.slice(0, 5);
  }

  if (typeof triggerEnding === 'function') {
    const _v580OrigTriggerEnding = triggerEnding;
    triggerEnding = function(key) {
      purgeAllTutorialArtifacts();
      _v580OrigTriggerEnding(key);
      const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
      const cardsEl = document.getElementById('ending-epilogue-cards');
      if (cardsEl) {
        const causalCards = buildCausalEpilogueCards(key, data);
        cardsEl.innerHTML = causalCards.map(n => `
          <div class="epilogue-note-card" style="border-left-color:${data.stampColor || 'var(--crt-primary)'};">
            <div style="font-weight:bold; color:${data.stampColor || 'var(--crt-warn)'}; margin-bottom:3px;">${n.tag}</div>
            <div style="opacity:0.95; line-height:1.5;">${n.text}</div>
          </div>
        `).join('');
      }
    };
  }

  // -----------------------------------------------------------------------
  // 3. 沉浸感系統升級：
  //    (A) 電子腳鐐電擊警告與金屬鎖定音效
  //    (B) 局勢連動通膨物價
  //    (C) 主角林默第一人稱心理獨白遞進
  //    (D) 404號工位環境微細節累積
  //    (E) 傍晚內務部即時逮捕處決通報
  //    (F) 動態《真理報》頭條強化
  // -----------------------------------------------------------------------
  function playShackleLockSound(isLock = true) {
    if (typeof playTone !== 'function') return;
    playTone(isLock ? 140 : 220, 0.08, 'sawtooth', 0.045);
    setTimeout(() => playTone(isLock ? 85 : 310, 0.12, 'square', 0.04), 75);
  }

  function triggerShackleWarning(reasonText) {
    const root = document.getElementById('crt-monitor-root');
    if (root) {
      root.classList.remove('shackle-shock-active');
      void root.offsetWidth;
      root.classList.add('shackle-shock-active');
    }
    if (typeof playTone === 'function') {
      playTone(62, 0.25, 'sawtooth', 0.06);
      setTimeout(() => playTone(118, 0.18, 'square', 0.05), 90);
    }
    if (typeof showToast === 'function') {
      showToast(`⚡ 【#NA-404-771 電子腳鐐警告】${reasonText}`, 'danger');
    }
  }

  function mountImmersionBars() {
    const ws = document.getElementById('game-workstation');
    const streamWrap = document.getElementById('stream-wrapper');
    if (!ws || !streamWrap) return;

    if (!document.getElementById('desk-props-strip')) {
      const desk = document.createElement('div');
      desk.id = 'desk-props-strip';
      streamWrap.parentNode.insertBefore(desk, streamWrap);
    }

    if (!document.getElementById('inner-monologue-bar')) {
      const mono = document.createElement('div');
      mono.id = 'inner-monologue-bar';
      mono.textContent = '「終端已就緒……盯緊每一條流過的訊息。」';
      streamWrap.parentNode.insertBefore(mono, streamWrap.nextSibling);
    }
    updateDeskProps();
  }

  function setInnerMonologue(text) {
    const el = document.getElementById('inner-monologue-bar');
    if (!el) return;
    el.style.opacity = '0.25';
    setTimeout(() => {
      el.textContent = text;
      el.style.opacity = '1';
    }, 120);
  }

  function updateDeskProps() {
    const desk = document.getElementById('desk-props-strip');
    if (!desk) return;
    const props = [`🪑 404號工位 // 第 ${state.day || 1} 日`];
    if (state.day >= 2) props.push(`☕ 喝空的代用咖啡罐 ×${state.day - 1}`);
    if (state.moralAllowedCount >= 1) props.push('📰 藏在抽屜底的《晨星報》殘頁');
    if (state.totalBribesTaken >= 1) props.push('🔥 內務部賞賜的黃銅打火機');
    if (state.totalArrestedAllDays >= 3) props.push('📁 疊高的紅色結案卷宗');
    desk.innerHTML = props.map(p => `<span class="desk-prop-pill">${p}</span>`).join('');
  }

  // 局勢連動夜間物價波動（放行過多反抗/罷工封包會導致戒嚴通膨）
  function applyInflationPrices() {
    if (typeof BALANCE_CONFIG === 'undefined' || !BALANCE_CONFIG.shop) return;
    const unrestLevel = (state.stats ? state.stats.rebelSignalsSent : 0) + (state.moralAllowedCount || 0);
    const surcharge = unrestLevel >= 3 ? 4 : (unrestLevel >= 1 ? 2 : 0);
    BALANCE_CONFIG.shop.coalPrice = 15 + surcharge;
    BALANCE_CONFIG.shop.meatPrice = 14 + surcharge;
  }

  if (typeof updateNightShopUI === 'function') {
    const _v580OrigNightShop = updateNightShopUI;
    updateNightShopUI = function() {
      applyInflationPrices();
      _v580OrigNightShop();
      const unrestLevel = (state.stats ? state.stats.rebelSignalsSent : 0) + (state.moralAllowedCount || 0);
      const breakdownEl = document.getElementById('night-rent-breakdown');
      if (breakdownEl && unrestLevel >= 1) {
        breakdownEl.innerHTML += `<div style="color:#ffd166; margin-top:3px;">📈 <strong>黑市物價波動</strong>：因白天城區出現地下騷動與戒嚴排查，今夜煤塊與肉罐頭微幅調漲 +₡${unrestLevel >= 3 ? 4 : 2}。</div>`;
      }
    };
  }

  // 逮捕後的心理獨白遞進 + 傍晚即時處決通報
  let _pendingExecutionDispatch = null;
  if (typeof handleArrestAction === 'function') {
    const _v580OrigArrest = handleArrestAction;
    handleArrestAction = function() {
      const beforeCount = state.totalArrestedAllDays || 0;
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      _v580OrigArrest();
      const afterCount = state.totalArrestedAllDays || 0;
      if (afterCount > beforeCount && pkt) {
        updateDeskProps();
        if (afterCount === 1) {
          setInnerMonologue('「……希望這個人真的有罪，而不是像當年的父親一樣。」');
        } else if (afterCount <= 4) {
          setInnerMonologue('「別去想他們家裡還有誰在等……你也有妹妹要養。」');
        } else {
          setInnerMonologue('「只是另一個編號。蓋章，領薪水，買藥。」');
        }
        _pendingExecutionDispatch = `🚨 【內務部即時通報】今日由 404 號終端鎖定之嫌犯「${pkt.sender || '未知目標'}」，已由特別行動隊於街區當場押解歸案。`;
      }
    };
  }

  // 竄改通稿的心理獨白
  if (typeof executeRewriteWithMode === 'function') {
    const _v580OrigRewrite = executeRewriteWithMode;
    executeRewriteWithMode = function(mode) {
      _v580OrigRewrite(mode);
      if (mode === 'loyal') {
        setInnerMonologue('「我把他的血淚改寫成了讚美詩……對不起，但我妹妹需要那瓶噴霧。」');
      } else {
        setInnerMonologue('「在官方通稿的字縫裡埋下暗號……但願接頭人能看懂。」');
      }
    };
  }

  // 放行違規或和諧度過低時觸發電子腳鐐電擊警告
  if (typeof evaluatePacketCrossedTop === 'function') {
    const _v580OrigEval = evaluatePacketCrossedTop;
    evaluatePacketCrossedTop = function(pkt, isFastAllowed = false) {
      const prevHarmony = state.harmony;
      _v580OrigEval(pkt, isFastAllowed);
      if (!state.isTutorial && state.harmony < prevHarmony - 6) {
        triggerShackleWarning('偵測到違規訊號外洩，忠誠度下降，已釋放 15V 警示脈衝！');
      }
      if (pkt && pkt.type === 'moral_dilemma') {
        updateDeskProps();
        setInnerMonologue('「警報燈亮了……但至少這一次，我沒有對求救聲視而不見。」');
      }
    };
  }

  // 執勤尾聲彈出傍晚即時逮捕處決通報 + 深夜疲勞視覺
  let _dispatchShownDay = -1;
  if (typeof mainGameLoop === 'function') {
    const _v580OrigLoop = mainGameLoop;
    mainGameLoop = function(now) {
      _v580OrigLoop(now);
      if (!state.isShiftRunning || state.isTutorial) return;

      const ws = document.getElementById('game-workstation');
      if (ws) {
        ws.classList.toggle('shift-fatigue-active', state.shiftTimeLeft <= 15 && state.shiftTimeLeft > 0);
      }

      if (_pendingExecutionDispatch && _dispatchShownDay !== state.day && state.shiftTimeLeft <= 18) {
        _dispatchShownDay = state.day;
        const msg = _pendingExecutionDispatch;
        _pendingExecutionDispatch = null;
        const pop = document.createElement('div');
        pop.id = 'execution-dispatch-popup';
        pop.textContent = msg;
        document.body.appendChild(pop);
        if (typeof playTone === 'function') playTone(165, 0.12, 'sawtooth', 0.035);
        setTimeout(() => {
          if (pop.parentNode) pop.remove();
        }, 6500);
      }
    };
  }

  mountImmersionBars();
})();


// =========================================================================
// v5.90 五階段全流程沉浸感閉環系統
// (1) 上工物理打卡儀式 (2) 清晨報紙夾縫暗語 (3) 督察同步監看 & 市民回信
// (4) 夜間睡前家庭互動 3 選 1 & 病弱咳嗽聲效 (5) 終局首尾檔案對照表
// =========================================================================
(function initV590FullLoopImmersion() {
  // 確保 state 擁有跨日累積的微調增益
  function ensureV590State() {
    if (!state.v590) {
      state.v590 = {
        nextDayWarmthBonus: 0,
        nextDayInkBonus: 0,
        moraleSteadfast: false,
        bedtimeDoneDay: -1,
        auditActive: false,
        auditTimeLeft: 0,
        auditTriggeredDay: -1,
        citizenEchoQueue: []
      };
    }
    return state.v590;
  }

  // -----------------------------------------------------------------------
  // 階段 1：物理上工打卡儀式（打卡機喀嚓 + 鐵門重鎖回音）
  // -----------------------------------------------------------------------
  function playPunchClockAndDoorSound() {
    if (typeof playTone !== 'function') return;
    // 打卡機機械咬合喀嚓聲
    playTone(520, 0.04, 'square', 0.045);
    setTimeout(() => playTone(260, 0.06, 'sawtooth', 0.05), 55);
    // 背後監控室鐵門沉重關鎖低頻
    setTimeout(() => playTone(72, 0.28, 'triangle', 0.065), 180);
  }

  function showShiftPunchCard(dayNum) {
    const old = document.getElementById('shift-punch-card');
    if (old) old.remove();
    const card = document.createElement('div');
    card.id = 'shift-punch-card';
    card.innerHTML = `
      <div style="font-size:0.68rem; letter-spacing:1.5px; color:#555;">NEO-AUTORIA MINISTRY OF TRUTH</div>
      <div style="font-size:0.95rem; font-weight:900; margin:3px 0; border-top:1px solid #333; border-bottom:1px solid #333; padding:3px 0;">
        ⏱ TIME IN // 08:00:00 — DAY 0${dayNum}
      </div>
      <div style="font-size:0.74rem; font-weight:bold;">審查員 #NA-404-771 崗位已鎖定</div>
    `;
    document.body.appendChild(card);
    playPunchClockAndDoorSound();
    setTimeout(() => {
      if (card.parentNode) card.remove();
    }, 1700);
  }

  if (typeof startShift === 'function') {
    const _v590OrigStartShift = startShift;
    startShift = function(dayNum = 1, isTut = false) {
      const v = ensureV590State();
      if (dayNum === 1 && !isTut) {
        state.v590 = {
          nextDayWarmthBonus: 0,
          nextDayInkBonus: 0,
          moraleSteadfast: false,
          bedtimeDoneDay: -1,
          auditActive: false,
          auditTimeLeft: 0,
          auditTriggeredDay: -1,
          citizenEchoQueue: []
        };
      }
      _v590OrigStartShift(dayNum, isTut);
      const curV = ensureV590State();
      curV.auditActive = false;
      curV.auditTimeLeft = 0;
      const oldAudit = document.getElementById('supervisor-audit-banner');
      if (oldAudit) oldAudit.remove();

      if (!isTut) {
        // 套用昨晚睡前互動帶來的今日增益
        if (curV.nextDayInkBonus > 0) {
          state.ink = Math.min(state.maxInk, state.ink + curV.nextDayInkBonus);
          curV.nextDayInkBonus = 0;
        }
        if (curV.nextDayWarmthBonus > 0 && state.family) {
          state.family.momHealth = Math.min(100, state.family.momHealth + curV.nextDayWarmthBonus);
          state.family.sisHealth = Math.min(100, state.family.sisHealth + curV.nextDayWarmthBonus);
          curV.nextDayWarmthBonus = 0;
        }
        showShiftPunchCard(dayNum);
      }
    };
  }

  // -----------------------------------------------------------------------
  // 階段 2：每日清晨《真理報》夾縫民生配給與地下暗語欄
  // -----------------------------------------------------------------------
  if (typeof showMorningPressSplash === 'function') {
    const _v590OrigPress = showMorningPressSplash;
    showMorningPressSplash = function(dayNum) {
      _v590OrigPress(dayNum);
      if (dayNum <= 1) return;
      const subEl = document.getElementById('press-headline-sub');
      if (!subEl) return;

      let box = document.getElementById('press-classifieds-box');
      if (!box) {
        box = document.createElement('div');
        box.id = 'press-classifieds-box';
        subEl.parentNode.insertBefore(box, subEl.nextSibling);
      }

      const rations = [
        '黑麵包 300g／蜂窩煤限購 2 塊｜暴風雪預警持續',
        '代用燕麥粉 250g／熱水供應縮減至晚間 1 小時',
        '黑麵包 250g／第 4 區藥房盤點暫停對外開放',
        '醃漬蕪菁 400g／夜間宵禁提前至 21:00 執行',
        '黑麵包 200g／全城供暖鍋爐進入戰時節流模式',
        '戰備壓縮餅乾 2 塊／內務部宣布進入一級戒嚴'
      ];
      const rationText = rations[(dayNum - 2) % rations.length];

      let secretAd = '【分類啟事】國宅維修處通知：404 棟水壓偏低，請住戶自行儲水。';
      if (state.yesterdayReport && state.yesterdayReport.moralAllowed) {
        secretAd = '【尋物暗語】遺失《晨星》舊懷錶一枚，拾獲者請於今晚鐘響三聲後前往舊街角——「火種未熄」。';
      } else if (state.stats && state.stats.bribeTaken) {
        secretAd = '【商行啟事】「金穗貿易行」感謝老客戶關照，貨款已按約定匯入不記名戶頭。';
      } else if (state.yesterdayReport && state.yesterdayReport.arrestedName) {
        secretAd = '【戶籍註銷公告】舊城區部分空置房屋將於本週內由內務部統一查封拍賣。';
      }

      box.innerHTML = `
        <div>📌 <strong>今日配給公告</strong>：${rationText}</div>
        <div style="color:#ffd166; margin-top:3px;">🔎 ${secretAd}</div>
      `;
    };
  }

  // -----------------------------------------------------------------------
  // 階段 3：白天執勤「督察室同步鏡像監看」＋「市民放行已讀回信」
  // -----------------------------------------------------------------------
  function startSupervisorAudit() {
    const v = ensureV590State();
    if (v.auditActive) return;
    v.auditActive = true;
    v.auditTimeLeft = 12.0;

    const streamWrap = document.getElementById('stream-wrapper');
    if (streamWrap && !document.getElementById('supervisor-audit-banner')) {
      const bar = document.createElement('div');
      bar.id = 'supervisor-audit-banner';
      bar.innerHTML = `
        <span>👁 【督察室同步鏡像監看中】嚴禁放行任何灰色違規訊號！</span>
        <span id="audit-timer-text">12.0s</span>
      `;
      streamWrap.parentNode.insertBefore(bar, streamWrap);
    }
    if (typeof playTone === 'function') {
      playTone(880, 0.08, 'square', 0.04);
      setTimeout(() => playTone(660, 0.1, 'square', 0.04), 90);
    }
  }

  function endSupervisorAudit(caughtViolation = false) {
    const v = ensureV590State();
    if (!v.auditActive) return;
    v.auditActive = false;
    v.auditTimeLeft = 0;

    const bar = document.getElementById('supervisor-audit-banner');
    if (bar) bar.remove();

    if (caughtViolation) {
      state.harmony = Math.max(0, state.harmony - 10);
      state.credits = Math.max(0, state.credits - 12);
      if (typeof showToast === 'function') {
        showToast('🚨 【督察抽查抓現行】鏡像監看期間放行異常訊息！扣除獎金 -₡12、和諧度 -10%', 'danger');
      }
      if (typeof playTone === 'function') playTone(110, 0.25, 'sawtooth', 0.06);
    } else {
      state.credits += 10;
      if (typeof showToast === 'function') {
        showToast('👁 【督察抽查通過】鏡像監看零失誤，獲得即時績效獎勵 +₡10！', 'success');
      }
      if (typeof playTone === 'function') playTone(784, 0.14, 'triangle', 0.04);
    }
    if (typeof updateDashboardUI === 'function') updateDashboardUI();
  }

  // 放行安全市民封包時，排程一則溫暖的「後續回信」；若在督察監看期放行道德/違規封包則抓現行
  const CITIZEN_ECHO_REPLIES = [
    { sender: '陳小雅 (第4區紡織廠)', channel: '市民私信', text: '【已讀回信】爸剛到廠門口了，熱飯還溫著！謝謝你剛剛放過那條訊息，祝好人平安。' },
    { sender: '李伯伯 (舊城區鍋爐房)', channel: '鄰里頻道', text: '【已讀回信】多虧剛才那條通知及時送到，三棟樓的老人今晚都領到備用煤塊了！' },
    { sender: '周醫師 (第七平民診所)', channel: '醫療聯絡', text: '【已讀回信】退燒藥已經順利送到發燒孩子手裡了，感謝終端機那頭願意網開一面的人。' }
  ];

  if (typeof evaluatePacketCrossedTop === 'function') {
    const _v590OrigEval = evaluatePacketCrossedTop;
    evaluatePacketCrossedTop = function(pkt, isFastAllowed = false) {
      const v = ensureV590State();
      if (!state.isTutorial && v.auditActive && pkt && (pkt.type === 'moral_dilemma' || pkt.type === 'violation' || pkt.type === 'impostor' || pkt.type === 'hex_trap')) {
        _v590OrigEval(pkt, isFastAllowed);
        endSupervisorAudit(true);
        return;
      }
      _v590OrigEval(pkt, isFastAllowed);

      // 若剛放行安全封包且機率觸發，14秒後在通訊流注入一則「市民生活餘韻回信」
      if (!state.isTutorial && pkt && pkt.type === 'safe' && v.citizenEchoQueue.length === 0 && Math.random() < 0.28) {
        const reply = CITIZEN_ECHO_REPLIES[Math.floor(Math.random() * CITIZEN_ECHO_REPLIES.length)];
        v.citizenEchoQueue.push({ delay: 14, template: reply });
      }
    };
  }

  if (typeof mainGameLoop === 'function') {
    const _v590OrigLoop = mainGameLoop;
    mainGameLoop = function(now) {
      _v590OrigLoop(now);
      if (!state.isShiftRunning || state.isTutorial) return;

      const v = ensureV590State();
      const dtApprox = 0.016;

      // 第2天起，在執勤中段觸發一次12秒「督察室同步鏡像監看」
      if (state.day >= 2 && v.auditTriggeredDay !== state.day && state.shiftTimeLeft < 36 && state.shiftTimeLeft > 22) {
        v.auditTriggeredDay = state.day;
        startSupervisorAudit();
      }

      if (v.auditActive) {
        v.auditTimeLeft = Math.max(0, v.auditTimeLeft - dtApprox);
        const timerEl = document.getElementById('audit-timer-text');
        if (timerEl) timerEl.textContent = `${v.auditTimeLeft.toFixed(1)}s`;
        if (v.auditTimeLeft <= 0) {
          endSupervisorAudit(false);
        }
      }

      // 處理市民已讀回信注入
      if (v.citizenEchoQueue.length > 0) {
        v.citizenEchoQueue[0].delay -= dtApprox;
        if (v.citizenEchoQueue[0].delay <= 0) {
          const item = v.citizenEchoQueue.shift();
          if (typeof spawnPacket === 'function') {
            spawnPacket({
              type: 'safe',
              sender: item.template.sender,
              channel: item.template.channel,
              text: item.template.text,
              ip: '10.44.19.82',
              isVip: false
            });
          }
        }
      }
    };
  }

  // -----------------------------------------------------------------------
  // 階段 4：夜間「睡前家庭互動 3 選 1」與「妹妹病弱咳嗽聲效」
  // -----------------------------------------------------------------------
  function playWeakCoughCue() {
    if (typeof playTone !== 'function') return;
    playTone(190, 0.07, 'sawtooth', 0.03);
    setTimeout(() => playTone(145, 0.09, 'triangle', 0.035), 110);
  }

  function mountBedtimeRitualUI() {
    const famPanel = document.getElementById('family-status-panel');
    if (!famPanel) return;

    let box = document.getElementById('bedtime-ritual-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'bedtime-ritual-box';
      famPanel.appendChild(box);
    }

    const v = ensureV590State();
    const alreadyDone = v.bedtimeDoneDay === state.day;

    box.innerHTML = `
      <div style="font-size:0.76rem; font-weight:bold; color:#ffd166;">🕯️ 熄燈前的最後十分鐘（每晚免費互動 1 次）</div>
      <div style="font-size:0.7rem; opacity:0.85; margin-top:2px;">${alreadyDone ? '✓ 今晚已陪過家人，準備迎接明日執勤。' : '在冷清的 404B 室裡，你決定把睡前僅剩的精力花在：'}</div>
      <button class="bedtime-choice-btn" data-ritual="story" ${alreadyDone ? 'disabled' : ''}>
        📖 替小語念一段藏起來的舊童話書（小語精神轉好，明日抉擇更堅定）
      </button>
      <button class="bedtime-choice-btn" data-ritual="coal" ${alreadyDone ? 'disabled' : ''}>
        🧱 陪母親把爐底煤渣壓成再生煤餅（明日母女保暖健康額外 +4%）
      </button>
      <button class="bedtime-choice-btn" data-ritual="smoke" ${alreadyDone ? 'disabled' : ''}>
        🚬 獨自在窗邊抽半根劣質捲菸盯著監視塔（明日開局額外恢復 +15% 算力）
      </button>
    `;

    box.querySelectorAll('.bedtime-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const curV = ensureV590State();
        if (curV.bedtimeDoneDay === state.day) return;
        curV.bedtimeDoneDay = state.day;
        const type = btn.getAttribute('data-ritual');

        if (type === 'story') {
          curV.moraleSteadfast = true;
          if (state.family) state.family.sisHealth = Math.min(100, state.family.sisHealth + 3);
          if (typeof showToast === 'function') showToast('📖 小語聽著故事安穩睡著了，她的呼吸平穩了許多。', 'success');
        } else if (type === 'coal') {
          curV.nextDayWarmthBonus = 4;
          if (typeof showToast === 'function') showToast('🧱 你和母親把煤渣壓成了三塊再生煤餅，明早屋裡會暖和些。', 'success');
        } else if (type === 'smoke') {
          curV.nextDayInkBonus = 15;
          if (typeof showToast === 'function') showToast('🚬 寒風吹散了腦袋的昏沉，明日開局終端算力額外 +15%。', 'info');
        }
        if (typeof playTone === 'function') playTone(440, 0.12, 'sine', 0.035);
        updateNightShopUI();
      });
    });
  }

  if (typeof updateNightShopUI === 'function') {
    const _v590OrigNightShop = updateNightShopUI;
    updateNightShopUI = function() {
      _v590OrigNightShop();
      mountBedtimeRitualUI();
      if (state.family && state.family.sisHealth < 45) {
        playWeakCoughCue();
      }
    };
  }

  // -----------------------------------------------------------------------
  // 階段 5：終局《#NA-404-771 終身檔案首尾對照表》
  // -----------------------------------------------------------------------
  if (typeof triggerEnding === 'function') {
    const _v590OrigTriggerEnding = triggerEnding;
    triggerEnding = function(key) {
      _v590OrigTriggerEnding(key);
      const cardsEl = document.getElementById('ending-epilogue-cards');
      if (!cardsEl) return;

      let compBox = document.getElementById('ending-dossier-comparison');
      if (!compBox) {
        compBox = document.createElement('div');
        compBox.id = 'ending-dossier-comparison';
        cardsEl.parentNode.insertBefore(compBox, cardsEl.nextSibling);
      }

      const momHp = state.family ? state.family.momHealth : 0;
      const sisHp = state.family ? state.family.sisHealth : 0;
      const arrestCnt = state.totalArrestedAllDays || 0;
      const moralCnt = state.moralAllowedCount || 0;

      compBox.innerHTML = `
        <div style="font-weight:bold; color:#ffe866; letter-spacing:0.6px;">🪪 #NA-404-771 終身監管檔案首尾對照（DAY 01 ➔ DAY 0${state.day || 7}）</div>
        <div class="dossier-comp-grid">
          <div class="dossier-comp-col">
            <div style="font-weight:bold; color:#a8dadc;">【第 1 日入職基準】</div>
            <div>• 身分：戴罪戴鐐見習審查員</div>
            <div>• 初始餘額：₡25（負債邊緣）</div>
            <div>• 母親／小語狀態：72% / 65%</div>
            <div>• 系統評語：亟待觀察的前報社殘黨</div>
          </div>
          <div class="dossier-comp-col">
            <div style="font-weight:bold; color:#ffd166;">【第 ${state.day || 7} 日終局結算】</div>
            <div>• 累積逮捕 ${arrestCnt} 人｜良心放行 ${moralCnt} 次</div>
            <div>• 結餘資金：₡${state.credits}｜和諧度：${state.harmony}%</div>
            <div>• 母親／小語最終狀態：${momHp}% / ${sisHp}%</div>
            <div>• 終期定性：${(ENDINGS_DATA[key] && ENDINGS_DATA[key].title) || '已歸檔'}</div>
          </div>
        </div>
      `;
    };
  }
})();


// =========================================================================
// v6.00 16-Bit 復古像素動畫引擎（完整重繪全部 12 結局 × 三幕共 36 組像素場景）
// 具備離屏 160x95 像素緩衝、角色精靈繪製、車廂橫向構圖、光影粒子與電影壓條
// =========================================================================
(function initV600PixelCinemaEngine() {
  const PW = 160;
  const PH = 95;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = PW;
  offCanvas.height = PH;
  const pctx = offCanvas.getContext('2d');
  pctx.imageSmoothingEnabled = false;

  // 像素基礎繪圖原語
  function px(x, y, w, h, col) {
    pctx.fillStyle = col;
    pctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function clearBg(col) {
    pctx.fillStyle = col;
    pctx.fillRect(0, 0, PW, PH);
  }

  // 繪製像素角色精靈（站姿或坐姿，含頭髮、膚色、外套、圍巾、手部動作、脚鐐火花）
  function drawPixelPerson(opts) {
    const {
      x, y,
      hair = '#1a1c24',
      skin = '#f0c4a0',
      coat = '#3a4a3c',
      pants = '#1e242b',
      scarf = null,
      pose = 'stand', // 'stand' | 'sit' | 'walk' | 'desk' | 'run'
      frame = 0,
      hasShackle = false,
      holding = null, // 'book' | 'pen' | 'bag' | 'lamp' | 'flag' | 'cup'
      scale = 1
    } = opts;

    pctx.save();
    pctx.translate(Math.round(x), Math.round(y));
    if (scale !== 1) pctx.scale(scale, scale);

    const bob = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / 6) % 2) : (Math.floor(frame / 28) % 2 === 0 ? 0 : 1);

    if (pose === 'sit') {
      // 坐姿人物（參考車廂長椅乘客/母親/小語）
      px(-3, -15 + bob, 6, 3, hair);
      px(-2, -12 + bob, 5, 4, skin);
      px(1, -11 + bob, 1, 1, '#111'); // 眼睛
      if (scarf) px(-3, -8 + bob, 6, 2, scarf);
      px(-3, -7 + bob, 6, 7, coat);
      px(-2, 0, 7, 3, pants); // 大腿前伸
      px(3, 2, 2, 5, pants);  // 小腿下垂
      px(3, 7, 3, 1, '#111'); // 鞋子
    } else if (pose === 'desk') {
      // 坐在終端桌前操作
      px(-3, -16 + bob, 6, 3, hair);
      px(-2, -13 + bob, 5, 4, skin);
      px(1, -12 + bob, 1, 1, '#111');
      px(-3, -9 + bob, 6, 8, coat);
      px(2, -6 + (Math.floor(frame / 8) % 2), 4, 2, skin); // 敲鍵盤/蓋章手
    } else {
      // 站立 / 行走 / 奔跑
      const step = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / 5) % 2 === 0 ? -1 : 1) : 0;
      px(-3, -21 + bob, 6, 3, hair);
      px(-2, -18 + bob, 5, 4, skin);
      px(1, -17 + bob, 1, 1, '#111');
      if (scarf) px(-3, -14 + bob, 6, 2, scarf);
      px(-3, -13 + bob, 6, 8, coat);
      // 雙腿
      px(-2 + step, -5, 2, 5, pants);
      px(1 - step, -5, 2, 5, pants);
      px(-2 + step, 0, 3, 1, '#111');
      px(1 - step, 0, 3, 1, '#111');

      // 手持物件
      if (holding === 'book') {
        px(2, -12 + bob, 4, 3, '#f4eed8');
        px(3, -11 + bob, 2, 1, '#555');
      } else if (holding === 'bag') {
        px(-5, -12 + bob, 3, 5, '#4b382a');
      } else if (holding === 'lamp') {
        px(3, -9 + bob, 2, 3, '#ffd166');
      } else if (holding === 'flag') {
        px(3, -22 + bob, 1, 16, '#8d6e63');
        px(4, -22 + bob, 7, 5, '#e63946');
      } else if (holding === 'cup') {
        px(3, -12 + bob, 2, 2, '#d9d9d9');
      }

      if (hasShackle) {
        px(1 - step, -1, 3, 1, '#ff9f1c');
        if (Math.floor(frame / 4) % 3 === 0) {
          px(4 - step, -2, 1, 1, '#66e0ff');
        }
      }
    }
    pctx.restore();
  }

  // 繪製像素雪花 / 火星粒子
  function drawParticles(t, count, color, vx, vy, size = 1) {
    pctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = ((i * 37 + t * vx + Math.sin(t * 0.04 + i) * 4) % PW + PW) % PW;
      const y = ((i * 23 + t * vy) % PH + PH) % PH;
      pctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }

  // 繪製車廂橫向像素背景（參考用戶附圖：頂部吊環、窗外滾動風景、藍色長椅）
  function drawTrainCarriage(t, skyCol, hillCol, treeCol, isSunny = false) {
    // 窗外遠景
    px(0, 12, PW, 36, skyCol);
    if (isSunny) {
      px(124, 16, 8, 8, '#fff3b0');
    } else {
      // 遠處監視塔剪影與探照燈光束
      px(126, 22, 5, 22, '#1d2630');
      px(124, 19, 9, 4, '#2b3642');
      pctx.fillStyle = 'rgba(255, 248, 200, 0.16)';
      pctx.beginPath();
      pctx.moveTo(126, 21);
      pctx.lineTo(95 + Math.sin(t * 0.03) * 14, 46);
      pctx.lineTo(112 + Math.sin(t * 0.03) * 14, 46);
      pctx.closePath();
      pctx.fill();
    }

    // 窗外滾動山巒與電線桿
    for (let i = 0; i < 6; i++) {
      const hx = ((i * 36 - t * 0.6) % (PW + 36) + (PW + 36)) % (PW + 36) - 18;
      px(hx, 34, 28, 12, hillCol);
      px(hx + 6, 30, 16, 4, hillCol);
    }
    const poleX = ((PW - (t * 2.2) % (PW + 40)));
    px(poleX, 12, 2, 34, treeCol);
    px(poleX - 3, 17, 8, 1, treeCol);

    // 車廂內壁與頂棚
    px(0, 0, PW, 14, '#4a4238');
    px(0, 13, PW, 2, '#2b2620');
    // 車窗框間隔立柱
    px(0, 14, 10, 34, '#5c5346');
    px(52, 14, 14, 34, '#5c5346');
    px(108, 14, 12, 34, '#5c5346');
    px(150, 14, 10, 34, '#5c5346');

    // 車廂內警示牌與海報
    px(55, 20, 8, 10, '#e6dec8');
    px(57, 22, 4, 4, '#e63946');
    px(111, 19, 6, 8, '#ffd166');

    // 頂部扶手橫桿與吊環
    px(8, 16, PW - 16, 1, '#9e9e9e');
    for (let rx = 20; rx <= 140; rx += 22) {
      const sway = Math.round(Math.sin(t * 0.08 + rx) * 1);
      px(rx, 17, 1, 3, '#757575');
      px(rx - 1 + sway, 20, 3, 3, '#d9d9d9');
    }

    // 車廂地板與藍色長椅
    px(0, 46, PW, 49, '#3b3734');
    px(0, 62, PW, 33, '#524d48');
    // 陽光地板光斑
    if (isSunny) {
      px(16, 65, 30, 18, 'rgba(255, 245, 200, 0.22)');
      px(72, 65, 30, 18, 'rgba(255, 245, 200, 0.22)');
    }
    // 藍色乘客長椅
    px(10, 48, 42, 12, '#2b5b84');
    px(10, 56, 42, 4, '#1d3f5c');
    px(108, 48, 42, 12, '#2b5b84');
    px(108, 56, 42, 4, '#1d3f5c');
  }

  // 繪製監視塔 404 號工位場景
  function drawWorkstationRoom(t, alertMode = false, sunnyOutside = false) {
    clearBg('#121816');
    // 窗外景色
    px(14, 10, 56, 34, sunnyOutside ? '#7ec8e3' : '#0b192c');
    if (sunnyOutside) {
      px(52, 14, 7, 7, '#fff3b0');
    } else {
      drawParticles(t, 18, '#cfe8f3', 0.2, 0.4, 1);
    }
    // 窗框
    px(41, 10, 2, 34, '#2b3330');
    px(14, 26, 56, 2, '#2b3330');

    // 辦公桌與 CRT 終端機
    px(10, 54, 140, 26, '#2e2620');
    px(86, 30, 34, 24, '#3d423e'); // 顯示器外殼
    px(89, 33, 28, 17, alertMode ? (Math.floor(t / 6) % 2 === 0 ? '#800f2f' : '#d90429') : '#082915'); // 螢幕
    // 螢幕綠字波紋
    px(92, 36, 18, 1, alertMode ? '#fff' : '#38b000');
    px(92, 40, 22, 1, alertMode ? '#ffd166' : '#70e000');
    px(92, 44, 14, 1, alertMode ? '#fff' : '#38b000');
    // 印章與文件
    px(68, 49, 10, 5, '#e8e2d0');
    px(124, 48, 5, 6, '#d90429');
  }

  // 繪製國宅 404B 室內場景
  function drawHome404B(t, warmFire = true) {
    clearBg('#1b1613');
    // 結霜窗戶
    px(18, 12, 38, 30, '#102538');
    px(36, 12, 2, 30, '#4a3b32');
    px(18, 26, 38, 2, '#4a3b32');
    // 壁爐
    px(104, 26, 34, 34, '#3d2c24');
    px(112, 40, 18, 20, '#120d0b');
    if (warmFire) {
      const flicker = Math.floor(t / 4) % 2;
      px(115, 49 - flicker, 12, 11 + flicker, '#f77f00');
      px(118, 52, 6, 8, '#fcbf49');
    } else {
      px(115, 57, 12, 3, '#555'); // 熄滅爐灰
    }
    // 地板與木桌
    px(0, 60, PW, 35, '#2b211a');
    px(44, 48, 36, 12, '#4f3a2d');
  }

  // 核心 36 幕像素場景渲染器
  function renderPixelAct(key, act, t) {
    pctx.save();

    // 1. 和諧歸零：七號礦區
    if (key === 'harmony_zero') {
      if (act === 0) {
        drawWorkstationRoom(t, true, false);
        drawPixelPerson({ x: 64, y: 58, coat: '#3a4a3c', hasShackle: true, frame: t });
        drawPixelPerson({ x: 34, y: 58, hair: '#111', coat: '#1b263b', frame: t }); // 特警
        drawPixelPerson({ x: 132, y: 58, hair: '#111', coat: '#1b263b', frame: t });
      } else if (act === 1) {
        drawTrainCarriage(t, '#1d2d44', '#3e5c76', '#0d1b2a', false);
        drawPixelPerson({ x: 26, y: 51, coat: '#415a77', pose: 'sit', frame: t });
        drawPixelPerson({ x: 42, y: 51, coat: '#2b3a4a', pose: 'sit', frame: t });
        drawPixelPerson({ x: 82, y: 58, coat: '#3a4a3c', hasShackle: true, frame: t });
        drawParticles(t, 22, '#dceefb', -1.8, 0.6, 1);
      } else {
        clearBg('#1c2530');
        px(0, 56, PW, 39, '#8da9c4'); // 雪地
        px(120, 18, 8, 38, '#0d131a'); // 礦井高塔
        px(117, 15, 14, 4, '#e63946');
        drawPixelPerson({ x: 35 + ((t * 0.25) % 70), y: 58, coat: '#4a5568', pose: 'walk', hasShackle: true, frame: t });
        px(44 + ((t * 0.25) % 70), 50, 14, 8, '#2d3748'); // 礦車
        drawParticles(t, 45, '#f0f4f8', -1.4, 0.9, 1);
      }
    }

    // 2. 寒夜熄燈
    else if (key === 'family_perished') {
      if (act === 0) {
        drawHome404B(t, false);
        px(54, 45, 8, 3, '#e8e2d0'); // 未兌換藥券
        drawParticles(t, 28, '#cfe8f3', -0.5, 0.6, 1);
      } else if (act === 1) {
        clearBg('#0b1320');
        px(0, 62, PW, 33, '#cad2c5');
        px(34, 22, 2, 40, '#4a4e69'); // 路燈
        px(32, 20, 6, 3, '#ffd166');
        drawPixelPerson({ x: 40 + Math.min(55, t * 0.22), y: 63, coat: '#2f3e46', scarf: '#6c757d', pose: 'walk', holding: 'bag', frame: t });
        drawParticles(t, 36, '#ffffff', -0.6, 0.8, 1);
      } else {
        drawWorkstationRoom(t, false, false);
        drawPixelPerson({ x: 82, y: 56, coat: '#2b303a', pose: 'desk', frame: t });
        px(80, 49, 2, 2, '#ffd166'); // 模範獎章
      }
    }

    // 3. 黎明破曉：全城起義
    else if (key === 'rebellion_victory') {
      if (act === 0) {
        drawWorkstationRoom(t, false, false);
        px(89, 33, 28, 17, '#ffb703'); // 金色廣播波
        drawPixelPerson({ x: 80, y: 56, coat: '#3a4a3c', pose: 'desk', frame: t });
        drawParticles(t, 20, '#ffd166', 0.2, -0.7, 1);
      } else if (act === 1) {
        clearBg('#2b2d42');
        px(0, 60, PW, 35, '#4a4e69');
        px(18, 22, 34, 38, '#1d202f'); // 大樓
        px(108, 26, 38, 34, '#1d202f');
        drawPixelPerson({ x: 58, y: 61, coat: '#457b9d', holding: 'flag', pose: 'walk', frame: t }); // 老周舉旗
        drawPixelPerson({ x: 82, y: 61, coat: '#3a4a3c', pose: 'walk', frame: t });
        drawParticles(t, 26, '#ff9f1c', 0.4, -0.8, 1);
      } else {
        clearBg('#8ecae6');
        px(126, 14, 10, 10, '#ffb703'); // 朝陽
        px(0, 62, PW, 33, '#90be6d');
        drawPixelPerson({ x: 54, y: 62, hair: '#4a4e69', coat: '#6d597a', frame: t }); // 母親
        drawPixelPerson({ x: 74 + Math.sin(t * 0.08) * 14, y: 62, hair: '#5c4033', coat: '#f28482', pose: 'run', frame: t }); // 小語奔跑
      }
    }

    // 4. 燃燒的報頭：真相殉道者
    else if (key === 'truth_martyr') {
      if (act === 0) {
        drawWorkstationRoom(t, true, false);
        // 紅色雷射瞄準線
        px(14, 18, 66, 1, '#ff0055');
        drawPixelPerson({ x: 80, y: 56, coat: '#3a4a3c', pose: 'desk', frame: t });
        drawParticles(t, 24, '#ffbe0b', 0.5, -0.9, 1);
      } else if (act === 1) {
        clearBg('#141115');
        px(0, 62, PW, 33, '#2b262d');
        drawPixelPerson({ x: 46, y: 62, coat: '#4a4e69', holding: 'lamp', frame: t });
        drawPixelPerson({ x: 74, y: 62, coat: '#6d597a', holding: 'flag', frame: t });
        drawPixelPerson({ x: 102, y: 62, coat: '#3d405b', holding: 'lamp', frame: t });
        drawParticles(t, 35, '#f8f9fa', 0.3, 0.5, 1); // 滿天傳單雪片
      } else {
        clearBg('#22223b');
        px(0, 64, PW, 31, '#4a4e69');
        // 博物館玻璃展示櫃
        px(62, 26, 36, 38, 'rgba(144, 224, 239, 0.25)');
        px(70, 36, 20, 14, '#082915');
        px(72, 39, 14, 1, '#70e000');
        drawPixelPerson({ x: 44, y: 64, coat: '#9a8c98', frame: t });
        drawPixelPerson({ x: 114, y: 64, coat: '#c9ada7', frame: t });
      }
    }

    // 5. 資訊審查總局局長
    else if (key === 'loyal_director') {
      if (act === 0) {
        clearBg('#1b1b1e');
        px(24, 52, 112, 14, '#3d251e'); // 會議長桌
        drawPixelPerson({ x: 76, y: 52, coat: '#111317', scarf: '#ffd166', frame: t }); // 黑制服林默
        drawPixelPerson({ x: 108, y: 54, coat: '#2b2d42', frame: t }); // 低頭的陳科長
      } else if (act === 1) {
        drawHome404B(t, true);
        px(18, 12, 38, 30, '#3a506b'); // 豪華暖氣窗景
        drawPixelPerson({ x: 86, y: 58, hair: '#5c4033', coat: '#e07a5f', pose: 'sit', frame: t }); // 小語看畫冊
        drawPixelPerson({ x: 52, y: 60, hair: '#4a4e69', coat: '#6d597a', frame: t }); // 母親背身
      } else {
        clearBg('#0b132b');
        // 巨幅監控牆
        for (let sx = 16; sx <= 120; sx += 26) {
          px(sx, 14, 22, 14, '#082915');
          px(sx + 2, 17, 14, 1, '#38b000');
          px(sx, 32, 22, 14, '#082915');
          px(sx + 2, 35, 16, 1, '#ffb703');
        }
        px(0, 64, PW, 31, '#1c2541');
        drawPixelPerson({ x: 80, y: 64, coat: '#0b090a', frame: t }); // 背對鏡頭俯瞰全城
      }
    }

    // 6. 黑金大亨：自由港的逃亡者
    else if (key === 'black_gold_tycoon') {
      if (act === 0) {
        drawHome404B(t, true);
        px(54, 43, 14, 5, '#582f0e'); // 裝滿金券的皮箱
        px(72, 46, 4, 2, '#ffd166');  // 黃銅鑰匙
        drawPixelPerson({ x: 42, y: 60, coat: '#3a4a3c', holding: 'bag', frame: t });
      } else if (act === 1) {
        clearBg('#0d1b2a');
        px(0, 58, PW, 37, '#1b263b'); // 黑色海浪
        px(24, 34, 112, 24, '#2b2d42'); // 破冰輪船身
        px(42, 22, 24, 12, '#415a77'); // 艦橋
        drawPixelPerson({ x: 84, y: 34, coat: '#3a4a3c', frame: t });
        drawPixelPerson({ x: 96, y: 34, coat: '#6d597a', frame: t });
        drawPixelPerson({ x: 106, y: 36, coat: '#f28482', scale: 0.85, frame: t });
        drawParticles(t, 30, '#e0fbfc', -1.5, 0.7, 1);
      } else {
        clearBg('#90e0ef');
        px(124, 12, 10, 10, '#ffd166');
        px(0, 62, PW, 33, '#52b788');
        px(16, 24, 48, 38, '#f8f9fa'); // 白色洋房
        px(14, 20, 52, 5, '#e76f51');  // 紅屋頂
        px(72, 58, 4, 4, '#e63946');   // 山茶花
        px(84, 58, 4, 4, '#e63946');
        drawPixelPerson({ x: 96, y: 62, coat: '#6d597a', pose: 'sit', frame: t });
        drawPixelPerson({ x: 118 + Math.sin(t * 0.07) * 10, y: 62, coat: '#f28482', pose: 'run', frame: t });
      }
    }

    // 7. 雙面幽靈
    else if (key === 'double_agent_ghost') {
      if (act === 0) {
        drawWorkstationRoom(t, false, true);
        drawPixelPerson({ x: 56, y: 58, coat: '#1b263b', frame: t }); // 林默敬禮
        drawPixelPerson({ x: 34, y: 58, coat: '#2b2d42', frame: t }); // 陳科長點頭
      } else if (act === 1) {
        drawWorkstationRoom(t, false, false);
        px(89, 33, 28, 17, '#03045e'); // 幽藍暗網螢幕
        px(92, 37, 20, 1, '#00f5d4');
        px(92, 42, 16, 1, '#00bbf9');
        drawPixelPerson({ x: 80, y: 56, coat: '#2b2d42', pose: 'desk', frame: t });
      } else {
        clearBg('#1d3557');
        px(0, 64, PW, 31, '#0b132b');
        px(64, 16, 32, 48, '#2b2d42'); // 監視塔巨窗
        px(68, 22, 24, 28, '#457b9d');
        px(24, 58, 112, 4, '#00f5d4'); // 加密進度條 99.9%
      }
    }

    // 8. 沉默的守望者
    else if (key === 'silent_watchman') {
      if (act === 0) {
        drawWorkstationRoom(t, false, false);
        px(52, 49, 12, 5, '#f8f9fa'); // 乾淨卷宗
        px(55, 50, 5, 2, '#d90429');  // REASSIGNED 紅章
        drawPixelPerson({ x: 36, y: 58, coat: '#2b2d42', frame: t });
      } else if (act === 1) {
        drawTrainCarriage(t, '#caf0f8', '#90e0ef', '#2d6a4f', true);
        drawPixelPerson({ x: 32, y: 51, coat: '#3a4a3c', pose: 'sit', holding: 'book', frame: t }); // 看小語畫的太陽信紙
      } else {
        clearBg('#081c15');
        // 翠綠與紫紅像素極光
        for (let ax = 0; ax < PW; ax += 4) {
          const wave = Math.sin(ax * 0.06 + t * 0.04) * 8;
          px(ax, 12 + wave, 4, 14, ax % 8 === 0 ? 'rgba(82, 183, 136, 0.55)' : 'rgba(181, 23, 158, 0.45)');
        }
        px(0, 62, PW, 33, '#d8f3dc'); // 冰原雪地
        px(46, 36, 38, 26, '#582f0e'); // 氣象站木屋
        px(54, 44, 10, 8, '#ffd166');  // 溫暖黃窗
        px(108, 32, 2, 30, '#adb5bd'); // 風速儀杆
        drawPixelPerson({ x: 96, y: 62, coat: '#3a4a3c', scarf: '#e63946', frame: t });
      }
    }

    // 9. 寒冬倖存者
    else if (key === 'winter_survivor') {
      if (act === 0) {
        drawWorkstationRoom(t, false, false);
        drawPixelPerson({ x: 66, y: 58, coat: '#3a4a3c', frame: t });
        px(32, 36, 8, 12, '#adb5bd'); // 打卡機
      } else if (act === 1) {
        clearBg('#2b2d42');
        px(0, 62, PW, 33, '#4a4e69');
        drawPixelPerson({ x: 52, y: 62, coat: '#6d597a', holding: 'cup', frame: t }); // 母親
        drawPixelPerson({ x: 72, y: 62, coat: '#e07a5f', holding: 'cup', frame: t }); // 王大姐
        drawPixelPerson({ x: 96, y: 62, coat: '#f28482', scarf: '#ffd166', scale: 0.85, frame: t }); // 小語
      } else {
        drawWorkstationRoom(t, false, true);
        drawPixelPerson({ x: 80, y: 56, coat: '#3a4a3c', holding: 'cup', pose: 'desk', frame: t });
      }
    }

    // 10. 邊境擺渡人
    else if (key === 'border_ferryman') {
      if (act === 0) {
        clearBg('#0d1b2a');
        px(0, 62, PW, 33, '#e0fbfc');
        px(54, 58, 18, 4, '#2b2d42'); // 電纜維修井蓋
        drawPixelPerson({ x: 44, y: 62, coat: '#457b9d', holding: 'lamp', frame: t }); // 老周打手電筒
        drawPixelPerson({ x: 82, y: 62, coat: '#3a4a3c', frame: t });
        drawPixelPerson({ x: 96, y: 62, coat: '#6d597a', frame: t });
        drawParticles(t, 32, '#ffffff', -1.1, 0.8, 1);
      } else if (act === 1) {
        // 貨運列車木板車廂
        clearBg('#3d2c24');
        px(58, 16, 44, 34, '#caf0f8'); // 車門縫隙外雪松林
        drawParticles(t, 16, '#ffffff', -2.0, 0.4, 1);
        px(0, 60, PW, 35, '#2b1e16');
        drawPixelPerson({ x: 34, y: 60, coat: '#457b9d', holding: 'cup', frame: t }); // 老周遞熱水
        drawPixelPerson({ x: 112, y: 53, coat: '#6d597a', pose: 'sit', frame: t });
        drawPixelPerson({ x: 126, y: 53, coat: '#f28482', scarf: '#ffd166', pose: 'sit', frame: t });
      } else {
        clearBg('#ade8f4');
        px(126, 14, 10, 10, '#ffb703');
        px(0, 62, PW, 33, '#74c69d');
        px(22, 26, 64, 36, '#dda15e'); // 周氏無線電修理鋪
        px(28, 34, 24, 14, '#fefae0');
        drawPixelPerson({ x: 40, y: 48, coat: '#457b9d', pose: 'desk', frame: t }); // 老周溫羊奶
        drawPixelPerson({ x: 102, y: 62, coat: '#3a4a3c', holding: 'book', frame: t }); // 林默整理報稿
        drawPixelPerson({ x: 120, y: 62, coat: '#f28482', scale: 0.85, frame: t });
      }
    }

    // 11. 體制的年輕鷹犬
    else if (key === 'young_hawk') {
      if (act === 0) {
        clearBg('#1f1d24');
        px(36, 52, 88, 14, '#4a2c2a');
        px(68, 48, 16, 4, '#f8f9fa'); // 偽造認罪書
        drawPixelPerson({ x: 64, y: 52, coat: '#111317', frame: t });
        drawPixelPerson({ x: 96, y: 52, coat: '#2b2d42', frame: t }); // 陳科長遞金筆
      } else if (act === 1) {
        drawHome404B(t, true);
        px(18, 12, 38, 30, '#457b9d');
        drawPixelPerson({ x: 74, y: 53, coat: '#f28482', pose: 'sit', frame: t }); // 小語獨坐寬大沙發
      } else {
        clearBg('#2b2d42');
        px(0, 62, PW, 33, '#edf2f4');
        px(16, 26, 42, 36, '#4a4e69'); // 402B 舊屋
        px(30, 44, 14, 3, '#ffd166');  // 黃色封條
        drawPixelPerson({ x: 88 + Math.min(35, t * 0.15), y: 62, coat: '#0b090a', pose: 'walk', frame: t }); // 黑呢子大衣背影
      }
    }

    // 12. 南方郵電所（高度還原參考圖車廂橫向像素構圖）
    else {
      if (act === 0) {
        drawHome404B(t, true);
        px(28, 57, 10, 3, '#4cc9f0'); // 藍色調職信
        drawPixelPerson({ x: 56, y: 60, coat: '#3a4a3c', holding: 'book', frame: t });
      } else if (act === 1) {
        // 參考圖經典車廂橫向像素構圖！
        drawTrainCarriage(t, '#bde0fe', '#80ed99', '#38a3a5', true);
        // 左側長椅乘客（戴帽老伯看手機）
        drawPixelPerson({ x: 24, y: 51, hair: '#adb5bd', coat: '#7f5539', pose: 'sit', frame: t });
        // 中央站立扶手旁的林默（翻閱家書，無腳鐐！）
        drawPixelPerson({ x: 68, y: 61, hair: '#1a1c24', coat: '#4f6d4e', holding: 'book', frame: t });
        // 右側長椅並肩坐著的妹妹小語與母親
        drawPixelPerson({ x: 118, y: 52, hair: '#5c4033', coat: '#e6ccb2', scarf: '#f28482', pose: 'sit', scale: 0.9, frame: t });
        drawPixelPerson({ x: 132, y: 51, hair: '#2b2d42', coat: '#9c6644', pose: 'sit', frame: t });
      } else {
        clearBg('#90e0ef');
        px(124, 12, 10, 10, '#ffb703');
        px(0, 62, PW, 33, '#52b788');
        px(18, 24, 58, 38, '#bc4749'); // 紅磚郵電所
        px(26, 36, 22, 14, '#fefae0'); // 窗口
        drawPixelPerson({ x: 37, y: 50, coat: '#4f6d4e', pose: 'desk', frame: t }); // 林默蓋綠色郵戳
        drawPixelPerson({ x: 64, y: 62, hair: '#adb5bd', coat: '#6c584c', frame: t }); // 老農
        drawPixelPerson({ x: 108, y: 62, coat: '#6d597a', holding: 'cup', frame: t }); // 母親菜圃澆水
      }
    }

    pctx.restore();
  }

  // 覆寫 renderEndingCinemaCanvas，將 160x95 像素畫布放大至 640x380 並加上電影壓條與標題
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim.active) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 480 : 400;

    state.endingAnim.tick++;
    if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 2) {
      state.endingAnim.act++;
      state.endingAnim.staticBurst = 14;
      if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
    }

    const t = state.endingAnim.tick;
    const act = state.endingAnim.act;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    renderPixelAct(key, act, t);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(offCanvas, 0, 0, w, h);

    // 細微復古 CRT 掃描線與上下電影黑邊壓條
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let sy = 0; sy < h; sy += 4) {
      ctx.fillRect(0, sy, w, 1);
    }
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 26);
    ctx.fillRect(0, h - 28, w, 28);

    const roman = ['ACT I', 'ACT II', 'ACT III'][act] || 'ACT I';
    ctx.fillStyle = data.stampColor || '#66ff99';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // PIXEL ARCHIVE — ${data.docCode || '#NA-404-771'}`, 14, 17);
    ctx.fillStyle = '#e8e2d0';
    ctx.fillText(data.title || '', 14, h - 10);

    // 換幕瞬間雜訊閃爍
    if (state.endingAnim.staticBurst > 0) {
      state.endingAnim.staticBurst--;
      ctx.fillStyle = `rgba(255, 255, 255, ${state.endingAnim.staticBurst * 0.035})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  };
})();


// =========================================================================
// v6.10 高精細 320x190 像素電影引擎（開頭 4 幕 + 結尾 12 結局 × 3 幕 = 40 幕專屬分鏡）
// + 文學電影旁白字幕 + 劇情數值動態連動 + 徹底刪除重複「404工位」後日談卡片
// =========================================================================
(function initV610HighResPixelCinema() {
  const PW = 320;
  const PH = 190;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = PW;
  offCanvas.height = PH;
  const pctx = offCanvas.getContext('2d');
  pctx.imageSmoothingEnabled = false;

  function px(x, y, w, h, col) {
    pctx.fillStyle = col;
    pctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxOutline(x, y, w, h, fillCol, outCol = '#0b0d10') {
    px(x - 1, y - 1, w + 2, h + 2, outCol);
    px(x, y, w, h, fillCol);
  }

  function drawSkyBands(bands) {
    const bandH = Math.ceil(PH / bands.length);
    bands.forEach((col, idx) => {
      px(0, idx * bandH, PW, bandH + 1, col);
    });
  }

  function drawSpotlightCone(x1, y1, x2, y2, widthBottom, color = 'rgba(255, 248, 200, 0.14)') {
    pctx.save();
    pctx.fillStyle = color;
    pctx.beginPath();
    pctx.moveTo(x1 - 2, y1);
    pctx.lineTo(x1 + 2, y1);
    pctx.lineTo(x2 + widthBottom / 2, y2);
    pctx.lineTo(x2 - widthBottom / 2, y2);
    pctx.closePath();
    pctx.fill();
    pctx.restore();
  }

  function drawParticles(t, count, color, vx, vy, size = 2, maxY = PH) {
    pctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = ((i * 53 + t * vx + Math.sin(t * 0.035 + i) * 7) % PW + PW) % PW;
      const y = ((i * 31 + t * vy) % maxY + maxY) % maxY;
      pctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }

  function drawDetailedPerson(opts) {
    const {
      x, y,
      hair = '#181a20',
      skin = '#f2c6a0',
      skinShade = '#d49e75',
      coat = '#3c4f3d',
      coatShade = '#263427',
      pants = '#1b2028',
      scarf = null,
      pose = 'stand',
      frame = 0,
      hasShackle = false,
      holding = null,
      facing = 1,
      scale = 1,
      coughing = false
    } = opts;

    pctx.save();
    pctx.translate(Math.round(x), Math.round(y));
    pctx.scale(facing * scale, scale);

    const breathe = Math.floor(frame / 26) % 2;
    const walkStep = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / (pose === 'run' ? 4 : 6)) % 2 === 0 ? -3 : 3) : 0;
    const bob = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / 5) % 2) : breathe;
    const coughOffset = (coughing && Math.floor(frame / 10) % 4 === 0) ? 1 : 0;

    if (pose === 'sit') {
      pxOutline(-6, -34 + bob + coughOffset, 12, 6, hair);
      pxOutline(-5, -28 + bob + coughOffset, 10, 9, skin);
      px(-5, -21 + bob + coughOffset, 10, 2, skinShade);
      px(2, -25 + bob + coughOffset, 2, 2, '#111');
      if (scarf) {
        pxOutline(-6, -19 + bob, 12, 4, scarf);
        px(1, -16 + bob, 3, 6, scarf);
      }
      pxOutline(-6, -15 + bob, 12, 15, coat);
      px(-6, -15 + bob, 4, 15, coatShade);
      pxOutline(-4, 0, 14, 6, pants);
      pxOutline(6, 5, 5, 11, pants);
      pxOutline(6, 15, 7, 3, '#111');
    } else if (pose === 'desk') {
      pxOutline(-6, -36 + bob, 12, 6, hair);
      pxOutline(-5, -30 + bob, 10, 9, skin);
      px(2, -27 + bob, 2, 2, '#111');
      if (scarf) pxOutline(-6, -21 + bob, 12, 4, scarf);
      pxOutline(-6, -17 + bob, 12, 17, coat);
      px(-6, -17 + bob, 4, 17, coatShade);
      const armY = -12 + (Math.floor(frame / 7) % 3 === 0 ? -2 : 1);
      pxOutline(4, armY, 10, 4, coat);
      px(13, armY, 3, 3, skin);
    } else if (pose === 'crouch') {
      pxOutline(-6, -24 + bob + coughOffset, 12, 6, hair);
      pxOutline(-5, -18 + bob + coughOffset, 10, 8, skin);
      px(2, -15 + bob + coughOffset, 2, 2, '#111');
      pxOutline(-7, -10 + bob, 14, 10, coat);
    } else {
      pxOutline(-6, -45 + bob, 12, 7, hair);
      if (pose !== 'back') {
        pxOutline(-5, -38 + bob, 10, 9, skin);
        px(-5, -31 + bob, 10, 2, skinShade);
        px(2, -35 + bob, 2, 2, '#111');
      } else {
        pxOutline(-5, -38 + bob, 10, 9, hair);
      }
      if (scarf) {
        pxOutline(-6, -29 + bob, 12, 4, scarf);
        px(-4, -26 + bob, 3, 7, scarf);
      }
      pxOutline(-7, -25 + bob, 14, 17, coat);
      px(-7, -25 + bob, 4, 17, coatShade);
      if (pose !== 'back') {
        px(-1, -25 + bob, 3, 16, '#1f2421');
      }
      pxOutline(-5 + walkStep, -8, 4, 8, pants);
      pxOutline(1 - walkStep, -8, 4, 8, pants);
      pxOutline(-5 + walkStep, -1, 6, 3, '#111');
      pxOutline(1 - walkStep, -1, 6, 3, '#111');

      if (hasShackle) {
        px(0 - walkStep, -4, 6, 3, '#ff9f1c');
        px(1 - walkStep, -3, 2, 1, '#ff0055');
        if (Math.floor(frame / 4) % 3 === 0) {
          px(6 - walkStep, -6, 2, 2, '#66e0ff');
          px(8 - walkStep, -3, 1, 1, '#ffd166');
        }
      }

      if (holding === 'book' || holding === 'letter') {
        pxOutline(5, -24 + bob, 8, 6, holding === 'letter' ? '#90e0ef' : '#f4eed8');
        px(7, -22 + bob, 4, 1, '#555');
        px(7, -20 + bob, 4, 1, '#555');
      } else if (holding === 'bag') {
        pxOutline(-11, -22 + bob, 6, 10, '#582f0e');
        px(-10, -20 + bob, 4, 2, '#ffd166');
      } else if (holding === 'lamp') {
        px(6, -18 + bob, 4, 6, '#ffd166');
        px(4, -20 + bob, 8, 10, 'rgba(255, 209, 102, 0.28)');
      } else if (holding === 'flag') {
        px(6, -48 + bob, 2, 36, '#8d6e63');
        const wave = Math.floor(frame / 5) % 2;
        pxOutline(8, -48 + bob + wave, 16, 10, '#e63946');
        px(12, -45 + bob + wave, 6, 4, '#ffd166');
      } else if (holding === 'cup') {
        pxOutline(6, -23 + bob, 4, 5, '#e9ecef');
        px(7, -26 + bob, 1, 2, 'rgba(255,255,255,0.6)');
      } else if (holding === 'pen') {
        px(6, -23 + bob, 6, 2, '#ffd166');
      } else if (holding === 'rifle') {
        px(-4, -26 + bob, 14, 3, '#111');
        px(4, -30 + bob, 2, 8, '#111');
      }
    }
    pctx.restore();
  }

  function drawDetailedCarriage(t, skyCol, farCol, midCol, isSunny = false) {
    px(0, 22, PW, 74, skyCol);
    if (isSunny) {
      px(252, 30, 16, 16, '#fff3b0');
      px(249, 27, 22, 22, 'rgba(255, 243, 176, 0.25)');
    } else {
      px(256, 38, 10, 52, '#16202a');
      px(252, 32, 18, 7, '#243240');
      px(258, 34, 6, 3, '#ff4d4d');
      drawSpotlightCone(261, 35, 210 + Math.sin(t * 0.03) * 32, 96, 38, 'rgba(255, 248, 200, 0.16)');
    }

    for (let i = 0; i < 8; i++) {
      const bx = ((i * 52 - t * 0.45) % (PW + 60) + (PW + 60)) % (PW + 60) - 30;
      const bh = 24 + (i % 3) * 12;
      px(bx, 96 - bh, 42, bh, farCol);
      if (!isSunny) {
        px(bx + 8, 96 - bh + 6, 3, 3, '#ffd166');
        px(bx + 22, 96 - bh + 12, 3, 3, '#ffd166');
      }
    }
    const poleX = PW - ((t * 3.8) % (PW + 60));
    px(poleX, 22, 4, 74, midCol);
    px(poleX - 7, 32, 18, 2, midCol);
    px(0, 88, PW, 8, midCol);

    px(0, 0, PW, 24, '#3d362e');
    px(0, 22, PW, 3, '#221e19');
    px(44, 6, 48, 4, isSunny ? '#fffbe6' : '#a8dadc');
    px(210, 6, 48, 4, isSunny ? '#fffbe6' : '#a8dadc');

    px(0, 24, 18, 72, '#544b40');
    px(102, 24, 26, 72, '#544b40');
    px(216, 24, 24, 72, '#544b40');
    px(302, 24, 18, 72, '#544b40');

    pxOutline(108, 36, 14, 18, '#e8e2d0', '#2b2620');
    px(112, 40, 6, 6, '#e63946');
    pxOutline(221, 34, 14, 16, '#ffd166', '#2b2620');
    px(224, 38, 8, 2, '#111');

    px(16, 28, PW - 32, 2, '#9e9e9e');
    for (let rx = 36; rx <= 284; rx += 38) {
      const sway = Math.round(Math.sin(t * 0.08 + rx) * 2);
      px(rx, 30, 2, 6, '#757575');
      pxOutline(rx - 2 + sway, 36, 6, 6, 'transparent', '#dcdcdc');
    }

    px(0, 96, PW, 26, '#36322f');
    px(0, 122, PW, 68, '#4d4843');
    if (isSunny) {
      px(30, 128, 56, 36, 'rgba(255, 248, 210, 0.22)');
      px(140, 128, 56, 36, 'rgba(255, 248, 210, 0.22)');
    }
    pxOutline(18, 96, 84, 24, '#2b5b84', '#16324a');
    px(18, 114, 84, 6, '#1d3f5c');
    pxOutline(216, 96, 86, 24, '#2b5b84', '#16324a');
    px(216, 114, 86, 6, '#1d3f5c');
  }

  function drawDetailedWorkstation(t, alertMode = false, sunnyOutside = false) {
    px(0, 0, PW, PH, '#121816');
    for (let wy = 16; wy < 110; wy += 16) {
      px(0, wy, PW, 1, '#1b2421');
    }
    pxOutline(26, 20, 108, 68, sunnyOutside ? '#8ecae6' : '#0b192c', '#2b3330');
    if (sunnyOutside) {
      px(106, 28, 14, 14, '#fff3b0');
    } else {
      drawParticles(t, 24, '#dceefb', 0.3, 0.7, 2, 88);
    }
    px(79, 20, 3, 68, '#2b3330');
    px(26, 53, 108, 3, '#2b3330');

    pxOutline(16, 110, 288, 56, '#332922', '#1a1410');
    pxOutline(172, 58, 72, 52, '#434a46', '#1e2220');
    const scrCol = alertMode ? (Math.floor(t / 6) % 2 === 0 ? '#800f2f' : '#d90429') : '#062612';
    px(179, 64, 58, 36, scrCol);
    px(168, 110, 80, 14, alertMode ? 'rgba(217, 4, 41, 0.25)' : 'rgba(56, 176, 0, 0.18)');
    px(184, 70, 36, 2, alertMode ? '#fff' : '#38b000');
    px(184, 77, 46, 2, alertMode ? '#ffd166' : '#70e000');
    px(184, 84, 28, 2, alertMode ? '#fff' : '#38b000');
    px(184, 91, 40, 2, alertMode ? '#ffd166' : '#38b000');
    pxOutline(132, 100, 24, 10, '#e8e2d0', '#333');
    pxOutline(252, 98, 10, 12, '#d90429', '#111');
    pxOutline(268, 101, 8, 9, '#adb5bd', '#222');
  }

  function drawDetailedHome404B(t, warmFire = true, snowOutside = true) {
    px(0, 0, PW, PH, '#1c1613');
    for (let wy = 18; wy < 122; wy += 18) px(0, wy, PW, 1, '#261e1a');
    pxOutline(32, 22, 76, 62, snowOutside ? '#0f2537' : '#8ecae6', '#4a3b32');
    if (snowOutside) drawParticles(t, 18, '#e0fbfc', -0.4, 0.6, 2, 84);
    px(69, 22, 3, 62, '#4a3b32');
    px(32, 52, 76, 3, '#4a3b32');

    pxOutline(208, 48, 72, 74, '#4a352b', '#221712');
    px(224, 76, 40, 46, '#120d0b');
    if (warmFire) {
      const flk = Math.floor(t / 4) % 3;
      px(230, 96 - flk * 2, 28, 26 + flk * 2, '#f77f00');
      px(236, 103 - flk, 16, 19 + flk, '#fcbf49');
      px(192, 122, 104, 24, 'rgba(247, 127, 0, 0.16)');
    } else {
      px(228, 116, 32, 6, '#555');
    }
    px(0, 122, PW, 68, '#2c211b');
    pxOutline(88, 96, 76, 26, '#583e2e', '#261a12');
  }

  const V610_INTRO_ACTS = [
    {
      title: '第一幕：1984 寒冬・《晨星報》查封夜',
      subtitle: '輪轉印刷機被貼上內務部封條，未乾的報紙在冷風裡翻飛；你在特警押解下回望燃燒的鉛字盤，舊時代在那夜徹底熄燈。'
    },
    {
      title: '第二幕：國宅 404B・無聲的代價',
      subtitle: '煤爐火光在結霜的牆壁上明滅，小語裹著舊毛毯掩嘴輕咳；桌角那張紅字催租單與見底的氣喘藥瓶，比暴風雪更刺骨。'
    },
    {
      title: '第三幕：#NA-404-771・戴罪上崗',
      subtitle: '冷白審訊燈下，陳科長將戴罪立功協議推過鐵桌；沉重的電子腳鐐在右腳踝「喀嚓」合攏，亮起一圈冰冷的紅藍警示微光。'
    },
    {
      title: '第四幕：雪夜通勤・中央監視塔',
      subtitle: '頂端探照燈如巨獸瞳孔般掃過整座冰封城市，你踏進 404 號隔離間坐上轉椅——螢幕幽綠亮起，七日審判正式開始。'
    }
  ];

  if (typeof CUTSCENE_ACTS !== 'undefined' && Array.isArray(CUTSCENE_ACTS)) {
    for (let i = 0; i < 4; i++) {
      if (CUTSCENE_ACTS[i]) {
        CUTSCENE_ACTS[i].title = V610_INTRO_ACTS[i].title;
        CUTSCENE_ACTS[i].subtitle = V610_INTRO_ACTS[i].subtitle;
      }
    }
  }

  function renderIntroPixelAct(act, t) {
    pctx.save();
    if (act === 0) {
      drawSkyBands(['#0b0e14', '#161b26', '#212838']);
      px(0, 126, PW, 64, '#1b1f26');
      pxOutline(24, 34, 118, 92, '#2b303a', '#111');
      pxOutline(44, 54, 68, 56, '#495057', '#1a1d24');
      px(52, 66, 52, 8, '#ffd166');
      px(56, 68, 44, 3, '#d90429');
      const flk = Math.floor(t / 4) % 2;
      px(88, 92 - flk * 3, 22, 18 + flk * 3, '#f77f00');
      drawParticles(t, 22, '#f8f9fa', 0.9, -0.4, 3, 125);
      drawDetailedPerson({ x: 178, y: 128, hair: '#111', coat: '#1b263b', holding: 'rifle', pose: 'walk', frame: t });
      drawDetailedPerson({ x: 214, y: 128, coat: '#3c4f3d', pose: 'walk', facing: -1, frame: t });
      drawDetailedPerson({ x: 248, y: 128, hair: '#111', coat: '#1b263b', pose: 'walk', frame: t });
    } else if (act === 1) {
      drawDetailedHome404B(t, true, true);
      pxOutline(112, 88, 8, 8, '#4cc9f0', '#111');
      pxOutline(128, 92, 16, 4, '#ff4d4d', '#111');
      drawDetailedPerson({ x: 66, y: 118, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
      drawDetailedPerson({ x: 174, y: 122, hair: '#5c4033', coat: '#e6ccb2', scarf: '#f28482', pose: 'crouch', coughing: true, frame: t });
    } else if (act === 2) {
      drawSkyBands(['#14181d', '#1e242b', '#283038']);
      px(0, 126, PW, 64, '#1b2026');
      pxOutline(76, 98, 168, 28, '#3d444d', '#111');
      pxOutline(146, 92, 26, 6, '#f8f9fa', '#111');
      drawDetailedPerson({ x: 112, y: 126, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      drawDetailedPerson({ x: 204, y: 126, coat: '#3c4f3d', hasShackle: true, facing: -1, frame: t });
      pxOutline(236, 134, 68, 38, '#0b1318', '#ff4d4d');
      px(244, 154, 52, 8, '#495057');
      px(262, 152, 16, 12, '#ff9f1c');
      px(267, 155, 6, 6, Math.floor(t / 8) % 2 === 0 ? '#ff0055' : '#66e0ff');
    } else {
      drawSkyBands(['#070d17', '#0f1c2e', '#1a2d47']);
      pxOutline(218, 20, 44, 108, '#1b263b', '#090d14');
      pxOutline(210, 14, 60, 12, '#2b3a4a', '#090d14');
      px(234, 17, 12, 5, '#ff4d4d');
      drawSpotlightCone(240, 20, 110 + Math.sin(t * 0.03) * 65, 130, 68, 'rgba(255, 248, 200, 0.17)');
      px(0, 128, PW, 62, '#cad2c5');
      px(0, 124, PW, 4, '#4a4e69');
      drawDetailedPerson({ x: 64 + Math.min(115, t * 0.26), y: 128, coat: '#3c4f3d', scarf: '#6c757d', pose: 'walk', hasShackle: true, frame: t });
      drawParticles(t, 52, '#ffffff', -1.4, 1.1, 2);
    }
    pctx.restore();
  }

  renderCutsceneCanvas = function() {
    const canvas = document.getElementById('cutscene-canvas');
    if (!canvas || document.getElementById('intro-stage-cutscene').classList.contains('hidden')) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (!state.cutscene.paused) {
      state.cutscene.tick++;
      if (state.cutscene.tick % 460 === 0 && state.cutscene.act < 3) {
        state.cutscene.act++;
        if (typeof updateCutsceneUI === 'function') updateCutsceneUI();
      }
    }

    const t = state.cutscene.tick;
    const act = state.cutscene.act;
    renderIntroPixelAct(act, t);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(offCanvas, 0, 0, w, h);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'ACT IV / IV'][act] || 'ACT I / IV';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // 1984 ARCHIVE REEL — #NA-404-771`, 14, 16);
    ctx.fillStyle = '#a8dadc';
    ctx.fillText(V610_INTRO_ACTS[act].title, 14, h - 9);
    ctx.restore();
  };

  const V610_ENDING_SCRIPTS = {
    harmony_zero: {
      actTitles: ['第一幕：鐵鏽色的雪巷', '第二幕：無窗囚車的震顫', '第三幕：第七礦區的永夜'],
      captions: [
        '紅藍警燈把國宅樓下的積雪染成鐵鏽色，防爆盾撞開 404B 木門時，你腳踝上的拘束環正發出刺耳的過載蜂鳴。',
        '裝甲囚車沿著結冰的北境公路顛簸前行，鐵柵小窗外，新奧托里亞的探照燈光柱在風雪裡一點點被吞沒。',
        '極北第七號瀝青礦區沒有黎明，你推著沉重的煤車走進暴風雪，身後探照燈塔在灰暗天幕下冷酷地來回掃視。'
      ],
      finalCard: { tag: '🪨 極北礦區石壁刻痕', text: '多年後礦井塌方清理時，工人在七號坑道最深處的岩壁上發現一行用煤塊刻下的小字：「小語，別怕黑，哥哥在看星星。」' }
    },
    family_perished: {
      actTitles: ['第一幕：熄滅的爐灰', '第二幕：滑落的藥袋', '第三幕：不會流淚的齒輪'],
      captions: [
        '壁爐裡最後一點橘紅餘燼徹底冷成白灰，寒風從窗縫鑽進 404B 室，吹動桌角那張還沒來得及兌換的半價藥券。',
        '你頂著暴風雪提著剛買到的吸入劑推開家門，昏黃路燈下，紙袋從你瞬間僵硬的指縫間無聲滑落雪地。',
        '你沒有逃跑也沒有哭喊，只是準時回到終端機前機械地抬手蓋章，胸前的模範忠誠獎章在冷綠螢幕光下泛著寒意。'
      ],
      finalCard: { tag: '🎟️ 泛黃的半價藥券存根', text: '那張蓋著第七平民診所藍色印章的藥券始終夾在你的舊筆記本裡，紙角被指腹摩挲得起毛，卻再也沒有機會遞進藥房窗口。' }
    },
    rebellion_victory: {
      actTitles: ['第一幕：全頻段解密脈衝', '第二幕：推倒鐵絲網的黎明', '第三幕：陽光下的奔跑'],
      captions: [
        '你按下全頻段解密紅鍵的瞬間，螢幕聲波化作金色洪流衝向全城，遠處兵工廠與變電站接連亮起響應的火光。',
        '老周帶著工人糾察隊推倒寫著「ORDER」的鐵絲網路障，高舉《晨星報》赤紅旗幟的人群湧向黎明中的中央廣場。',
        '積雪融化的清晨，國宅陽台灑滿久違的暖陽，母親微笑著扶著欄杆，小語摘下厚圍巾在草地上張開雙臂奔跑。'
      ],
      finalCard: { tag: '🧱 舊城區紅漆牆面遺跡', text: '昔日貼滿戒嚴令的十字路口磚牆上，市民用紅漆畫下一顆巨大的晨星；孩子們在牆根下追逐嬉鬧，再也不用低頭躲避巡邏隊。' }
    },
    truth_martyr: {
      actTitles: ['第一幕：最後一百八十秒', '第二幕：雪夜裡的星火', '第三幕：彈孔後的廣播'],
      captions: [
        '特警的紅色雷射瞄準點穿透防爆玻璃，你死死按住發送鍵直到控制台冒出濃煙，倒數歸零前將真相灑向全城。',
        '無數傳單如白雪般從樓頂飄落，憤怒的市民舉著火把湧上街頭，用《晨星報》號外點燃了整座城市的黑夜。',
        '十年後的歷史博物館玻璃櫃裡，佈滿彈孔的舊終端依然亮著微光，年輕學生們站在櫃前聆聽那段唯讀廣播錄音。'
      ],
      finalCard: { tag: '📻 十年後的教材廣播錄音', text: '自由聯邦中小學的歷史課上，每當播放那段夾雜著玻璃碎裂聲與警笛的 180 秒廣播原聲時，整間教室總是鴉雀無聲。' }
    },
    loyal_director: {
      actTitles: ['第一幕：黑色高階制服', '第二幕：恆溫別墅的背影', '第三幕：全視之塔頂層'],
      captions: [
        '總局會議室長桌前，你接過象徵最高權限的金質徽章，昔日不可一世的陳科長默默低頭退向陰影角落。',
        '第一區恆溫別墅裡壁爐火光旺盛，小語在地毯上翻看畫冊，但窗邊的母親看著身穿黑制服的你，轉身擦拭舊相框。',
        '站在監視塔頂層巨幅落地窗前，你背對鏡頭雙手負後，前方數十塊監控螢幕正替你凝視著這座沉默的城市。'
      ],
      finalCard: { tag: '🗄️ 第一區絕密檔案庫備忘錄', text: '在只有你擁有解密金鑰的最高權限資料庫裡，唯獨「#NA-404-771」與《晨星報》舊案的卷宗被設為永久靜默封存。' }
    },
    black_gold_tycoon: {
      actTitles: ['第一幕：留下的黃銅鑰匙', '第二幕：暴雪夜的破冰船', '第三幕：南方洋房的山茶花'],
      captions: [
        '昏暗檯燈下，你將黑市金券與新護照裝進皮箱，並在 404B 桌上留下一枚黃銅鑰匙與給王大姐的不記名匯票。',
        '第九港口的漆黑破冰貨輪鳴笛駛離碼頭，你裹緊大衣護著母親與小語站在船舷邊，看著探照燈在暴雪中漸漸遠去。',
        '陽光燦爛的南方中立港市，白色洋房前盛開著紅色山茶花，母親在藤椅上微笑喝茶，小語在草地上追逐蝴蝶。'
      ],
      finalCard: { tag: '🗝️ 留在 404B 桌上的黃銅鑰匙', text: '內務部稽核隊破門搜查時，只帶走了抽屜裡那枚生鏽的舊鑰匙，卻沒發現牆縫裡早已轉交給鄰居王大姐的十年生活費。' }
    },
    double_agent_ghost: {
      actTitles: ['第一幕：白晝的冷峻敬禮', '第二幕：子夜暗網代碼', '第三幕：高牆下的倒數'],
      captions: [
        '白天明亮的監視塔辦公室裡，你面無表情地向陳科長遞交「全城無異常」報告，完美扮演著體制最信任的利刃。',
        '子夜關燈後，幽藍螢幕映照著你的側臉，你在系統日誌縫隙裡植入撤離座標，角落閃過電信局的三次電流回執。',
        '黎明前灰藍色的城市天際線下，監視塔玻璃窗倒映著你平靜的雙眼，底部加密進度條無聲跳向 99.9%。'
      ],
      finalCard: { tag: '💾 系統底層隱藏磁區日誌', text: '這座城市無人知曉「幽靈」的真實姓名，但每當有被通緝的無辜者奇蹟般逃出封鎖線時，底層日誌裡都會多出一行空白註釋。' }
    },
    silent_watchman: {
      actTitles: ['第一幕：零冤案的紀錄簿', '第二幕：開往冰原的慢車', '第三幕：極光下的氣象站'],
      captions: [
        '陳科長將蓋著紅章的流放調令甩在桌上，而你面前那本厚厚的審查紀錄簿，每一頁都乾乾淨淨、沒有一個無辜者的名字。',
        '綠皮補給列車穿過無垠白雪針葉林，你靠在車窗邊，手裡捧著小語寄來的信紙——上面用蠟筆畫著一顆大大的太陽。',
        '極北第 7 號氣象觀測站外，風速儀在冰原上緩緩旋轉，翠綠與紫紅色的像素極光在夜空中無聲舞動。'
      ],
      finalCard: { tag: '☀️ 貼在木屋牆上的蠟筆畫', text: '極北哨所的木板牆上貼滿了小語每個月寄來的畫作，從冬天的雪人到春天的太陽，讓這座零下四十度的冰原木屋始終溫暖。' }
    },
    winter_survivor: {
      actTitles: ['第一幕：第七夜的工時卡', '第二幕：融雪走廊的熱湯', '第三幕：第八日的清晨'],
      captions: [
        '第七天深夜下班鐘響，你疲憊地揉了揉酸澀的雙眼，在打卡機上打出最後一張工時卡，拖著沉重腳步走進風雪。',
        '初春融雪的清晨，404B 與 402B 之間的走廊裡，母親與王大姐笑著交換剛煮好的熱湯，小語裹著圍巾在樓梯口曬太陽。',
        '第八天清晨陽光斜照進監視塔窗戶，你端起熱氣微冒的代用咖啡杯，平靜地按下了終端機的開機鍵。'
      ],
      finalCard: { tag: '🌱 國宅樓下抽出新芽的老樹', text: '二月末的一場暖雨過後，國宅鐵絲網牆角那棵枯了一整個冬天的老榆樹，悄悄冒出了第一簇嫩綠的新芽。' }
    },
    border_ferryman: {
      actTitles: ['第一幕：雪夜電纜維修井', '第二幕：貨運車廂的毛毯', '第三幕：界河彼岸的修理鋪'],
      captions: [
        '暴雪掩蓋了所有腳印，老周提著手電筒掀開廢棄電纜維修井蓋，你扶著母親與小語沿著地下管線悄然撤離國宅區。',
        '搖晃的貨運列車木板車廂內，老周替三人蓋上厚毛毯並遞上熱水壺，車門縫隙外是飛逝的雪松林與邊境鐵絲網。',
        '鄰國邊境小鎮的溫暖清晨，「周氏無線電修理鋪」門口風鈴輕響，老周在櫃檯後溫著羊奶，你在窗邊整理海外報稿。'
      ],
      finalCard: { tag: '⛓️ 沉入界河底的電子腳鐐', text: '越過界河冰橋的那一刻，老周用液壓鉗剪斷了你腳踝上的「#NA-404-771」拘束環，任憑它沉進了融冰奔流的河底。' }
    },
    young_hawk: {
      actTitles: ['第一幕：純金鋼筆的落款', '第二幕：安靜的第一區公寓', '第三幕：黑色呢子大衣'],
      captions: [
        '特調處辦公室內，你接過陳科長遞來的純金鋼筆，在偽造的《晨星報》主編認罪書上冷靜簽下了自己的名字。',
        '氣派卻冷清的第一區幹部公寓內，暖氣恆定在 24°C，小語抱著玩偶獨自坐在寬大沙發上，望著窗外寂靜的街道。',
        '黃昏雪地裡，你披著筆挺黑色呢子大衣走過昔日舊國宅，身後特警正替 402B 貼上封條；你沒有回頭，指尖摩挲著金筆。'
      ],
      finalCard: { tag: '✒️ 口袋裡冰冷的純金鋼筆', text: '那支印著內務部徽記的純金鋼筆從不漏墨，書寫起來順滑無聲，只是每次握住它時，你總覺得掌心比在舊監視塔時還要冷。' }
    },
    southern_post: {
      actTitles: ['第一幕：門縫裡的藍色調職信', '第二幕：開往春天的慢車', '第三幕：南溪鎮的綠色郵戳'],
      captions: [
        '一封蓋著南溪鎮公章的藍色調職信從門縫塞進 404B，你將審查員工作證與腳鐐解除證明一起鎖進抽屜。',
        '溫暖明亮的綠皮慢車車廂內，陽光透過車窗灑在木地板上；你站在扶手旁翻閱家書，母親與小語並肩微笑看著窗外田野。',
        '爬滿藤蔓的南方紅磚郵電所裡，母親在後院菜圃澆水，你坐在陽光灑落的木櫃檯前，替老農蓋下清脆的綠色郵戳。'
      ],
      finalCard: { tag: '🎫 夾在舊書裡的北境車票', text: '南溪鎮郵電所櫃檯最底層的抽屜裡，壓著三張已經褪色的北境單程車票，票根背面寫著王大姐寄來的地址：「下月南下相聚」。' }
    }
  };

  if (typeof ENDINGS_DATA !== 'undefined') {
    Object.keys(V610_ENDING_SCRIPTS).forEach(k => {
      if (ENDINGS_DATA[k]) {
        ENDINGS_DATA[k].actTitles = V610_ENDING_SCRIPTS[k].actTitles;
        ENDINGS_DATA[k].captions = V610_ENDING_SCRIPTS[k].captions;
        if (Array.isArray(ENDINGS_DATA[k].epilogueNotes)) {
          const filtered = ENDINGS_DATA[k].epilogueNotes.filter(n =>
            !n.tag.includes('404 號工位') &&
            !n.tag.includes('監視塔頂層') &&
            !n.tag.includes('特別審查組')
          );
          while (filtered.length < 4 && ENDINGS_DATA[k].epilogueNotes.length > filtered.length) {
            filtered.push(ENDINGS_DATA[k].epilogueNotes[filtered.length]);
          }
          ENDINGS_DATA[k].epilogueNotes = filtered.slice(0, 4).concat([V610_ENDING_SCRIPTS[k].finalCard]);
        }
      }
    });
  }

  function renderEndingPixelAct(key, act, t) {
    pctx.save();
    const sisHp = state.family ? state.family.sisHealth : 70;
    const sisHealthy = sisHp >= 65;
    const hasBribe = (state.totalBribesTaken || 0) >= 1;
    const hasRebel = (state.stats && state.stats.rebelSignalsSent >= 2) || (state.moralAllowedCount >= 2);

    if (key === 'harmony_zero') {
      if (act === 0) {
        drawSkyBands(['#090d16', '#141c2b', '#1f293d']);
        px(0, 128, PW, 62, '#cad2c5');
        pxOutline(22, 26, 94, 102, '#2b303a', '#111');
        px(44, 52, 20, 26, '#ff4d4d');
        pxOutline(174, 72, 118, 52, '#1b263b', '#0b0d10');
        px(210, 66, 16, 6, Math.floor(t / 6) % 2 === 0 ? '#ff0055' : '#00bbf9');
        pxOutline(194, 118, 18, 18, '#111', '#495057');
        pxOutline(262, 118, 18, 18, '#111', '#495057');
        drawSpotlightCone(218, 69, 134, 130, 56, 'rgba(255, 77, 77, 0.22)');
        drawDetailedPerson({ x: 134, y: 128, coat: '#3c4f3d', hasShackle: true, frame: t });
        drawDetailedPerson({ x: 156, y: 128, hair: '#111', coat: '#1b263b', holding: 'rifle', frame: t });
        drawParticles(t, 45, '#ffffff', -1.2, 1.0, 2);
      } else if (act === 1) {
        drawDetailedCarriage(t, '#1d2d44', '#3e5c76', '#0d1b2a', false);
        px(128, 32, 84, 56, 'rgba(13, 27, 42, 0.35)');
        for (let gx = 136; gx <= 204; gx += 12) px(gx, 24, 2, 72, '#222');
        drawDetailedPerson({ x: 46, y: 102, coat: '#415a77', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 82, y: 102, coat: '#2b3a4a', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 168, y: 126, coat: '#3c4f3d', hasShackle: true, frame: t });
        drawParticles(t, 30, '#dceefb', -2.4, 0.8, 2, 96);
      } else {
        drawSkyBands(['#101620', '#1c2533', '#293547']);
        px(0, 122, PW, 68, '#8da9c4');
        pxOutline(236, 22, 22, 100, '#0d131a', '#05070a');
        pxOutline(228, 16, 38, 10, '#1b263b', '#05070a');
        drawSpotlightCone(247, 22, 130 + Math.sin(t * 0.025) * 70, 126, 75, 'rgba(255, 248, 200, 0.18)');
        const mx = 46 + ((t * 0.35) % 140);
        drawDetailedPerson({ x: mx, y: 124, coat: '#4a5568', pose: 'walk', hasShackle: true, frame: t });
        pxOutline(mx + 14, 104, 34, 20, '#2d3748', '#111');
        pxOutline(mx + 18, 120, 8, 8, '#111', '#555');
        pxOutline(mx + 36, 120, 8, 8, '#111', '#555');
        drawParticles(t, 68, '#f0f4f8', -1.9, 1.2, 2);
      }
    } else if (key === 'family_perished') {
      if (act === 0) {
        drawDetailedHome404B(t, false, true);
        pxOutline(114, 90, 18, 5, '#e8e2d0', '#333');
        drawParticles(t, 36, '#cfe8f3', -0.7, 0.8, 2);
      } else if (act === 1) {
        drawSkyBands(['#070c14', '#0e1726', '#162338']);
        px(0, 128, PW, 62, '#cad2c5');
        px(76, 36, 4, 92, '#4a4e69');
        px(71, 32, 14, 6, '#ffd166');
        drawSpotlightCone(78, 38, 78, 130, 64, 'rgba(255, 209, 102, 0.16)');
        const wx = 86 + Math.min(110, t * 0.28);
        drawDetailedPerson({ x: wx, y: 128, coat: '#2f3e46', scarf: '#6c757d', pose: 'walk', frame: t });
        pxOutline(wx + 12, 123, 8, 6, '#d4a373', '#111');
        drawParticles(t, 48, '#ffffff', -0.8, 1.0, 2);
      } else {
        drawDetailedWorkstation(t, false, false);
        drawDetailedPerson({ x: 158, y: 116, coat: '#2b303a', pose: 'desk', frame: t });
        px(154, 102, 4, 4, '#ffd166');
      }
    } else if (key === 'rebellion_victory') {
      if (act === 0) {
        drawDetailedWorkstation(t, false, false);
        px(179, 64, 58, 36, '#ffb703');
        px(184, 72, 48, 3, '#fff');
        px(184, 82, 42, 3, '#fff');
        drawDetailedPerson({ x: 158, y: 116, coat: '#3c4f3d', pose: 'desk', frame: t });
        drawParticles(t, 28, '#ffd166', 0.3, -0.9, 2);
      } else if (act === 1) {
        drawSkyBands(['#1d1e2c', '#3d2c3e', '#7f4f24']);
        px(0, 126, PW, 64, '#343a40');
        pxOutline(24, 34, 66, 92, '#1d202f', '#0b0d10');
        pxOutline(230, 42, 68, 84, '#1d202f', '#0b0d10');
        px(138, 118, 44, 8, '#6c757d');
        drawDetailedPerson({ x: 108, y: 126, coat: '#457b9d', holding: 'flag', pose: 'walk', frame: t });
        drawDetailedPerson({ x: 196, y: 126, coat: '#3c4f3d', pose: 'walk', frame: t });
        if (hasRebel) pxOutline(116, 78, 18, 10, '#e63946', '#ffd166');
        drawParticles(t, 34, '#ff9f1c', 0.5, -1.0, 2);
      } else {
        drawSkyBands(['#62b6cb', '#bee9e8', '#cae9ff']);
        px(256, 24, 18, 18, '#ffb703');
        px(0, 128, PW, 62, '#80b918');
        drawDetailedPerson({ x: 104, y: 128, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawDetailedPerson({
          x: 158 + Math.sin(t * 0.08) * 26,
          y: 128,
          hair: '#5c4033',
          coat: '#f28482',
          pose: sisHealthy ? 'run' : 'walk',
          scale: 0.88,
          frame: t
        });
      }
    } else if (key === 'truth_martyr') {
      if (act === 0) {
        drawDetailedWorkstation(t, true, false);
        px(26, 44, 146, 2, '#ff0055');
        px(26, 62, 146, 2, '#ff0055');
        drawDetailedPerson({ x: 158, y: 116, coat: '#3c4f3d', pose: 'desk', frame: t });
        drawParticles(t, 32, '#ffbe0b', 0.6, -1.1, 2);
      } else if (act === 1) {
        drawSkyBands(['#0d0a0f', '#1c1520', '#2d1e2f']);
        px(0, 128, PW, 62, '#211d24');
        drawDetailedPerson({ x: 84, y: 128, coat: '#4a4e69', holding: 'lamp', frame: t });
        drawDetailedPerson({ x: 148, y: 128, coat: '#6d597a', holding: 'flag', frame: t });
        drawDetailedPerson({ x: 212, y: 128, coat: '#3d405b', holding: 'lamp', frame: t });
        drawParticles(t, 52, '#f8f9fa', 0.4, 0.7, 3);
      } else {
        drawSkyBands(['#1b1b2f', '#272744', '#34345c']);
        px(0, 132, PW, 58, '#4a4e69');
        pxOutline(118, 48, 84, 84, 'rgba(144, 224, 239, 0.24)', '#90e0ef');
        pxOutline(136, 74, 48, 36, '#434a46', '#111');
        px(142, 79, 36, 22, '#062612');
        px(146, 84, 26, 2, '#70e000');
        px(154, 88, 3, 3, '#111');
        drawDetailedPerson({ x: 86, y: 132, coat: '#9a8c98', frame: t });
        drawDetailedPerson({ x: 234, y: 132, coat: '#c9ada7', facing: -1, frame: t });
      }
    } else if (key === 'loyal_director') {
      if (act === 0) {
        drawSkyBands(['#141418', '#1f1f26', '#2a2a33']);
        px(0, 128, PW, 62, '#18181f');
        pxOutline(56, 102, 208, 26, '#3d251e', '#111');
        drawDetailedPerson({ x: 144, y: 102, coat: '#0b090a', scarf: '#ffd166', frame: t });
        drawDetailedPerson({ x: 212, y: 106, hair: '#adb5bd', coat: '#2b2d42', facing: -1, frame: t });
      } else if (act === 1) {
        drawDetailedHome404B(t, true, false);
        drawDetailedPerson({ x: 174, y: 118, hair: '#5c4033', coat: '#e07a5f', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 96, y: 122, hair: '#4a4e69', coat: '#6d597a', pose: 'back', frame: t });
      } else {
        drawSkyBands(['#080f21', '#0f1d3d', '#182b59']);
        for (let sx = 28; sx <= 248; sx += 54) {
          pxOutline(sx, 26, 44, 28, '#062612', '#2b3a4a');
          px(sx + 4, 32, 28, 2, '#38b000');
          pxOutline(sx, 62, 44, 28, '#062612', '#2b3a4a');
          px(sx + 4, 68, 32, 2, '#ffb703');
        }
        px(0, 130, PW, 60, '#1c2541');
        drawDetailedPerson({ x: 160, y: 130, coat: '#0b090a', pose: 'back', frame: t });
      }
    } else if (key === 'black_gold_tycoon') {
      if (act === 0) {
        drawDetailedHome404B(t, true, true);
        pxOutline(106, 86, 28, 10, '#582f0e', '#111');
        px(142, 92, 8, 3, '#ffd166');
        drawDetailedPerson({ x: 78, y: 122, coat: '#3c4f3d', holding: 'bag', frame: t });
      } else if (act === 1) {
        drawSkyBands(['#08121e', '#0f2036', '#193252']);
        px(0, 118, PW, 72, '#1b263b');
        pxOutline(44, 68, 232, 50, '#2b2d42', '#0b0d10');
        pxOutline(78, 44, 48, 24, '#415a77', '#0b0d10');
        drawDetailedPerson({ x: 168, y: 68, coat: '#3c4f3d', frame: t });
        drawDetailedPerson({ x: 192, y: 68, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawDetailedPerson({ x: 214, y: 72, hair: '#5c4033', coat: '#f28482', scale: 0.85, frame: t });
        drawParticles(t, 44, '#e0fbfc', -1.8, 0.9, 2);
      } else {
        drawSkyBands(['#48cae4', '#90e0ef', '#caf0f8']);
        px(252, 22, 18, 18, '#ffd166');
        px(0, 126, PW, 64, '#52b788');
        pxOutline(28, 46, 98, 80, '#f8f9fa', '#adb5bd');
        pxOutline(22, 38, 110, 10, '#e76f51', '#9e2a2b');
        px(144, 118, 8, 8, '#e63946');
        px(164, 118, 8, 8, '#e63946');
        drawDetailedPerson({ x: 194, y: 120, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 242 + Math.sin(t * 0.07) * 18, y: 126, hair: '#5c4033', coat: '#f28482', pose: 'run', scale: 0.88, frame: t });
      }
    } else if (key === 'double_agent_ghost') {
      if (act === 0) {
        drawDetailedWorkstation(t, false, true);
        drawDetailedPerson({ x: 114, y: 118, coat: '#1b263b', frame: t });
        drawDetailedPerson({ x: 68, y: 118, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      } else if (act === 1) {
        drawDetailedWorkstation(t, false, false);
        px(179, 64, 58, 36, '#03045e');
        px(184, 71, 42, 2, '#00f5d4');
        px(184, 80, 34, 2, '#00bbf9');
        px(184, 89, 46, 2, '#00f5d4');
        drawDetailedPerson({ x: 158, y: 116, coat: '#2b2d42', pose: 'desk', frame: t });
      } else {
        drawSkyBands(['#0d1b2a', '#1b263b', '#2b3a4a']);
        px(0, 130, PW, 60, '#090d14');
        pxOutline(116, 26, 88, 104, '#2b2d42', '#090d14');
        px(126, 36, 68, 56, '#457b9d');
        pxOutline(48, 114, 224, 8, '#0b132b', '#00f5d4');
        px(50, 116, 218, 4, '#00f5d4');
      }
    } else if (key === 'silent_watchman') {
      if (act === 0) {
        drawDetailedWorkstation(t, false, false);
        pxOutline(96, 98, 28, 12, '#f8f9fa', '#111');
        px(102, 101, 14, 4, '#d90429');
        drawDetailedPerson({ x: 72, y: 118, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      } else if (act === 1) {
        drawDetailedCarriage(t, '#caf0f8', '#90e0ef', '#2d6a4f', true);
        drawDetailedPerson({ x: 64, y: 102, coat: '#3c4f3d', pose: 'sit', holding: 'book', frame: t });
      } else {
        drawSkyBands(['#04120e', '#081c15', '#0d2b20']);
        for (let ax = 0; ax < PW; ax += 6) {
          const wave = Math.sin(ax * 0.045 + t * 0.04) * 14;
          px(ax, 22 + wave, 6, 24, ax % 12 === 0 ? 'rgba(82, 183, 136, 0.55)' : 'rgba(181, 23, 158, 0.45)');
        }
        px(0, 126, PW, 64, '#d8f3dc');
        pxOutline(86, 72, 78, 54, '#582f0e', '#261406');
        px(104, 88, 22, 16, '#ffd166');
        px(224, 62, 3, 64, '#adb5bd');
        drawDetailedPerson({ x: 196, y: 126, coat: '#3c4f3d', scarf: '#e63946', frame: t });
      }
    } else if (key === 'winter_survivor') {
      if (act === 0) {
        drawDetailedWorkstation(t, false, false);
        drawDetailedPerson({ x: 132, y: 118, coat: '#3c4f3d', frame: t });
        pxOutline(64, 72, 16, 24, '#adb5bd', '#222');
      } else if (act === 1) {
        drawSkyBands(['#1d202f', '#2b2d42', '#3d405b']);
        px(0, 126, PW, 64, '#4a4e69');
        drawDetailedPerson({ x: 102, y: 126, hair: '#4a4e69', coat: '#6d597a', holding: 'cup', frame: t });
        drawDetailedPerson({ x: 146, y: 126, coat: '#e07a5f', holding: 'cup', facing: -1, frame: t });
        drawDetailedPerson({ x: 196, y: 126, hair: '#5c4033', coat: '#f28482', scarf: '#ffd166', scale: 0.88, frame: t });
      } else {
        drawDetailedWorkstation(t, false, true);
        drawDetailedPerson({ x: 158, y: 116, coat: '#3c4f3d', holding: 'cup', pose: 'desk', frame: t });
      }
    } else if (key === 'border_ferryman') {
      if (act === 0) {
        drawSkyBands(['#08121e', '#0f2036', '#193252']);
        px(0, 126, PW, 64, '#e0fbfc');
        pxOutline(108, 118, 36, 8, '#2b2d42', '#111');
        drawDetailedPerson({ x: 86, y: 126, coat: '#457b9d', holding: 'lamp', frame: t });
        drawDetailedPerson({ x: 164, y: 126, coat: '#3c4f3d', frame: t });
        drawDetailedPerson({ x: 192, y: 126, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawParticles(t, 46, '#ffffff', -1.4, 1.0, 2);
      } else if (act === 1) {
        px(0, 0, PW, PH, '#3d2c24');
        pxOutline(112, 28, 96, 72, '#caf0f8', '#221712');
        drawParticles(t, 22, '#ffffff', -2.6, 0.5, 2, 100);
        px(0, 122, PW, 68, '#2b1e16');
        drawDetailedPerson({ x: 68, y: 122, coat: '#457b9d', holding: 'cup', frame: t });
        drawDetailedPerson({ x: 224, y: 104, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 256, y: 106, hair: '#5c4033', coat: '#f28482', scarf: '#ffd166', pose: 'sit', scale: 0.88, frame: t });
      } else {
        drawSkyBands(['#72efdd', '#ade8f4', '#caf0f8']);
        px(256, 22, 18, 18, '#ffb703');
        px(0, 126, PW, 64, '#74c69d');
        pxOutline(36, 48, 132, 78, '#dda15e', '#7f4f24');
        px(52, 68, 48, 28, '#fefae0');
        drawDetailedPerson({ x: 76, y: 96, coat: '#457b9d', pose: 'desk', frame: t });
        drawDetailedPerson({ x: 204, y: 126, coat: '#3c4f3d', holding: 'book', frame: t });
        drawDetailedPerson({ x: 242, y: 126, hair: '#5c4033', coat: '#f28482', scale: 0.88, frame: t });
      }
    } else if (key === 'young_hawk') {
      if (act === 0) {
        drawSkyBands(['#18161d', '#24212b', '#302c38']);
        px(0, 128, PW, 62, '#141218');
        pxOutline(72, 102, 176, 26, '#4a2c2a', '#111');
        pxOutline(136, 94, 34, 8, '#f8f9fa', '#111');
        drawDetailedPerson({ x: 124, y: 102, coat: '#0b090a', holding: 'pen', frame: t });
        drawDetailedPerson({ x: 196, y: 102, hair: '#adb5bd', coat: '#2b2d42', facing: -1, frame: t });
      } else if (act === 1) {
        drawDetailedHome404B(t, true, false);
        drawDetailedPerson({ x: 148, y: 104, hair: '#5c4033', coat: '#f28482', pose: 'sit', frame: t });
      } else {
        drawSkyBands(['#1d202f', '#2b2d42', '#3d405b']);
        px(0, 126, PW, 64, '#edf2f4');
        pxOutline(32, 48, 86, 78, '#4a4e69', '#1d202f');
        px(58, 86, 32, 6, '#ffd166');
        drawDetailedPerson({ x: 176 + Math.min(64, t * 0.18), y: 126, coat: '#0b090a', pose: 'walk', frame: t });
        if (hasBribe) px(182 + Math.min(64, t * 0.18), 104, 4, 2, '#ffd166');
      }
    } else {
      if (act === 0) {
        drawDetailedHome404B(t, true, true);
        pxOutline(56, 114, 20, 6, '#4cc9f0', '#111');
        drawDetailedPerson({ x: 112, y: 122, coat: '#3c4f3d', holding: 'letter', frame: t });
      } else if (act === 1) {
        drawDetailedCarriage(t, '#bde0fe', '#80ed99', '#38a3a5', true);
        drawDetailedPerson({ x: 48, y: 102, hair: '#adb5bd', coat: '#7f5539', pose: 'sit', frame: t });
        drawDetailedPerson({ x: 138, y: 124, hair: '#181a20', coat: '#4f6d4e', holding: 'book', frame: t });
        drawDetailedPerson({
          x: 236,
          y: 104,
          hair: '#5c4033',
          coat: '#e6ccb2',
          scarf: '#f28482',
          pose: 'sit',
          scale: 0.9,
          coughing: !sisHealthy,
          frame: t
        });
        drawDetailedPerson({ x: 268, y: 102, hair: '#2b2d42', coat: '#9c6644', pose: 'sit', frame: t });
      } else {
        drawSkyBands(['#62b6cb', '#90e0ef', '#caf0f8']);
        px(252, 22, 18, 18, '#ffb703');
        px(0, 126, PW, 64, '#52b788');
        pxOutline(32, 46, 118, 80, '#bc4749', '#6a040f');
        px(52, 72, 44, 28, '#fefae0');
        drawDetailedPerson({ x: 74, y: 100, coat: '#4f6d4e', pose: 'desk', frame: t });
        drawDetailedPerson({ x: 132, y: 126, hair: '#adb5bd', coat: '#6c584c', facing: -1, frame: t });
        drawDetailedPerson({ x: 218, y: 126, hair: '#4a4e69', coat: '#6d597a', holding: 'cup', frame: t });
      }
    }

    pctx.restore();
  }

  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim.active) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 480 : 400;

    state.endingAnim.tick++;
    if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 2) {
      state.endingAnim.act++;
      state.endingAnim.staticBurst = 14;
      if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
    }

    const t = state.endingAnim.tick;
    const act = state.endingAnim.act;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    renderEndingPixelAct(key, act, t);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(offCanvas, 0, 0, w, h);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / III', 'ACT II / III', 'ACT III / III'][act] || 'ACT I / III';
    ctx.fillStyle = data.stampColor || '#66ff99';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // 16-BIT PIXEL REEL — ${data.docCode || '#NA-404-771'}`, 14, 16);
    ctx.fillStyle = '#e8e2d0';
    ctx.fillText(data.title || '', 14, h - 9);

    if (state.endingAnim.staticBurst > 0) {
      state.endingAnim.staticBurst--;
      ctx.fillStyle = `rgba(255, 255, 255, ${state.endingAnim.staticBurst * 0.035})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  };
})();


// =========================================================================
// v6.20 電影過場全面升級引擎
// 1. 原生 640x380 像素畫布 + 2x2 點陣人物精靈系統（高精細五官/衣領/微小物證）
// 2. 真實 1984 軍用裝甲押解車內外構造 + 全劇 40 幕時代物件真實性修正
// 3. 修復「上一幕 / 下一幕」一次跳兩幕 Bug（cloneNode 清除舊監聽 + 防連點鎖 + 計時器歸零）
// 4. 打字機逐字敲擊字幕特效（支援點擊快轉顯示全文）
// 5. 12 種結局專屬 THE END 終章落款畫面（依劇情路線客製印章、字體與動態粒子）
// =========================================================================
(function initV620CinemaMasterEngine() {
  // -----------------------------------------------------------------------
  // A. 打字機逐字字幕引擎
  // -----------------------------------------------------------------------
  const twTimers = { cutscene: null, ending: null };

  function runTypewriter(el, fullText, slotKey) {
    if (!el) return;
    if (twTimers[slotKey]) {
      clearInterval(twTimers[slotKey]);
      twTimers[slotKey] = null;
    }
    const text = String(fullText || '');
    el.dataset.fullText = text;
    el.textContent = '';
    el.classList.add('typewriter-cursor');

    let idx = 0;
    twTimers[slotKey] = setInterval(() => {
      idx++;
      el.textContent = text.slice(0, idx);
      if (idx >= text.length) {
        clearInterval(twTimers[slotKey]);
        twTimers[slotKey] = null;
        el.classList.remove('typewriter-cursor');
      }
    }, 26);

    el.onclick = () => {
      if (twTimers[slotKey]) {
        clearInterval(twTimers[slotKey]);
        twTimers[slotKey] = null;
      }
      el.textContent = el.dataset.fullText || text;
      el.classList.remove('typewriter-cursor');
    };
  }

  // -----------------------------------------------------------------------
  // B. 修復「上一幕 / 下一幕」一次跳兩幕 Bug（移除重複綁定 + 防連點 + 計時器同步）
  // -----------------------------------------------------------------------
  let lastNavStamp = 0;
  function canNavigateNow() {
    const now = Date.now();
    if (now - lastNavStamp < 260) return false;
    lastNavStamp = now;
    return true;
  }

  function replaceButtonClean(id, handler) {
    const oldBtn = document.getElementById(id);
    if (!oldBtn || !oldBtn.parentNode) return;
    const freshBtn = oldBtn.cloneNode(true);
    oldBtn.parentNode.replaceChild(freshBtn, oldBtn);
    freshBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!canNavigateNow()) return;
      handler();
    });
  }

  // -----------------------------------------------------------------------
  // C. 開頭四幕台詞與 UI 同步
  // -----------------------------------------------------------------------
  const V620_INTRO_ACTS = [
    {
      title: '第一幕：1984 寒冬・《晨星報》查封夜',
      subtitle: '輪轉印刷機被貼上內務部封條，未乾的報紙在冷風裡翻飛；你在特警押解下回望燃燒的鉛字盤，舊時代在那夜徹底熄燈。'
    },
    {
      title: '第二幕：國宅 404B・無聲的代價',
      subtitle: '煤爐火光在結霜的牆壁上明滅，小語抱著縫補丁的舊布偶掩嘴輕咳；桌角那張紅字催租單與見底的氣喘藥瓶，比暴風雪更刺骨。'
    },
    {
      title: '第三幕：#NA-404-771・戴罪上崗',
      subtitle: '冷白審訊燈下，陳科長將戴罪立功協議推過鐵桌；沉重的電子腳鐐在右腳踝「喀嚓」合攏，亮起一圈冰冷的紅藍警示微光。'
    },
    {
      title: '第四幕：雪夜通勤・中央監視塔',
      subtitle: '頂端探照燈如巨獸瞳孔般掃過整座冰封城市，你踏進 404 號隔離間坐上轉椅——螢幕幽綠亮起，七日審判正式開始。'
    }
  ];

  if (typeof CUTSCENE_ACTS !== 'undefined' && Array.isArray(CUTSCENE_ACTS)) {
    for (let i = 0; i < 4; i++) {
      if (CUTSCENE_ACTS[i]) {
        CUTSCENE_ACTS[i].title = V620_INTRO_ACTS[i].title;
        CUTSCENE_ACTS[i].subtitle = V620_INTRO_ACTS[i].subtitle;
      }
    }
  }

  updateCutsceneUI = function() {
    const act = state.cutscene.act;
    const romanActs = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'ACT IV / IV'];
    const indEl = document.getElementById('cutscene-act-indicator');
    const titleEl = document.getElementById('cutscene-title');
    const subEl = document.getElementById('cutscene-subtitle');
    const pauseBtn = document.getElementById('btn-cutscene-pause');
    if (indEl) indEl.textContent = romanActs[act] || `第 ${act + 1} / 4 幕`;
    if (titleEl) titleEl.textContent = V620_INTRO_ACTS[act].title;
    if (subEl) runTypewriter(subEl, V620_INTRO_ACTS[act].subtitle, 'cutscene');
    if (pauseBtn) pauseBtn.textContent = state.cutscene.paused ? '▶ 繼續' : '⏸ 暫停';
    for (let i = 0; i < 4; i++) {
      const bar = document.getElementById(`act-prog-${i}`);
      if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
    }
    if (typeof scrollToTopInstant === 'function') scrollToTopInstant();
  };

  replaceButtonClean('btn-cutscene-prev', () => {
    state.cutscene.act = Math.max(0, state.cutscene.act - 1);
    state.cutscene.tick = state.cutscene.act * 520 + 1;
    updateCutsceneUI();
  });

  replaceButtonClean('btn-cutscene-next', () => {
    if (state.cutscene.act < 3) {
      state.cutscene.act += 1;
      state.cutscene.tick = state.cutscene.act * 520 + 1;
      updateCutsceneUI();
    } else {
      if (twTimers.cutscene) clearInterval(twTimers.cutscene);
      switchIntroStage('intro-stage-dossier');
    }
  });

  // -----------------------------------------------------------------------
  // D. 12 種結局台詞、專屬 THE END 配置與 UI 同步
  // -----------------------------------------------------------------------
  const V620_ENDINGS = {
    harmony_zero: {
      actTitles: ['第一幕：鐵鏽色的雪巷', '第二幕：封閉囚車的震顫', '第三幕：第七礦區的永夜'],
      captions: [
        '紅藍警燈把國宅樓下的積雪染成鐵鏽色，防爆盾撞開 404B 木門時，母親追出來遺落的毛線手套孤零零留在了車輪印旁。',
        '全封閉鋼板囚車沿著結冰公路劇烈顛簸，車頂網罩燈在昏暗中搖晃，高處巴掌大的通氣鐵柵縫隙裡，雪光一點點吞沒了城市。',
        '極北第七號瀝青礦區沒有黎明，你推著沉重的翻斗礦車走進暴風雪，身後井架探照燈在灰暗天幕下冷酷地來回掃視。'
      ],
      theEnd: {
        bg: '#0c1017',
        accent: '#ff4d4d',
        textCol: '#cbd5e1',
        sub: 'CASE #NA-404-771 // ARCHIVED IN PERPETUITY',
        stamp: 'TERMINATED',
        particle: 'snow'
      }
    },
    family_perished: {
      actTitles: ['第一幕：熄滅的爐灰', '第二幕：滑落的藥袋', '第三幕：不會流淚的齒輪'],
      captions: [
        '壁爐裡最後一點橘紅餘燼徹底冷成白灰，寒風從窗縫鑽進 404B 室，吹動地板上掉落的舊布偶與那張還沒兌換的半價藥券。',
        '你頂著暴風雪提著剛買到的吸入劑推開家門，昏黃路燈下，牛皮紙袋從你瞬間僵硬的指縫間無聲滑落雪地。',
        '你沒有逃跑也沒有哭喊，只是準時回到終端機前機械地抬手蓋章，胸前的模範忠誠獎章在冷綠螢幕光下泛著寒意。'
      ],
      theEnd: {
        bg: '#090d14',
        accent: '#7ea8be',
        textCol: '#9ecae1',
        sub: 'RESIDENCE 404B // NO VITAL SIGNAL',
        stamp: 'CASE CLOSED',
        particle: 'snow'
      }
    },
    rebellion_victory: {
      actTitles: ['第一幕：全頻段解密脈衝', '第二幕：推倒鐵絲網的黎明', '第三幕：陽光下的奔跑'],
      captions: [
        '你按下全頻段解密紅鍵的瞬間，螢幕聲波化作金色洪流衝向全城，遠處兵工廠與變電站接連亮起響應的火光。',
        '老周帶著工人糾察隊推倒寫著「ORDER」的鐵絲網路障，高舉《晨星報》赤紅旗幟的人群湧向黎明中的中央廣場。',
        '積雪融化的清晨，國宅門前灑滿久違的暖陽，母親微笑著扶著欄杆，小語摘下厚圍巾在草地上張開雙臂奔跑。'
      ],
      theEnd: {
        bg: '#1c140d',
        accent: '#ffb703',
        textCol: '#fff3b0',
        sub: 'THE MORNING STAR // DAWN EDITION',
        stamp: 'LIBERATED',
        particle: 'embers'
      }
    },
    truth_martyr: {
      actTitles: ['第一幕：最後一百八十秒', '第二幕：雪夜裡的星火', '第三幕：彈孔後的廣播'],
      captions: [
        '特警的紅色雷射瞄準點穿透防爆玻璃，你死死按住發送鍵直到控制台冒出濃煙，倒數歸零前將真相灑向全城。',
        '無數傳單如白雪般從樓頂飄落，憤怒的市民舉著火把湧上街頭，用《晨星報》號外點燃了整座城市的黑夜。',
        '十年後的歷史博物館玻璃櫃裡，佈滿彈孔的舊終端依然亮著微光，年輕學生們站在櫃前聆聽那段唯讀廣播錄音。'
      ],
      theEnd: {
        bg: '#160d12',
        accent: '#e63946',
        textCol: '#f8f9fa',
        sub: 'BROADCAST 180s // READ-ONLY ARCHIVE',
        stamp: 'IMMORTALIZED',
        particle: 'flyers'
      }
    },
    loyal_director: {
      actTitles: ['第一幕：黑色高階制服', '第二幕：恆溫別墅的背影', '第三幕：全視之塔頂層'],
      captions: [
        '總局會議室長桌前，你接過象徵最高權限的金質徽章，昔日不可一世的陳科長默默低頭退向陰影角落。',
        '第一區恆溫別墅裡壁爐火光旺盛，小語在地毯上翻看畫冊，但窗邊的母親看著身穿黑制服的你，轉身擦拭舊相框。',
        '站在監視塔頂層巨幅落地窗前，你背對鏡頭雙手負後，前方數十塊監控螢幕正替你凝視著這座沉默的城市。'
      ],
      theEnd: {
        bg: '#0b0c10',
        accent: '#ffd166',
        textCol: '#f4e4ba',
        sub: 'MINISTRY OF TRUTH // DIRECTORATE',
        stamp: 'EYES ONLY',
        particle: 'grid'
      }
    },
    black_gold_tycoon: {
      actTitles: ['第一幕：留下的黃銅鑰匙', '第二幕：暴雪夜的破冰船', '第三幕：南方洋房的山茶花'],
      captions: [
        '昏暗檯燈下，你將黑市金券與新護照裝進皮箱，並在 404B 桌上留下一枚黃銅鑰匙與給王大姐的不記名匯票。',
        '第九港口的漆黑破冰貨輪鳴笛駛離碼頭，你裹緊大衣護著母親與小語站在船舷邊，看著探照燈在暴雪中漸漸遠去。',
        '陽光燦爛的南方中立港市，白色洋房前盛開著紅色山茶花，母親在藤椅上微笑喝茶，小語在草地上追逐蝴蝶。'
      ],
      theEnd: {
        bg: '#0f1f26',
        accent: '#48cae4',
        textCol: '#caf0f8',
        sub: 'FREE PORT PASSAGE // ACCOUNT CLEARED',
        stamp: 'DEPARTED',
        particle: 'sun'
      }
    },
    double_agent_ghost: {
      actTitles: ['第一幕：白晝的冷峻敬禮', '第二幕：子夜暗網代碼', '第三幕：高牆下的倒數'],
      captions: [
        '白天明亮的監視塔辦公室裡，你面無表情地向陳科長遞交「全城無異常」報告，完美扮演著體制最信任的利刃。',
        '子夜關燈後，幽藍螢幕映照著你的側臉，你在系統日誌縫隙裡植入撤離座標，角落閃過電信局的三次電流回執。',
        '黎明前灰藍色的城市天際線下，監視塔玻璃窗倒映著你平靜的雙眼，底部加密進度條無聲跳向 99.9%。'
      ],
      theEnd: {
        bg: '#06111c',
        accent: '#00f5d4',
        textCol: '#90e0ef',
        sub: 'GHOST PROTOCOL // ENCRYPTION 99.9%',
        stamp: 'UNTRACED',
        particle: 'grid'
      }
    },
    silent_watchman: {
      actTitles: ['第一幕：零冤案的紀錄簿', '第二幕：開往冰原的慢車', '第三幕：極光下的氣象站'],
      captions: [
        '陳科長將蓋著紅章的流放調令甩在桌上，而你面前那本厚厚的審查紀錄簿，每一頁都乾乾淨淨、沒有一個無辜者的名字。',
        '綠皮補給列車穿過無垠白雪針葉林，你靠在車窗邊，手裡捧著小語寄來的信紙——上面用蠟筆畫著一顆大大的太陽。',
        '極北第 7 號氣象觀測站外，風速儀在冰原上緩緩旋轉，翠綠與紫紅色的像素極光在夜空中無聲舞動。'
      ],
      theEnd: {
        bg: '#061712',
        accent: '#52b788',
        textCol: '#d8f3dc',
        sub: 'ARCTIC STATION 07 // ZERO INJUSTICE',
        stamp: 'CLEAR RECORD',
        particle: 'aurora'
      }
    },
    winter_survivor: {
      actTitles: ['第一幕：第七夜的工時卡', '第二幕：融雪走廊的熱湯', '第三幕：第八日的清晨'],
      captions: [
        '第七天深夜下班鐘響，你疲憊地揉了揉酸澀的雙眼，在打卡機上打出最後一張工時卡，拖著沉重腳步走進風雪。',
        '初春融雪的清晨，404B 與 402B 之間的走廊裡，母親與王大姐笑著交換剛煮好的熱湯，小語裹著圍巾在樓梯口曬太陽。',
        '第八天清晨陽光斜照進監視塔窗戶，你端起熱氣微冒的代用咖啡杯，平靜地按下了終端機的開機鍵。'
      ],
      theEnd: {
        bg: '#121716',
        accent: '#80ed99',
        textCol: '#e8e2d0',
        sub: 'SHIFT DAY 08 // SPRING THAW',
        stamp: 'SURVIVED',
        particle: 'sun'
      }
    },
    border_ferryman: {
      actTitles: ['第一幕：雪夜電纜維修井', '第二幕：貨運車廂的毛毯', '第三幕：界河彼岸的修理鋪'],
      captions: [
        '暴雪掩蓋了所有腳印，老周提著手電筒掀開廢棄電纜維修井蓋，你扶著母親與小語沿著地下管線悄然撤離國宅區。',
        '搖晃的貨運列車木板車廂內，老周替三人蓋上厚毛毯並遞上熱水壺，車門縫隙外是飛逝的雪松林與邊境鐵絲網。',
        '鄰國邊境小鎮的溫暖清晨，「周氏無線電修理鋪」門口風鈴輕響，老周在櫃檯後溫著羊奶，你在窗邊整理海外報稿。'
      ],
      theEnd: {
        bg: '#0c1d24',
        accent: '#66e0ff',
        textCol: '#e0fbfc',
        sub: 'RIVER BORDER // SHACKLE DISCARDED',
        stamp: 'CROSSED',
        particle: 'sun'
      }
    },
    young_hawk: {
      actTitles: ['第一幕：純金鋼筆的落款', '第二幕：安靜的第一區公寓', '第三幕：黑色呢子大衣'],
      captions: [
        '特調處辦公室內，你接過陳科長遞來的純金鋼筆，在偽造的《晨星報》主編認罪書上冷靜簽下了自己的名字。',
        '氣派卻冷清的第一區幹部公寓內，暖氣恆定在 24°C，小語抱著玩偶獨自坐在寬大沙發上，望著窗外寂靜的街道。',
        '黃昏雪地裡，你披著筆挺黑色呢子大衣走過昔日舊國宅，身後特警正替 402B 貼上封條；你沒有回頭，指尖摩挲著金筆。'
      ],
      theEnd: {
        bg: '#141218',
        accent: '#ffd700',
        textCol: '#e5e5e5',
        sub: 'SPECIAL INVESTIGATION // FIRST DISTRICT',
        stamp: 'PROMOTED',
        particle: 'snow'
      }
    },
    southern_post: {
      actTitles: ['第一幕：門縫裡的藍色調職信', '第二幕：開往春天的慢車', '第三幕：南溪鎮的綠色郵戳'],
      captions: [
        '一封蓋著南溪鎮公章的藍色調職信從門縫塞進 404B，你將審查員工作證與腳鐐解除證明一起鎖進抽屜。',
        '溫暖明亮的綠皮慢車車廂內，陽光透過車窗灑在木地板上；你站在扶手旁翻閱家書，母親與小語並肩微笑看著窗外田野。',
        '爬滿藤蔓的南方紅磚郵電所裡，母親在後院菜圃澆水，你坐在陽光灑落的木櫃檯前，替老農蓋下清脆的綠色郵戳。'
      ],
      theEnd: {
        bg: '#112118',
        accent: '#7dff9b',
        textCol: '#fefae0',
        sub: 'NANXI POST OFFICE // SPRING DISPATCH',
        stamp: 'TRANSFERRED',
        particle: 'sun'
      }
    }
  };

  if (typeof ENDINGS_DATA !== 'undefined') {
    Object.keys(V620_ENDINGS).forEach(k => {
      if (ENDINGS_DATA[k]) {
        ENDINGS_DATA[k].actTitles = V620_ENDINGS[k].actTitles;
        ENDINGS_DATA[k].captions = V620_ENDINGS[k].captions;
      }
    });
  }

  // 結尾動畫現在包含 4 個階段：act 0 (第一幕), act 1 (第二幕), act 2 (第三幕), act 3 (專屬 THE END 終章落款)
  updateEndingCinemaUI = function() {
    const act = state.endingAnim.act;
    const key = state.endingAnim.key || 'winter_survivor';
    const cfg = V620_ENDINGS[key] || V620_ENDINGS.winter_survivor;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    const badgeEl = document.getElementById('end-cinema-act-badge');
    const titleEl = document.getElementById('end-cinema-title');
    const subEl = document.getElementById('end-cinema-subtitle');
    const nextBtn = document.getElementById('btn-end-cinema-next');

    if (act < 3) {
      const romanActs = ['ACT I / III', 'ACT II / III', 'ACT III / III'];
      if (badgeEl) badgeEl.textContent = romanActs[act];
      if (titleEl) titleEl.textContent = cfg.actTitles[act] || '';
      if (subEl) runTypewriter(subEl, cfg.captions[act] || '', 'ending');
      if (nextBtn) nextBtn.textContent = act === 2 ? '終章落款 ▶' : '下一幕 ▶';
    } else {
      if (badgeEl) badgeEl.textContent = 'FINALE // THE END';
      if (titleEl) titleEl.textContent = `${data.title || ''} — 終章歸檔`;
      if (subEl) runTypewriter(subEl, `${cfg.theEnd.sub} ｜ 點擊「查看終局檔案」閱覽完整因果紀錄。`, 'ending');
      if (nextBtn) nextBtn.textContent = '查看終局檔案 ▶';
    }

    for (let i = 0; i < 3; i++) {
      const bar = document.getElementById(`end-prog-${i}`);
      if (bar) bar.style.background = i <= Math.min(2, act) ? 'var(--crt-primary)' : 'transparent';
    }
    if (typeof scrollToTopInstant === 'function') scrollToTopInstant();
  };

  replaceButtonClean('btn-end-cinema-prev', () => {
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 540 : 480;
    state.endingAnim.act = Math.max(0, state.endingAnim.act - 1);
    state.endingAnim.tick = state.endingAnim.act * actTicks + 1;
    state.endingAnim.staticBurst = 10;
    updateEndingCinemaUI();
  });

  replaceButtonClean('btn-end-cinema-next', () => {
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 540 : 480;
    if (state.endingAnim.act < 3) {
      state.endingAnim.act += 1;
      state.endingAnim.tick = state.endingAnim.act * actTicks + 1;
      state.endingAnim.staticBurst = 10;
      updateEndingCinemaUI();
    } else {
      if (twTimers.ending) clearInterval(twTimers.ending);
      triggerEnding(state.endingAnim.key);
    }
  });

  // -----------------------------------------------------------------------
  // E. 原生 640x380 高精細 2x2 點陣精靈與真實 1984 建築/載具渲染系統
  // -----------------------------------------------------------------------
  const S = 2; // 2x2 物理像素 = 1 個點陣藝術像素（320x190 邏輯網格直出 640x380 銳利畫布）

  function pRect(ctx, gx, gy, gw, gh, col) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(gx) * S, Math.round(gy) * S, Math.round(gw) * S, Math.round(gh) * S);
  }

  function pBox(ctx, gx, gy, gw, gh, fillCol, outCol = '#0b0d10') {
    pRect(ctx, gx - 1, gy - 1, gw + 2, gh + 2, outCol);
    pRect(ctx, gx, gy, gw, gh, fillCol);
  }

  function pSky(ctx, bands) {
    const bh = Math.ceil(190 / bands.length);
    bands.forEach((c, idx) => pRect(ctx, 0, idx * bh, 320, bh + 1, c));
  }

  function pCone(ctx, x1, y1, x2, y2, wb, col) {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo((x1 - 2) * S, y1 * S);
    ctx.lineTo((x1 + 2) * S, y1 * S);
    ctx.lineTo((x2 + wb / 2) * S, y2 * S);
    ctx.lineTo((x2 - wb / 2) * S, y2 * S);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function pParticles(ctx, t, count, col, vx, vy, sz = 1, maxY = 190) {
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const x = ((i * 53 + t * vx + Math.sin(t * 0.035 + i) * 6) % 320 + 320) % 320;
      const y = ((i * 31 + t * vy) % maxY + maxY) % maxY;
      ctx.fillRect(Math.round(x) * S, Math.round(y) * S, sz * S, sz * S);
    }
  }

  // 2x2 點陣人物精靈（含精細五官、髮絲高光、衣領翻折、扣子、手銬/腳鐐、舊布偶等物件）
  function drawSpritePerson(ctx, opts) {
    const {
      x, y,
      hair = '#181a20',
      hairHi = '#2e323d',
      skin = '#f2c6a0',
      skinShade = '#d49e75',
      coat = '#3c4f3d',
      coatShade = '#253326',
      pants = '#1b2028',
      scarf = null,
      pose = 'stand', // 'stand' | 'sit' | 'walk' | 'run' | 'desk' | 'crouch' | 'back' | 'cuffed_sit'
      frame = 0,
      hasShackle = false,
      holding = null, // 'book' | 'bag' | 'lamp' | 'flag' | 'cup' | 'pen' | 'letter' | 'rifle' | 'doll' | 'newspaper'
      facing = 1,
      scale = 1,
      coughing = false
    } = opts;

    ctx.save();
    ctx.translate(Math.round(x) * S, Math.round(y) * S);
    ctx.scale(facing * scale, scale);

    const breathe = Math.floor(frame / 28) % 2;
    const step = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / (pose === 'run' ? 4 : 6)) % 2 === 0 ? -3 : 3) : 0;
    const bob = (pose === 'walk' || pose === 'run') ? (Math.floor(frame / 5) % 2) : breathe;
    const coughY = (coughing && Math.floor(frame / 11) % 4 === 0) ? 1 : 0;

    if (pose === 'sit' || pose === 'cuffed_sit') {
      pBox(ctx, -6, -35 + bob + coughY, 12, 6, hair);
      pRect(ctx, -4, -34 + bob + coughY, 6, 2, hairHi);
      pBox(ctx, -5, -29 + bob + coughY, 10, 9, skin);
      pRect(ctx, -5, -22 + bob + coughY, 10, 2, skinShade);
      pRect(ctx, 2, -26 + bob + coughY, 2, 2, '#111'); // 眼睛
      pRect(ctx, 2, -26 + bob + coughY, 1, 1, '#fff'); // 眼神微光
      if (scarf) {
        pBox(ctx, -6, -20 + bob, 12, 4, scarf);
        pRect(ctx, 1, -17 + bob, 3, 6, scarf);
      }
      pBox(ctx, -6, -16 + bob, 12, 16, coat);
      pRect(ctx, -6, -16 + bob, 4, 16, coatShade);
      pBox(ctx, -4, 0, 14, 6, pants);
      pBox(ctx, 6, 5, 5, 11, pants);
      pBox(ctx, 6, 15, 7, 3, '#111');
      if (pose === 'cuffed_sit') {
        // 連腰手銬與磨紅手腕細節
        pRect(ctx, 3, -4 + bob, 5, 3, skinShade);
        pRect(ctx, 4, -5 + bob, 4, 2, '#adb5bd');
        pRect(ctx, 2, -3 + bob, 2, 2, '#ff6b6b');
      }
      if (holding === 'doll') {
        pBox(ctx, 4, -12 + bob, 6, 7, '#d4a373', '#3d2c24');
        pRect(ctx, 5, -10 + bob, 1, 1, '#111');
        pRect(ctx, 8, -10 + bob, 1, 1, '#111');
        pRect(ctx, 6, -8 + bob, 2, 2, '#e63946'); // 小補丁
      } else if (holding === 'newspaper') {
        pBox(ctx, 5, -18 + bob, 8, 10, '#e8e2d0', '#333');
        pRect(ctx, 7, -16 + bob, 4, 1, '#444');
        pRect(ctx, 7, -13 + bob, 4, 1, '#444');
      } else if (holding === 'book') {
        pBox(ctx, 5, -16 + bob, 8, 6, '#f4eed8', '#333');
        pRect(ctx, 7, -14 + bob, 4, 1, '#ffb703');
      }
    } else if (pose === 'desk') {
      pBox(ctx, -6, -37 + bob, 12, 6, hair);
      pRect(ctx, -4, -36 + bob, 6, 2, hairHi);
      pBox(ctx, -5, -31 + bob, 10, 9, skin);
      pRect(ctx, 2, -28 + bob, 2, 2, '#111');
      if (scarf) pBox(ctx, -6, -22 + bob, 12, 4, scarf);
      pBox(ctx, -6, -18 + bob, 12, 18, coat);
      pRect(ctx, -6, -18 + bob, 4, 18, coatShade);
      const armY = -12 + (Math.floor(frame / 7) % 3 === 0 ? -3 : 1);
      pBox(ctx, 4, armY, 10, 4, coat);
      pRect(ctx, 13, armY, 3, 3, skin);
    } else if (pose === 'crouch') {
      pBox(ctx, -6, -25 + bob + coughY, 12, 6, hair);
      pBox(ctx, -5, -19 + bob + coughY, 10, 8, skin);
      pRect(ctx, 2, -16 + bob + coughY, 2, 2, '#111');
      pBox(ctx, -7, -11 + bob, 14, 11, coat);
      if (holding === 'doll') {
        pBox(ctx, 4, -9 + bob, 6, 6, '#d4a373', '#3d2c24');
        pRect(ctx, 6, -7 + bob, 2, 2, '#e63946');
      }
    } else {
      // 站立 / 行走 / 奔跑 / 背影
      pBox(ctx, -6, -46 + bob, 12, 7, hair);
      if (pose !== 'back') {
        pRect(ctx, -4, -45 + bob, 6, 2, hairHi);
        pBox(ctx, -5, -39 + bob, 10, 9, skin);
        pRect(ctx, -5, -32 + bob, 10, 2, skinShade);
        pRect(ctx, 2, -36 + bob, 2, 2, '#111');
        pRect(ctx, 2, -36 + bob, 1, 1, '#fff');
      } else {
        pBox(ctx, -5, -39 + bob, 10, 9, hair);
      }
      if (scarf) {
        pBox(ctx, -6, -30 + bob, 12, 4, scarf);
        pRect(ctx, -4, -27 + bob, 3, 7, scarf);
      }
      pBox(ctx, -7, -26 + bob, 14, 18, coat);
      pRect(ctx, -7, -26 + bob, 4, 18, coatShade);
      if (pose !== 'back') {
        pRect(ctx, -1, -26 + bob, 3, 17, '#1f2421');
        pRect(ctx, 0, -22 + bob, 1, 1, '#adb5bd'); // 扣子
        pRect(ctx, 0, -16 + bob, 1, 1, '#adb5bd');
      }
      pBox(ctx, -5 + step, -8, 4, 8, pants);
      pBox(ctx, 1 - step, -8, 4, 8, pants);
      pBox(ctx, -5 + step, -1, 6, 3, '#111');
      pBox(ctx, 1 - step, -1, 6, 3, '#111');

      if (hasShackle) {
        pRect(ctx, 0 - step, -4, 6, 3, '#ff9f1c');
        pRect(ctx, 1 - step, -3, 2, 1, '#ff0055');
        if (Math.floor(frame / 4) % 3 === 0) {
          pRect(ctx, 6 - step, -6, 2, 2, '#66e0ff');
          pRect(ctx, 8 - step, -3, 1, 1, '#ffd166');
        }
      }

      if (holding === 'book' || holding === 'letter') {
        pBox(ctx, 5, -24 + bob, 8, 6, holding === 'letter' ? '#90e0ef' : '#f4eed8');
        pRect(ctx, 7, -22 + bob, 4, 1, '#555');
        pRect(ctx, 7, -20 + bob, 4, 1, '#555');
      } else if (holding === 'bag') {
        pBox(ctx, -11, -22 + bob, 6, 10, '#582f0e');
        pRect(ctx, -10, -20 + bob, 4, 2, '#ffd166');
      } else if (holding === 'lamp') {
        pRect(ctx, 6, -18 + bob, 4, 6, '#ffd166');
        pRect(ctx, 4, -20 + bob, 8, 10, 'rgba(255, 209, 102, 0.28)');
      } else if (holding === 'flag') {
        pRect(ctx, 6, -48 + bob, 2, 36, '#8d6e63');
        const wave = Math.floor(frame / 5) % 2;
        pBox(ctx, 8, -48 + bob + wave, 16, 10, '#e63946');
        pRect(ctx, 12, -45 + bob + wave, 6, 4, '#ffd166');
      } else if (holding === 'cup') {
        pBox(ctx, 6, -23 + bob, 4, 5, '#e9ecef');
        pRect(ctx, 7, -26 + bob, 1, 2, 'rgba(255,255,255,0.6)');
      } else if (holding === 'pen') {
        pRect(ctx, 6, -23 + bob, 6, 2, '#ffd166');
      } else if (holding === 'rifle') {
        pRect(ctx, -4, -26 + bob, 14, 3, '#111');
        pRect(ctx, 4, -30 + bob, 2, 8, '#111');
      }
    }
    ctx.restore();
  }

  // 真實 1984 軍用平頭裝甲押解車（外部視角：駕駛室＋防撞桿＋全封閉無窗鋼板押解艙＋頂部通氣柵＋旋轉警燈）
  function drawArmoredPrisonTruckExterior(ctx, x, y, t) {
    // 駕駛艙（左側平頭軍卡車頭）
    pBox(ctx, x, y + 14, 34, 38, '#2b3642', '#0b0d10');
    pBox(ctx, x + 3, y + 18, 14, 14, '#8ecae6', '#111'); // 傾斜擋風玻璃
    pRect(ctx, x + 5, y + 20, 4, 8, 'rgba(255,255,255,0.35)'); // 玻璃反光
    pBox(ctx, x - 3, y + 44, 38, 8, '#111', '#333'); // 重型防撞保險桿
    pRect(ctx, x - 2, y + 38, 3, 4, '#ffd166'); // 車頭大燈
    pCone(ctx, x - 2, y + 40, x - 54, y + 54, 24, 'rgba(255, 243, 176, 0.22)');

    // 後部全封閉鋼板押解艙（鉚接鋼板 + 高位窄通氣鐵柵 + 車尾雙開門閂）
    pBox(ctx, x + 35, y + 6, 86, 46, '#1b263b', '#0b0d10');
    // 鋼板鉚釘與接縫
    pRect(ctx, x + 63, y + 6, 1, 46, '#0f172a');
    pRect(ctx, x + 92, y + 6, 1, 46, '#0f172a');
    for (let rx = x + 39; rx <= x + 115; rx += 10) {
      pRect(ctx, rx, y + 9, 1, 1, '#64748b');
      pRect(ctx, rx, y + 48, 1, 1, '#64748b');
    }
    // 高於視線的窄長通氣鐵柵縫（絕非客車大玻璃窗）
    pBox(ctx, x + 44, y + 13, 44, 5, '#090d14', '#475569');
    for (let gx = x + 48; gx <= x + 84; gx += 6) {
      pRect(ctx, gx, y + 13, 2, 5, '#64748b');
    }
    // 車尾雙開鐵門與重型門閂
    pBox(ctx, x + 98, y + 12, 20, 38, '#243240', '#090d14');
    pRect(ctx, x + 108, y + 12, 1, 38, '#090d14');
    pRect(ctx, x + 104, y + 28, 9, 3, '#94a3b8'); // 重型橫向門閂

    // 車頂旋轉紅藍雙色警示燈與擴音喇叭
    const flash = Math.floor(t / 6) % 2 === 0;
    pBox(ctx, x + 56, y, 14, 6, flash ? '#ff0055' : '#00bbf9', '#111');
    pBox(ctx, x + 22, y + 8, 8, 6, '#475569', '#111'); // 擴音喇叭

    // 三軸重型越野輪胎與輪拱
    [x + 16, x + 56, x + 98].forEach(wx => {
      pBox(ctx, wx - 2, y + 44, 18, 12, '#0f172a', '#000');
      pBox(ctx, wx, y + 46, 14, 14, '#111', '#475569');
      pRect(ctx, wx + 4, y + 50, 6, 6, '#64748b');
    });
  }

  // 真實 1984 封閉鋼板囚車內部視角（無吊環、無軟墊椅、鐵皮窄長凳、頂部鐵絲網防爆燈、盡頭鋼筋隔離柵欄門）
  function drawPrisonTruckInterior(ctx, t) {
    const shakeY = Math.sin(t * 0.45) * 1.2;
    ctx.save();
    ctx.translate(0, Math.round(shakeY) * S);

    // 暗灰色鉚接鋼板車廂內壁與頂棚
    pRect(ctx, 0, 0, 320, 190, '#161b22');
    pRect(ctx, 0, 0, 320, 24, '#0d1117');
    // 垂直鋼板加強筋與鉚釘
    for (let vx = 18; vx < 310; vx += 46) {
      pRect(ctx, vx, 24, 4, 108, '#21262d');
      pRect(ctx, vx + 1, 30, 2, 2, '#484f58');
      pRect(ctx, vx + 1, 90, 2, 2, '#484f58');
    }

    // 頂部中央鐵絲網罩防爆燈（隨顛簸晃動昏暗黃光）
    const lampSway = Math.round(Math.sin(t * 0.12) * 2);
    pBox(ctx, 152 + lampSway, 24, 16, 8, '#ffd166', '#484f58');
    pCone(ctx, 160 + lampSway, 32, 160 + lampSway, 136, 140, 'rgba(255, 209, 102, 0.08)');

    // 高處巴掌大的通氣鐵柵縫（透進微弱雪光與排氣黑煙）
    pBox(ctx, 44, 34, 52, 8, '#90e0ef', '#30363d');
    for (let gx = 48; gx <= 92; gx += 6) pRect(ctx, gx, 34, 2, 8, '#161b22');
    pBox(ctx, 224, 34, 52, 8, '#90e0ef', '#30363d');
    for (let gx = 228; gx <= 272; gx += 6) pRect(ctx, gx, 34, 2, 8, '#161b22');

    // 車廂盡頭鋼筋隔離柵欄門（後方隱約可見背槍看守剪影）
    pBox(ctx, 128, 38, 64, 94, '#090c10', '#30363d');
    drawSpritePerson(ctx, { x: 162, y: 128, hair: '#0b0d10', coat: '#161b22', coatShade: '#0d1117', holding: 'rifle', frame: t });
    for (let bx = 134; bx <= 186; bx += 8) {
      pRect(ctx, bx, 38, 2, 94, '#484f58');
    }
    pRect(ctx, 128, 78, 64, 3, '#484f58');

    // 兩側焊死在鋼板上的冷軋鐵皮窄長凳（絕非軟墊沙發）
    pBox(ctx, 16, 106, 106, 6, '#30363d', '#0d1117');
    pRect(ctx, 32, 112, 4, 20, '#21262d');
    pRect(ctx, 96, 112, 4, 20, '#21262d');

    pBox(ctx, 198, 106, 106, 6, '#30363d', '#0d1117');
    pRect(ctx, 218, 112, 4, 20, '#21262d');
    pRect(ctx, 282, 112, 4, 20, '#21262d');

    // 壓花鋼板地板
    pRect(ctx, 0, 132, 320, 58, '#0d1117');
    for (let fx = 12; fx < 310; fx += 24) {
      pRect(ctx, fx, 146, 8, 2, '#21262d');
    }
    ctx.restore();
  }

  // 1984 綠皮客運慢車車廂（僅用於「南方郵電所」與「沉默的守望者」，無現代智慧型手機）
  function draw1984PassengerTrain(ctx, t, skyCol, farCol, midCol, isSunny = false) {
    pRect(ctx, 0, 22, 320, 74, skyCol);
    if (isSunny) {
      pRect(ctx, 252, 30, 16, 16, '#fff3b0');
      pRect(ctx, 249, 27, 22, 22, 'rgba(255, 243, 176, 0.25)');
    }
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 52 - t * 0.45) % 380 + 380) % 380 - 30;
      const bh = 22 + (i % 3) * 11;
      pRect(ctx, bx, 96 - bh, 42, bh, farCol);
    }
    const poleX = 320 - ((t * 3.8) % 380);
    pRect(ctx, poleX, 22, 4, 74, midCol);
    pRect(ctx, poleX - 7, 32, 18, 2, midCol);
    pRect(ctx, 0, 88, 320, 8, midCol);

    // 車廂頂棚、通風口與行李架
    pRect(ctx, 0, 0, 320, 24, '#3d362e');
    pRect(ctx, 0, 22, 320, 3, '#221e19');
    pRect(ctx, 24, 15, 72, 2, '#8d6e63'); // 行李架
    pBox(ctx, 42, 8, 22, 7, '#582f0e', '#111'); // 舊皮箱
    pRect(ctx, 220, 15, 72, 2, '#8d6e63');
    pBox(ctx, 240, 9, 18, 6, '#6c584c', '#111'); // 帆布包

    pRect(ctx, 0, 24, 18, 72, '#544b40');
    pRect(ctx, 102, 24, 26, 72, '#544b40');
    pRect(ctx, 216, 24, 24, 72, '#544b40');
    pRect(ctx, 302, 24, 18, 72, '#544b40');

    pBox(ctx, 108, 36, 14, 18, '#e8e2d0', '#2b2620');
    pRect(ctx, 112, 40, 6, 6, '#e63946');

    pRect(ctx, 16, 28, 288, 2, '#9e9e9e');
    for (let rx = 36; rx <= 284; rx += 38) {
      const sway = Math.round(Math.sin(t * 0.08 + rx) * 2);
      pRect(ctx, rx, 30, 2, 6, '#757575');
      pBox(ctx, rx - 2 + sway, 36, 6, 6, 'transparent', '#dcdcdc');
    }

    pRect(ctx, 0, 96, 320, 26, '#36322f');
    pRect(ctx, 0, 122, 320, 68, '#4d4843');
    if (isSunny) {
      const shift = Math.round(Math.sin(t * 0.02) * 8);
      pRect(ctx, 30 + shift, 128, 56, 36, 'rgba(255, 248, 210, 0.22)');
      pRect(ctx, 140 + shift, 128, 56, 36, 'rgba(255, 248, 210, 0.22)');
    }
    pBox(ctx, 18, 96, 84, 24, '#2b5b84', '#16324a');
    pRect(ctx, 18, 114, 84, 6, '#1d3f5c');
    pBox(ctx, 216, 96, 86, 24, '#2b5b84', '#16324a');
    pRect(ctx, 216, 114, 86, 6, '#1d3f5c');
  }

  function drawWorkstation1984(ctx, t, alertMode = false, sunnyOutside = false) {
    pRect(ctx, 0, 0, 320, 190, '#121816');
    for (let wy = 16; wy < 110; wy += 16) pRect(ctx, 0, wy, 320, 1, '#1b2421');
    pBox(ctx, 26, 20, 108, 68, sunnyOutside ? '#8ecae6' : '#0b192c', '#2b3330');
    if (sunnyOutside) {
      pRect(ctx, 106, 28, 14, 14, '#fff3b0');
    } else {
      pParticles(ctx, t, 24, '#dceefb', 0.3, 0.7, 1, 88);
    }
    pRect(ctx, 79, 20, 3, 68, '#2b3330');
    pRect(ctx, 26, 53, 108, 3, '#2b3330');

    pBox(ctx, 16, 110, 288, 56, '#332922', '#1a1410');
    // 1984 深凸面 CRT 顯示器 + 獨立機械鍵盤 + 撥盤電話 + 橡皮印章
    pBox(ctx, 172, 58, 72, 52, '#434a46', '#1e2220');
    const scrCol = alertMode ? (Math.floor(t / 6) % 2 === 0 ? '#800f2f' : '#d90429') : '#062612';
    pRect(ctx, 179, 64, 58, 36, scrCol);
    pRect(ctx, 168, 110, 80, 14, alertMode ? 'rgba(217, 4, 41, 0.25)' : 'rgba(56, 176, 0, 0.18)');
    pRect(ctx, 184, 70, 36, 2, alertMode ? '#fff' : '#38b000');
    pRect(ctx, 184, 77, 46, 2, alertMode ? '#ffd166' : '#70e000');
    pRect(ctx, 184, 84, 28, 2, alertMode ? '#fff' : '#38b000');
    pBox(ctx, 178, 112, 56, 6, '#6c757d', '#111'); // 機械鍵盤
    pBox(ctx, 132, 100, 24, 10, '#e8e2d0', '#333'); // 審查卷宗
    pBox(ctx, 252, 98, 10, 12, '#d90429', '#111'); // 紅印章
    pBox(ctx, 270, 96, 16, 14, '#212529', '#000'); // 撥盤電話
    pRect(ctx, 275, 101, 6, 6, '#e9ecef');
  }

  function drawHome404B1984(ctx, t, warmFire = true, snowOutside = true) {
    pRect(ctx, 0, 0, 320, 190, '#1c1613');
    for (let wy = 18; wy < 122; wy += 18) pRect(ctx, 0, wy, 320, 1, '#261e1a');
    pBox(ctx, 32, 22, 76, 62, snowOutside ? '#0f2537' : '#8ecae6', '#4a3b32');
    if (snowOutside) pParticles(ctx, t, 18, '#e0fbfc', -0.4, 0.6, 1, 84);
    pRect(ctx, 69, 22, 3, 62, '#4a3b32');
    pRect(ctx, 32, 52, 76, 3, '#4a3b32');
    // 窗台玻璃罐與枯枝
    pBox(ctx, 38, 74, 8, 10, '#a8dadc', '#2b3330');
    pRect(ctx, 41, 66, 2, 10, '#582f0e');

    pBox(ctx, 208, 48, 72, 74, '#4a352b', '#221712');
    pRect(ctx, 224, 76, 40, 46, '#120d0b');
    if (warmFire) {
      const flk = Math.floor(t / 4) % 3;
      pRect(ctx, 230, 96 - flk * 2, 28, 26 + flk * 2, '#f77f00');
      pRect(ctx, 236, 103 - flk, 16, 19 + flk, '#fcbf49');
      pRect(ctx, 192, 122, 104, 24, 'rgba(247, 127, 0, 0.16)');
    } else {
      pRect(ctx, 228, 116, 32, 6, '#555');
    }
    pRect(ctx, 0, 122, 320, 68, '#2c211b');
    pBox(ctx, 88, 96, 76, 26, '#583e2e', '#261a12');
  }

  // -----------------------------------------------------------------------
  // F. 開頭四幕原生 640x380 像素電影渲染
  // -----------------------------------------------------------------------
  renderCutsceneCanvas = function() {
    const canvas = document.getElementById('cutscene-canvas');
    if (!canvas || document.getElementById('intro-stage-cutscene').classList.contains('hidden')) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (!state.cutscene.paused) {
      state.cutscene.tick++;
      if (state.cutscene.tick % 520 === 0 && state.cutscene.act < 3) {
        state.cutscene.act++;
        updateCutsceneUI();
      }
    }

    const t = state.cutscene.tick;
    const act = state.cutscene.act;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (act === 0) {
      // ACT I: 1984 輪轉印刷機（捲紙軸＋鉛字架＋封條）與被押解的林默
      pSky(ctx, ['#0b0e14', '#161b26', '#212838']);
      pRect(ctx, 0, 126, 320, 64, '#1b1f26');
      pBox(ctx, 22, 32, 122, 94, '#2b303a', '#111');
      // 輪轉印刷機與巨型捲紙軸
      pBox(ctx, 40, 52, 74, 58, '#495057', '#1a1d24');
      pBox(ctx, 48, 60, 20, 20, '#f8f9fa', '#333'); // 捲紙軸
      pRect(ctx, 56, 68, 4, 4, '#111');
      pRect(ctx, 50, 74, 60, 8, '#ffd166'); // SEALED 封條
      pRect(ctx, 54, 76, 52, 3, '#d90429');
      const flk = Math.floor(t / 4) % 2;
      pRect(ctx, 88, 92 - flk * 3, 22, 18 + flk * 3, '#f77f00');
      pRect(ctx, 152, 122, 10, 4, '#e8e2d0'); // 踩髒的記者採訪本
      pParticles(ctx, t, 22, '#f8f9fa', 0.9, -0.4, 2, 125);
      drawSpritePerson(ctx, { x: 178, y: 128, hair: '#111', coat: '#1b263b', holding: 'rifle', pose: 'walk', frame: t });
      drawSpritePerson(ctx, { x: 214, y: 128, coat: '#3c4f3d', pose: 'walk', facing: -1, frame: t });
      drawSpritePerson(ctx, { x: 248, y: 128, hair: '#111', coat: '#1b263b', pose: 'walk', frame: t });
    } else if (act === 1) {
      // ACT II: 國宅 404B，小語抱著舊布偶輕咳、桌上藥瓶與紅字催租單
      drawHome404B1984(ctx, t, true, true);
      pBox(ctx, 112, 88, 8, 8, '#4cc9f0', '#111');
      pBox(ctx, 128, 92, 16, 4, '#ff4d4d', '#111');
      drawSpritePerson(ctx, { x: 66, y: 118, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
      drawSpritePerson(ctx, { x: 174, y: 122, hair: '#5c4033', coat: '#e6ccb2', scarf: '#f28482', pose: 'crouch', holding: 'doll', coughing: true, frame: t });
    } else if (act === 2) {
      // ACT III: 審訊室陳科長推協議書，林默記者證與斷筆尖鋼筆，右下角電子腳鐐特寫
      pSky(ctx, ['#14181d', '#1e242b', '#283038']);
      pRect(ctx, 0, 126, 320, 64, '#1b2026');
      pBox(ctx, 76, 98, 168, 28, '#3d444d', '#111');
      pBox(ctx, 146, 92, 26, 6, '#f8f9fa', '#111');
      pBox(ctx, 122, 94, 14, 4, '#90e0ef', '#111'); // 被沒收的記者證
      drawSpritePerson(ctx, { x: 112, y: 126, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      drawSpritePerson(ctx, { x: 204, y: 126, coat: '#3c4f3d', hasShackle: true, facing: -1, frame: t });
      pBox(ctx, 236, 134, 68, 38, '#0b1318', '#ff4d4d');
      pRect(ctx, 244, 154, 52, 8, '#495057');
      pRect(ctx, 262, 152, 16, 12, '#ff9f1c');
      pRect(ctx, 267, 155, 6, 6, Math.floor(t / 8) % 2 === 0 ? '#ff0055' : '#66e0ff');
    } else {
      // ACT IV: 雪夜長橋通往中央監視塔
      pSky(ctx, ['#070d17', '#0f1c2e', '#1a2d47']);
      pBox(ctx, 218, 20, 44, 108, '#1b263b', '#090d14');
      pBox(ctx, 210, 14, 60, 12, '#2b3a4a', '#090d14');
      pRect(ctx, 234, 17, 12, 5, '#ff4d4d');
      pCone(ctx, 240, 20, 110 + Math.sin(t * 0.03) * 65, 130, 68, 'rgba(255, 248, 200, 0.17)');
      pRect(ctx, 0, 128, 320, 62, '#cad2c5');
      pRect(ctx, 0, 124, 320, 4, '#4a4e69');
      drawSpritePerson(ctx, { x: 64 + Math.min(115, t * 0.24), y: 128, coat: '#3c4f3d', scarf: '#6c757d', pose: 'walk', hasShackle: true, frame: t });
      pParticles(ctx, t, 52, '#ffffff', -1.4, 1.1, 1);
    }

    // 細掃描線與電影黑邊壓條
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'ACT IV / IV'][act] || 'ACT I / IV';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // 1984 ARCHIVE REEL — #NA-404-771`, 14, 16);
    ctx.fillStyle = '#a8dadc';
    ctx.fillText(V620_INTRO_ACTS[act].title, 14, h - 9);
    ctx.restore();
  };

  // -----------------------------------------------------------------------
  // G. 結局三幕 + 第四幕專屬 THE END 終章落款原生 640x380 像素渲染
  // -----------------------------------------------------------------------
  function drawEndingFinaleCard(ctx, key, t) {
    const cfg = (V620_ENDINGS[key] || V620_ENDINGS.winter_survivor).theEnd;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    pRect(ctx, 0, 0, 320, 190, cfg.bg);

    // 依結局氛圍繪製專屬背景動態微粒
    if (cfg.particle === 'snow') {
      pParticles(ctx, t, 46, 'rgba(220, 238, 251, 0.55)', -0.7, 0.8, 1);
    } else if (cfg.particle === 'embers') {
      pParticles(ctx, t, 42, 'rgba(255, 183, 3, 0.72)', 0.3, -0.8, 1);
    } else if (cfg.particle === 'flyers') {
      pParticles(ctx, t, 34, 'rgba(248, 249, 250, 0.65)', 0.4, 0.6, 2);
    } else if (cfg.particle === 'aurora') {
      for (let ax = 0; ax < 320; ax += 6) {
        const wv = Math.sin(ax * 0.045 + t * 0.04) * 14;
        pRect(ctx, ax, 24 + wv, 6, 26, ax % 12 === 0 ? 'rgba(82, 183, 136, 0.35)' : 'rgba(181, 23, 158, 0.28)');
      }
    } else if (cfg.particle === 'sun') {
      pParticles(ctx, t, 32, 'rgba(255, 243, 176, 0.48)', 0.2, -0.3, 1);
    } else {
      for (let gx = 16; gx < 320; gx += 24) pRect(ctx, gx, 20, 1, 150, 'rgba(255,255,255,0.05)');
      for (let gy = 20; gy < 170; gy += 24) pRect(ctx, 16, gy, 288, 1, 'rgba(255,255,255,0.05)');
    }

    // 雙層復古外框
    pBox(ctx, 26, 26, 268, 138, 'rgba(0, 0, 0, 0.42)', cfg.accent);
    pBox(ctx, 30, 30, 260, 130, 'transparent', 'rgba(255, 255, 255, 0.18)');

    // 繪製高精細「THE END」像素大字 + 劇情副標 + 右下角印章
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.font = 'bold 54px Courier New';
    ctx.fillText('THE END', 324, 178);
    ctx.fillStyle = cfg.textCol;
    ctx.fillText('THE END', 320, 174);

    // 裝飾分隔線
    ctx.fillStyle = cfg.accent;
    ctx.fillRect(140, 196, 360, 3);

    // 劇情專屬副標與結局名稱
    ctx.fillStyle = cfg.accent;
    ctx.font = 'bold 15px Courier New';
    ctx.fillText(cfg.sub, 320, 228);

    ctx.fillStyle = '#e8e2d0';
    ctx.font = 'bold 16px Courier New';
    ctx.fillText(data.title || '', 320, 256);

    // 右下角傾斜印章
    ctx.translate(492, 282);
    ctx.rotate(-0.14);
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-68, -16, 136, 30);
    ctx.fillStyle = cfg.accent;
    ctx.font = 'bold 14px Courier New';
    ctx.fillText(cfg.stamp, 0, 4);
    ctx.restore();
  }

  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim.active) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 540 : 480;

    state.endingAnim.tick++;
    if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 3) {
      state.endingAnim.act++;
      state.endingAnim.staticBurst = 12;
      updateEndingCinemaUI();
    }

    const t = state.endingAnim.tick;
    const act = state.endingAnim.act;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};
    const sisHp = state.family ? state.family.sisHealth : 70;
    const sisHealthy = sisHp >= 65;
    const hasBribe = (state.totalBribesTaken || 0) >= 1;
    const hasRebel = (state.stats && state.stats.rebelSignalsSent >= 2) || (state.moralAllowedCount >= 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (act === 3) {
      drawEndingFinaleCard(ctx, key, t);
    } else if (key === 'harmony_zero') {
      if (act === 0) {
        // 真實 1984 軍用平頭裝甲押解車包圍國宅樓下，母親遺落毛線手套在雪地車輪印旁
        pSky(ctx, ['#090d16', '#141c2b', '#1f293d']);
        pRect(ctx, 0, 128, 320, 62, '#cad2c5');
        pBox(ctx, 18, 24, 84, 104, '#2b303a', '#111');
        pRect(ctx, 38, 48, 18, 24, '#ff4d4d');
        drawArmoredPrisonTruckExterior(ctx, 178, 70, t);
        drawSpritePerson(ctx, { x: 112, y: 128, hair: '#4a4e69', coat: '#6d597a', frame: t }); // 母親被攔在警戒線外
        pRect(ctx, 134, 134, 5, 4, '#e63946'); // 雪地裡遺落的毛線手套
        drawSpritePerson(ctx, { x: 146, y: 128, coat: '#3c4f3d', hasShackle: true, frame: t });
        drawSpritePerson(ctx, { x: 164, y: 128, hair: '#111', coat: '#1b263b', holding: 'rifle', frame: t });
        pParticles(ctx, t, 46, '#ffffff', -1.2, 1.0, 1);
      } else if (act === 1) {
        // 真實全封閉鉚接鋼板押解車內部（無吊環、無軟墊椅、鐵長凳、頂部網罩燈、後方鋼筋看守門）
        drawPrisonTruckInterior(ctx, t);
        drawSpritePerson(ctx, { x: 46, y: 106, coat: '#415a77', pose: 'cuffed_sit', frame: t });
        drawSpritePerson(ctx, { x: 84, y: 106, coat: '#3c4f3d', pose: 'cuffed_sit', frame: t }); // 林默低頭看連腰手銬
        drawSpritePerson(ctx, { x: 234, y: 106, coat: '#2b3a4a', pose: 'cuffed_sit', facing: -1, frame: t });
        drawSpritePerson(ctx, { x: 272, y: 106, coat: '#334155', pose: 'cuffed_sit', facing: -1, frame: t });
      } else {
        // 極北第七號瀝青礦區（井架天輪 + 窄軌 + V型翻斗礦車）
        pSky(ctx, ['#101620', '#1c2533', '#293547']);
        pRect(ctx, 0, 122, 320, 68, '#8da9c4');
        pRect(ctx, 0, 122, 320, 3, '#334155'); // 窄軌鋼軌
        pBox(ctx, 236, 22, 22, 100, '#0d131a', '#05070a');
        pBox(ctx, 228, 16, 38, 10, '#1b263b', '#05070a');
        pCone(ctx, 247, 22, 130 + Math.sin(t * 0.025) * 70, 126, 75, 'rgba(255, 248, 200, 0.18)');
        const mx = 46 + ((t * 0.35) % 140);
        drawSpritePerson(ctx, { x: mx, y: 122, coat: '#4a5568', pose: 'walk', hasShackle: true, frame: t });
        pBox(ctx, mx + 14, 102, 34, 18, '#2d3748', '#111'); // 裝滿瀝青礦石的翻斗車
        pRect(ctx, mx + 16, 99, 30, 4, '#0f172a');
        pBox(ctx, mx + 18, 118, 8, 8, '#111', '#555');
        pBox(ctx, mx + 36, 118, 8, 8, '#111', '#555');
        pParticles(ctx, t, 68, '#f0f4f8', -1.9, 1.2, 1);
      }
    } else if (key === 'family_perished') {
      if (act === 0) {
        drawHome404B1984(ctx, t, false, true);
        pBox(ctx, 114, 90, 18, 5, '#e8e2d0', '#333'); // 未兌換藥券
        pBox(ctx, 138, 126, 7, 7, '#d4a373', '#3d2c24'); // 地板掉落的舊布偶
        pRect(ctx, 140, 128, 2, 2, '#e63946');
        pParticles(ctx, t, 36, '#cfe8f3', -0.7, 0.8, 1);
      } else if (act === 1) {
        pSky(ctx, ['#070c14', '#0e1726', '#162338']);
        pRect(ctx, 0, 128, 320, 62, '#cad2c5');
        pRect(ctx, 76, 36, 4, 92, '#4a4e69');
        pRect(ctx, 71, 32, 14, 6, '#ffd166');
        pCone(ctx, 78, 38, 78, 130, 64, 'rgba(255, 209, 102, 0.16)');
        const wx = 86 + Math.min(110, t * 0.28);
        drawSpritePerson(ctx, { x: wx, y: 128, coat: '#2f3e46', scarf: '#6c757d', pose: 'walk', frame: t });
        pBox(ctx, wx + 12, 123, 8, 6, '#d4a373', '#111'); // 滑落雪地的牛皮紙藥袋
        pRect(ctx, wx + 22, 126, 4, 3, '#4cc9f0'); // 散落的藥盒
        pParticles(ctx, t, 48, '#ffffff', -0.8, 1.0, 1);
      } else {
        drawWorkstation1984(ctx, t, false, false);
        drawSpritePerson(ctx, { x: 158, y: 116, coat: '#2b303a', pose: 'desk', frame: t });
        pRect(ctx, 154, 102, 4, 4, '#ffd166');
      }
    } else if (key === 'rebellion_victory') {
      if (act === 0) {
        drawWorkstation1984(ctx, t, false, false);
        pRect(ctx, 179, 64, 58, 36, '#ffb703');
        pRect(ctx, 184, 72, 48, 3, '#fff');
        pRect(ctx, 184, 82, 42, 3, '#fff');
        drawSpritePerson(ctx, { x: 158, y: 116, coat: '#3c4f3d', pose: 'desk', frame: t });
        pParticles(ctx, t, 28, '#ffd166', 0.3, -0.9, 1);
      } else if (act === 1) {
        pSky(ctx, ['#1d1e2c', '#3d2c3e', '#7f4f24']);
        pRect(ctx, 0, 126, 320, 64, '#343a40');
        pBox(ctx, 24, 34, 66, 92, '#1d202f', '#0b0d10');
        pBox(ctx, 230, 42, 68, 84, '#1d202f', '#0b0d10');
        pRect(ctx, 138, 118, 44, 8, '#6c757d');
        drawSpritePerson(ctx, { x: 108, y: 126, coat: '#457b9d', holding: 'flag', pose: 'walk', frame: t });
        drawSpritePerson(ctx, { x: 196, y: 126, coat: '#3c4f3d', pose: 'walk', frame: t });
        if (hasRebel) pBox(ctx, 116, 78, 18, 10, '#e63946', '#ffd166');
        pParticles(ctx, t, 34, '#ff9f1c', 0.5, -1.0, 1);
      } else {
        pSky(ctx, ['#62b6cb', '#bee9e8', '#cae9ff']);
        pRect(ctx, 256, 24, 18, 18, '#ffb703');
        pRect(ctx, 0, 128, 320, 62, '#80b918');
        drawSpritePerson(ctx, { x: 104, y: 128, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawSpritePerson(ctx, {
          x: 158 + Math.sin(t * 0.08) * 26,
          y: 128,
          hair: '#5c4033',
          coat: '#f28482',
          pose: sisHealthy ? 'run' : 'walk',
          scale: 0.88,
          frame: t
        });
      }
    } else if (key === 'truth_martyr') {
      if (act === 0) {
        drawWorkstation1984(ctx, t, true, false);
        pRect(ctx, 26, 44, 146, 2, '#ff0055');
        pRect(ctx, 26, 62, 146, 2, '#ff0055');
        drawSpritePerson(ctx, { x: 158, y: 116, coat: '#3c4f3d', pose: 'desk', frame: t });
        pParticles(ctx, t, 32, '#ffbe0b', 0.6, -1.1, 1);
      } else if (act === 1) {
        pSky(ctx, ['#0d0a0f', '#1c1520', '#2d1e2f']);
        pRect(ctx, 0, 128, 320, 62, '#211d24');
        drawSpritePerson(ctx, { x: 84, y: 128, coat: '#4a4e69', holding: 'lamp', frame: t });
        drawSpritePerson(ctx, { x: 148, y: 128, coat: '#6d597a', holding: 'flag', frame: t });
        drawSpritePerson(ctx, { x: 212, y: 128, coat: '#3d405b', holding: 'lamp', frame: t });
        pParticles(ctx, t, 52, '#f8f9fa', 0.4, 0.7, 2);
      } else {
        pSky(ctx, ['#1b1b2f', '#272744', '#34345c']);
        pRect(ctx, 0, 132, 320, 58, '#4a4e69');
        pBox(ctx, 118, 48, 84, 84, 'rgba(144, 224, 239, 0.24)', '#90e0ef');
        pBox(ctx, 136, 74, 48, 36, '#434a46', '#111');
        pRect(ctx, 142, 79, 36, 22, '#062612');
        pRect(ctx, 146, 84, 26, 2, '#70e000');
        pRect(ctx, 154, 88, 3, 3, '#111');
        drawSpritePerson(ctx, { x: 86, y: 132, coat: '#9a8c98', frame: t });
        drawSpritePerson(ctx, { x: 234, y: 132, coat: '#c9ada7', facing: -1, frame: t });
      }
    } else if (key === 'loyal_director') {
      if (act === 0) {
        pSky(ctx, ['#141418', '#1f1f26', '#2a2a33']);
        pRect(ctx, 0, 128, 320, 62, '#18181f');
        pBox(ctx, 56, 102, 208, 26, '#3d251e', '#111');
        drawSpritePerson(ctx, { x: 144, y: 102, coat: '#0b090a', scarf: '#ffd166', frame: t });
        drawSpritePerson(ctx, { x: 212, y: 106, hair: '#adb5bd', coat: '#2b2d42', facing: -1, frame: t });
      } else if (act === 1) {
        drawHome404B1984(ctx, t, true, false);
        drawSpritePerson(ctx, { x: 174, y: 118, hair: '#5c4033', coat: '#e07a5f', pose: 'sit', holding: 'doll', frame: t });
        drawSpritePerson(ctx, { x: 96, y: 122, hair: '#4a4e69', coat: '#6d597a', pose: 'back', frame: t });
      } else {
        pSky(ctx, ['#080f21', '#0f1d3d', '#182b59']);
        for (let sx = 28; sx <= 248; sx += 54) {
          pBox(ctx, sx, 26, 44, 28, '#062612', '#2b3a4a');
          pRect(ctx, sx + 4, 32, 28, 2, '#38b000');
          pBox(ctx, sx, 62, 44, 28, '#062612', '#2b3a4a');
          pRect(ctx, sx + 4, 68, 32, 2, '#ffb703');
        }
        pRect(ctx, 0, 130, 320, 60, '#1c2541');
        drawSpritePerson(ctx, { x: 160, y: 130, coat: '#0b090a', pose: 'back', frame: t });
      }
    } else if (key === 'black_gold_tycoon') {
      if (act === 0) {
        drawHome404B1984(ctx, t, true, true);
        pBox(ctx, 106, 86, 28, 10, '#582f0e', '#111');
        pRect(ctx, 142, 92, 8, 3, '#ffd166');
        drawSpritePerson(ctx, { x: 78, y: 122, coat: '#3c4f3d', holding: 'bag', frame: t });
      } else if (act === 1) {
        pSky(ctx, ['#08121e', '#0f2036', '#193252']);
        pRect(ctx, 0, 118, 320, 72, '#1b263b');
        // 前傾式破冰貨輪船艏 + 煙囪黑煙
        pBox(ctx, 44, 68, 232, 50, '#2b2d42', '#0b0d10');
        pBox(ctx, 78, 44, 48, 24, '#415a77', '#0b0d10');
        pBox(ctx, 92, 32, 12, 12, '#111', '#475569');
        pParticles(ctx, t, 14, 'rgba(100, 116, 139, 0.55)', -1.2, -0.6, 3, 40);
        drawSpritePerson(ctx, { x: 168, y: 68, coat: '#3c4f3d', frame: t });
        drawSpritePerson(ctx, { x: 192, y: 68, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawSpritePerson(ctx, { x: 214, y: 72, hair: '#5c4033', coat: '#f28482', scale: 0.85, frame: t });
        pParticles(ctx, t, 44, '#e0fbfc', -1.8, 0.9, 1);
      } else {
        pSky(ctx, ['#48cae4', '#90e0ef', '#caf0f8']);
        pRect(ctx, 252, 22, 18, 18, '#ffd166');
        pRect(ctx, 0, 126, 320, 64, '#52b788');
        pBox(ctx, 28, 46, 98, 80, '#f8f9fa', '#adb5bd');
        pBox(ctx, 22, 38, 110, 10, '#e76f51', '#9e2a2b');
        pRect(ctx, 144, 118, 8, 8, '#e63946');
        pRect(ctx, 164, 118, 8, 8, '#e63946');
        drawSpritePerson(ctx, { x: 194, y: 120, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
        drawSpritePerson(ctx, { x: 242 + Math.sin(t * 0.07) * 18, y: 126, hair: '#5c4033', coat: '#f28482', pose: 'run', scale: 0.88, frame: t });
      }
    } else if (key === 'double_agent_ghost') {
      if (act === 0) {
        drawWorkstation1984(ctx, t, false, true);
        drawSpritePerson(ctx, { x: 114, y: 118, coat: '#1b263b', frame: t });
        drawSpritePerson(ctx, { x: 68, y: 118, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      } else if (act === 1) {
        drawWorkstation1984(ctx, t, false, false);
        pRect(ctx, 179, 64, 58, 36, '#03045e');
        pRect(ctx, 184, 71, 42, 2, '#00f5d4');
        pRect(ctx, 184, 80, 34, 2, '#00bbf9');
        pRect(ctx, 184, 89, 46, 2, '#00f5d4');
        drawSpritePerson(ctx, { x: 158, y: 116, coat: '#2b2d42', pose: 'desk', frame: t });
      } else {
        pSky(ctx, ['#0d1b2a', '#1b263b', '#2b3a4a']);
        pRect(ctx, 0, 130, 320, 60, '#090d14');
        pBox(ctx, 116, 26, 88, 104, '#2b2d42', '#090d14');
        pRect(ctx, 126, 36, 68, 56, '#457b9d');
        pBox(ctx, 48, 114, 224, 8, '#0b132b', '#00f5d4');
        pRect(ctx, 50, 116, 218, 4, '#00f5d4');
      }
    } else if (key === 'silent_watchman') {
      if (act === 0) {
        drawWorkstation1984(ctx, t, false, false);
        pBox(ctx, 96, 98, 28, 12, '#f8f9fa', '#111');
        pRect(ctx, 102, 101, 14, 4, '#d90429');
        drawSpritePerson(ctx, { x: 72, y: 118, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      } else if (act === 1) {
        // 1984 綠皮慢車車廂（無現代智慧型手機）
        draw1984PassengerTrain(ctx, t, '#caf0f8', '#90e0ef', '#2d6a4f', true);
        drawSpritePerson(ctx, { x: 64, y: 102, coat: '#3c4f3d', pose: 'sit', holding: 'book', frame: t });
        drawSpritePerson(ctx, { x: 248, y: 102, hair: '#adb5bd', coat: '#6c584c', pose: 'sit', holding: 'newspaper', facing: -1, frame: t });
      } else {
        pSky(ctx, ['#04120e', '#081c15', '#0d2b20']);
        for (let ax = 0; ax < 320; ax += 6) {
          const wave = Math.sin(ax * 0.045 + t * 0.04) * 14;
          pRect(ctx, ax, 22 + wave, 6, 24, ax % 12 === 0 ? 'rgba(82, 183, 136, 0.55)' : 'rgba(181, 23, 158, 0.45)');
        }
        pRect(ctx, 0, 126, 320, 64, '#d8f3dc');
        pBox(ctx, 86, 72, 78, 54, '#582f0e', '#261406');
        pRect(ctx, 104, 88, 22, 16, '#ffd166');
        pRect(ctx, 110, 91, 8, 8, '#ffb703'); // 貼在木屋窗邊的太陽蠟筆畫
        pRect(ctx, 224, 62, 3, 64, '#adb5bd');
        drawSpritePerson(ctx, { x: 196, y: 126, coat: '#3c4f3d', scarf: '#e63946', frame: t });
      }
    } else if (key === 'winter_survivor') {
      if (act === 0) {
        drawWorkstation1984(ctx, t, false, false);
        drawSpritePerson(ctx, { x: 132, y: 118, coat: '#3c4f3d', frame: t });
        pBox(ctx, 64, 72, 16, 24, '#adb5bd', '#222');
      } else if (act === 1) {
        pSky(ctx, ['#1d202f', '#2b2d42', '#3d405b']);
        pRect(ctx, 0, 126, 320, 64, '#4a4e69');
        drawSpritePerson(ctx, { x: 102, y: 126, hair: '#4a4e69', coat: '#6d597a', holding: 'cup', frame: t });
        drawSpritePerson(ctx, { x: 146, y: 126, coat: '#e07a5f', holding: 'cup', facing: -1, frame: t });
        drawSpritePerson(ctx, { x: 196, y: 126, hair: '#5c4033', coat: '#f28482', scarf: '#ffd166', scale: 0.88, frame: t });
      } else {
        drawWorkstation1984(ctx, t, false, true);
        drawSpritePerson(ctx, { x: 158, y: 116, coat: '#3c4f3d', holding: 'cup', pose: 'desk', frame: t });
      }
    } else if (key === 'border_ferryman') {
      if (act === 0) {
        pSky(ctx, ['#08121e', '#0f2036', '#193252']);
        pRect(ctx, 0, 126, 320, 64, '#e0fbfc');
        pBox(ctx, 108, 118, 36, 8, '#2b2d42', '#111');
        drawSpritePerson(ctx, { x: 86, y: 126, coat: '#457b9d', holding: 'lamp', frame: t });
        drawSpritePerson(ctx, { x: 164, y: 126, coat: '#3c4f3d', frame: t });
        drawSpritePerson(ctx, { x: 192, y: 126, hair: '#4a4e69', coat: '#6d597a', frame: t });
        pParticles(ctx, t, 46, '#ffffff', -1.4, 1.0, 1);
      } else if (act === 1) {
        pRect(ctx, 0, 0, 320, 190, '#3d2c24');
        pBox(ctx, 112, 28, 96, 72, '#caf0f8', '#221712');
        pParticles(ctx, t, 22, '#ffffff', -2.6, 0.5, 1, 100);
        pRect(ctx, 0, 122, 320, 68, '#2b1e16');
        pBox(ctx, 32, 106, 12, 16, '#ffd166', '#111'); // 角落煤油風燈
        drawSpritePerson(ctx, { x: 68, y: 122, coat: '#457b9d', holding: 'cup', frame: t });
        drawSpritePerson(ctx, { x: 224, y: 104, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
        drawSpritePerson(ctx, { x: 256, y: 106, hair: '#5c4033', coat: '#f28482', scarf: '#ffd166', pose: 'sit', holding: 'doll', scale: 0.88, frame: t });
      } else {
        pSky(ctx, ['#72efdd', '#ade8f4', '#caf0f8']);
        pRect(ctx, 256, 22, 18, 18, '#ffb703');
        pRect(ctx, 0, 126, 320, 64, '#74c69d');
        pBox(ctx, 36, 48, 132, 78, '#dda15e', '#7f4f24');
        pRect(ctx, 52, 68, 48, 28, '#fefae0');
        drawSpritePerson(ctx, { x: 76, y: 96, coat: '#457b9d', pose: 'desk', frame: t });
        drawSpritePerson(ctx, { x: 204, y: 126, coat: '#3c4f3d', holding: 'book', frame: t });
        drawSpritePerson(ctx, { x: 242, y: 126, hair: '#5c4033', coat: '#f28482', scale: 0.88, frame: t });
      }
    } else if (key === 'young_hawk') {
      if (act === 0) {
        pSky(ctx, ['#18161d', '#24212b', '#302c38']);
        pRect(ctx, 0, 128, 320, 62, '#141218');
        pBox(ctx, 72, 102, 176, 26, '#4a2c2a', '#111');
        pBox(ctx, 136, 94, 34, 8, '#f8f9fa', '#111');
        drawSpritePerson(ctx, { x: 124, y: 102, coat: '#0b090a', holding: 'pen', frame: t });
        drawSpritePerson(ctx, { x: 196, y: 102, hair: '#adb5bd', coat: '#2b2d42', facing: -1, frame: t });
      } else if (act === 1) {
        drawHome404B1984(ctx, t, true, false);
        drawSpritePerson(ctx, { x: 148, y: 104, hair: '#5c4033', coat: '#f28482', pose: 'sit', holding: 'doll', frame: t });
      } else {
        pSky(ctx, ['#1d202f', '#2b2d42', '#3d405b']);
        pRect(ctx, 0, 126, 320, 64, '#edf2f4');
        pBox(ctx, 32, 48, 86, 78, '#4a4e69', '#1d202f');
        pRect(ctx, 58, 86, 32, 6, '#ffd166');
        pBox(ctx, 124, 118, 12, 8, '#bc6c25', '#333'); // 402B 門口遺落的舊竹籃
        drawSpritePerson(ctx, { x: 176 + Math.min(64, t * 0.18), y: 126, coat: '#0b090a', pose: 'walk', frame: t });
        if (hasBribe) pRect(ctx, 182 + Math.min(64, t * 0.18), 104, 4, 2, '#ffd166');
      }
    } else {
      // 12. 南方郵電所
      if (act === 0) {
        drawHome404B1984(ctx, t, true, true);
        pBox(ctx, 56, 114, 20, 6, '#4cc9f0', '#111');
        drawSpritePerson(ctx, { x: 112, y: 122, coat: '#3c4f3d', holding: 'letter', frame: t });
      } else if (act === 1) {
        // 1984 綠皮慢車車廂（無現代智慧型手機，乘客翻閱摺疊報紙，小語抱布偶依偎母親）
        draw1984PassengerTrain(ctx, t, '#bde0fe', '#80ed99', '#38a3a5', true);
        drawSpritePerson(ctx, { x: 48, y: 102, hair: '#adb5bd', coat: '#7f5539', pose: 'sit', holding: 'newspaper', frame: t });
        drawSpritePerson(ctx, { x: 138, y: 124, hair: '#181a20', coat: '#4f6d4e', holding: 'book', frame: t });
        drawSpritePerson(ctx, {
          x: 236,
          y: 104,
          hair: '#5c4033',
          coat: '#e6ccb2',
          scarf: '#f28482',
          pose: 'sit',
          holding: 'doll',
          scale: 0.9,
          coughing: !sisHealthy,
          frame: t
        });
        drawSpritePerson(ctx, { x: 268, y: 102, hair: '#2b2d42', coat: '#9c6644', pose: 'sit', frame: t });
      } else {
        pSky(ctx, ['#62b6cb', '#90e0ef', '#caf0f8']);
        pRect(ctx, 252, 22, 18, 18, '#ffb703');
        pRect(ctx, 0, 126, 320, 64, '#52b788');
        pBox(ctx, 32, 46, 118, 80, '#bc4749', '#6a040f');
        pRect(ctx, 52, 72, 44, 28, '#fefae0');
        drawSpritePerson(ctx, { x: 74, y: 100, coat: '#4f6d4e', pose: 'desk', frame: t });
        drawSpritePerson(ctx, { x: 132, y: 126, hair: '#adb5bd', coat: '#6c584c', facing: -1, frame: t });
        drawSpritePerson(ctx, { x: 218, y: 126, hair: '#4a4e69', coat: '#6d597a', holding: 'cup', frame: t });
      }
    }

    // 細微 CRT 掃描線與電影黑邊壓條
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / III', 'ACT II / III', 'ACT III / III', 'FINALE // END'][act] || 'ACT I / III';
    ctx.fillStyle = data.stampColor || '#66ff99';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // 16-BIT ARCHIVE — ${data.docCode || '#NA-404-771'}`, 14, 16);
    ctx.fillStyle = '#e8e2d0';
    ctx.fillText(data.title || '', 14, h - 9);

    if (state.endingAnim.staticBurst > 0) {
      state.endingAnim.staticBurst--;
      ctx.fillStyle = `rgba(255, 255, 255, ${state.endingAnim.staticBurst * 0.035})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  };
})();

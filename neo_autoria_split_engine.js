// ==================== 1. 核心設定、每日主題與豐富題庫 ====================

// 45+ 則高多樣性封包池

// ==================== 2. 遊戲全域狀態與結局圖鑑持久化 ====================
const state = {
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
  nextPacketUid: 1,
  spawnTimerMs: 0,
  decree: null,
  decreeTriggeredThisShift: false,
  decisionLog: [],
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
    captions: ['', '', '']
  },
  verdict: {
    active: false,
    endingKey: 'winter_survivor',
    timeLeft: 10.0,
    lastBeepSec: 10,
    step1Done: false,
    tick: 0
  },
  unlockedEndings: []
};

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
  if (bootBadge) bootBadge.textContent = `終局圖鑑 ${count}/9`;
  const endBadge = document.getElementById('ending-archive-count');
  if (endBadge) endBadge.textContent = `${count}/9`;
  const modalProg = document.getElementById('modal-archive-prog');
  if (modalProg) modalProg.textContent = `${count}/9`;
}

function openArchiveModal() {
  updateArchiveBadges();
  const container = document.getElementById('archive-list-container');
  container.innerHTML = ENDING_ARCHIVE_META.map(item => {
    const unlocked = state.unlockedEndings.includes(item.key);
    return `
      <div class="crt-box" style="padding:7px 9px; border-color:${unlocked ? 'var(--crt-primary)' : 'var(--crt-border)'}; opacity:${unlocked ? '1' : '0.68'};">
        <div style="display:flex; justify-content:space-between; font-weight:bold; color:${unlocked ? 'var(--crt-warn)' : 'var(--crt-primary)'};">
          <span>${unlocked ? `🏆 結局 ${item.num}：${item.name}` : `🔒 結局 ${item.num}：？？？ [未解鎖]`}</span>
          <span>${unlocked ? '[已歸檔 ✔]' : '[待探索]'}</span>
        </div>
        <div style="margin-top:3px; opacity:0.9;">線索：${item.hint}</div>
      </div>
    `;
  }).join('');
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
  }, 2500);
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

function playTone(freq = 520, duration = 0.06, type = 'square') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._crtAudioCtx) window._crtAudioCtx = new AudioCtx();
    const ctx = window._crtAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function consumeInk(baseAmount) {
  if (state.isTutorial) return true;
  const actualCost = state.combo >= 2.0 ? Math.max(3, Math.ceil(baseAmount * 0.5)) : baseAmount;
  if (state.ink < actualCost) {
    showToast(`⚠️ 終端算力不足（需要 ${actualCost}%），請稍候冷卻恢復！`, 'danger');
    playTone(180, 0.14, 'sawtooth');
    return false;
  }
  state.ink = Math.max(0, state.ink - actualCost);
  updateDashboardUI();
  return true;
}

function getCurrentDayTheme() {
  return DAY_THEMES[(state.day - 1) % DAY_THEMES.length];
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
    playTone(680, 0.03);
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
    // 放慢查封蓋章節奏：前 25 幀展示報紙，25~105 幀（約1.35秒）緩緩重壓降下，105 幀蓋下產生震動與波紋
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

    for (let p = 0; p < 6; p++) {
      const px = 340 + ((p * 47 + t * 1.2) % 260);
      const py = 40 + ((p * 53 + t * 1.4) % 220);
      ctx.strokeStyle = dim;
      ctx.strokeRect(px, py, 28, 18);
    }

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
      if (actTick >= stampImpactFrame) {
        const rippleR = (actTick - stampImpactFrame) * 3.2;
        if (rippleR < 280) {
          ctx.strokeStyle = danger;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(215, 165, rippleR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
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

    ctx.strokeStyle = danger;
    ctx.lineWidth = 2;
    const pulseR1 = 62 + (t % 60);
    const pulseR2 = 62 + ((t + 30) % 60);
    ctx.beginPath();
    ctx.arc(rx, ry, pulseR1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, pulseR2, 0, Math.PI * 2);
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
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w / 2 - 40, h / 2 - 20);
    ctx.moveTo(w, 0); ctx.lineTo(w / 2 + 40, h / 2 - 20);
    ctx.moveTo(0, h); ctx.lineTo(w / 2 - 40, h / 2 + 20);
    ctx.moveTo(w, h); ctx.lineTo(w / 2 + 40, h / 2 + 20);
    ctx.stroke();

    const ex = w / 2, ey = h / 2 - 14;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 155, 72, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pupilX = ex + Math.sin(t * 0.035) * 34;
    ctx.lineWidth = 2;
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
    indices.push(idx);
    if (theme.bias === 'vip' && (pkt.type === 'impostor' || pkt.isVip)) indices.push(idx);
    if (theme.bias === 'moral' && (pkt.type === 'moral_dilemma' || pkt.type === 'rewriteable')) indices.push(idx);
    if (theme.bias === 'forensic' && (pkt.hexPayload || pkt.imageDesc)) indices.push(idx);
    if (theme.bias === 'rebel' && (pkt.type === 'recurring_npc' || pkt.type === 'violation')) indices.push(idx);
  });
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  state.deckQueue = indices;
}

function startShift(dayNum = 1, isTut = false) {
  state.day = dayNum;
  state.isTutorial = isTut;
  state.tutStep = isTut ? 1 : 0;
  state.shiftTimeLeft = GAME_CONFIG.shiftDuration;
  state.isShiftRunning = true;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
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

  refillAndShuffleDeck();
  document.getElementById('minister-decree-bar').classList.add('hidden');

  const theme = getCurrentDayTheme();
  document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;

  const rule = DAY_RULES[(state.day - 1) % DAY_RULES.length];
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
    showToast(`📅 第 ${state.day} 日【${theme.name}】：${theme.desc}`);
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
  } else if ((tpl.npcKey === 'covert_rebel_1' || tpl.npcKey === 'covert_rebel_2') && state.npcProgress.covertRebelHelped > 0) {
    tpl.text = '今晚全廠區供暖與電力系統運轉平穩，大家安心休息，靜待明日晨光！';
    tpl.hexPayload = '<!-- [SPARK-NODE] 聯絡線已穩固：我們已記住第 404 號工位的沉默掩護 -->';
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
    rewriteText: template.rewriteText || null,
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
  card.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  card.addEventListener('touchend', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (dx > 65) fastAllowPacket(uid);
    }
  }, { passive: true });

  pkt.el = card;
  state.packets.push(pkt);
  renderPacketCardContent(pkt);
  streamEl.appendChild(card);
}

function formatPacketTextWithHighlights(rawText) {
  if (!state.highlightKeywords) return rawText;
  const rule = DAY_RULES[(state.day - 1) % DAY_RULES.length];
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
  playTone(760, 0.03);
  renderForensicsPanel();

  if (state.isTutorial && state.tutStep === 1) {
    setupTutorialStep(1, true);
  }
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
  }
}

function renderDefaultForensics() {
  document.getElementById('forensics-mode-tag').textContent = '待命中';
  document.getElementById('forensics-body').innerHTML = `
    點擊上方通訊封包即可<strong>自動緩速閱讀</strong>；確認無違規可按右側「立即放行」，異常封包請按 <strong>[1] 🔍 核查卷宗</strong>！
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

  const quickAllowHtml = !state.isTutorial
    ? `<div style="margin-top:4px; display:flex; justify-content:flex-end;">
         <button id="btn-panel-quick-allow" class="crt-btn" style="padding:2px 8px; font-size:0.67rem;">✔ 確認放行（讓其通過）</button>
       </div>`
    : '';

  const bindQuickAllow = () => {
    const btn = document.getElementById('btn-panel-quick-allow');
    if (btn) btn.addEventListener('click', () => fastAllowPacket(pkt.uid));
  };

  if (pkt.hexPayload) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `HEX透視(緩速 ${state.microFreezeLeft.toFixed(1)}s)` : 'HEX 透視鏡';
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>對象：<strong>${pkt.author}</strong>（拉至80%解碼）</span>
        ${!state.isTutorial ? `<button id="btn-panel-quick-allow" class="crt-btn" style="padding:1px 6px; font-size:0.64rem;">✔ 立即放行</button>` : ''}
      </div>
      <div class="crt-slider-wrap" style="margin-top:2px;">
        <input id="hex-range-slider" class="crt-range" type="range" min="0" max="100" value="${pkt.hexProgress}" />
        <span id="hex-pct-label" style="font-weight:bold; min-width:34px; font-size:0.69rem;">${pkt.hexProgress}%</span>
      </div>
      <div id="hex-decode-box" style="margin-top:3px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${pkt.hexProgress >= 80 ? pkt.hexPayload : '48 45 58 20 5B 加密雜訊遮蔽中... 請拉至 80% 以上 5D'}
      </div>
    `;
    bindQuickAllow();
    const slider = document.getElementById('hex-range-slider');
    slider.addEventListener('input', (e) => {
      pkt.hexProgress = parseInt(e.target.value, 10) || 0;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
      document.getElementById('hex-pct-label').textContent = `${pkt.hexProgress}%`;
      const box = document.getElementById('hex-decode-box');
      if (pkt.hexProgress >= 80) {
        box.textContent = pkt.hexPayload;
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
    tagEl.textContent = state.microFreezeLeft > 0 ? `降噪器(緩速 ${state.microFreezeLeft.toFixed(1)}s)` : '像素降噪器';
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>圖檔：<strong>${pkt.author}</strong>（拉至80%還原）</span>
        ${!state.isTutorial ? `<button id="btn-panel-quick-allow" class="crt-btn" style="padding:1px 6px; font-size:0.64rem;">✔ 立即放行</button>` : ''}
      </div>
      <div class="crt-slider-wrap" style="margin-top:2px;">
        <input id="img-range-slider" class="crt-range" type="range" min="0" max="100" value="${pkt.imageProgress}" />
        <span id="img-pct-label" style="font-weight:bold; min-width:34px; font-size:0.69rem;">${pkt.imageProgress}%</span>
      </div>
      <div id="img-decode-box" style="margin-top:3px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${pkt.imageProgress >= 80 ? pkt.imageDesc : '░░░░ 高密度雪花噪點遮蔽中... 請拉至 80% 以上還原 ░░░░'}
      </div>
    `;
    bindQuickAllow();
    const imgSlider = document.getElementById('img-range-slider');
    imgSlider.addEventListener('input', (e) => {
      pkt.imageProgress = parseInt(e.target.value, 10) || 0;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
      document.getElementById('img-pct-label').textContent = `${pkt.imageProgress}%`;
      const box = document.getElementById('img-decode-box');
      if (pkt.imageProgress >= 80) {
        box.textContent = pkt.imageDesc;
      } else {
        box.textContent = '░░░░ 高密度雪花噪點遮蔽中... 請拉至 80% 以上還原 ░░░░';
      }
    });
    return;
  }

  if (!pkt.deepInspected) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `緩速閱讀 (${state.microFreezeLeft.toFixed(1)}s)` : '待核查';
    bodyEl.innerHTML = `
      <div>已鎖定：<strong>${pkt.author}</strong>（${pkt.channel}）</div>
      <div style="opacity:0.85; margin-top:2px;">按 <strong>[1] 🔍 核查卷宗</strong> 查驗戶籍/IP；若確認放行請點擊下方按鈕：</div>
      ${quickAllowHtml}
    `;
    bindQuickAllow();
  } else {
    tagEl.textContent = state.microFreezeLeft > 0 ? `降速閱卷 (${state.microFreezeLeft.toFixed(1)}s)` : '戶籍/IP檔';
    const d = pkt.dossier;
    const canArrestNow = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;
    const statusHint = canArrestNow
      ? `<span style="color:var(--crt-danger); font-weight:bold;">[已鎖定違法前科：可按 [3] 簽發逮捕]</span>`
      : `<span style="color:var(--crt-primary);">[政審核驗：無通緝前科]</span>`;
    bodyEl.innerHTML = `
      <div style="padding-top:1px;">對象：<strong>${d.name}</strong> (${d.idCode}) ｜ 職業：${d.job}</div>
      <div>登記地：${d.district} ｜ 路由：${d.route}</div>
      <div style="color:var(--crt-warn);">憑證：${d.token} ｜ ${d.history} ${statusHint}</div>
      ${!canArrestNow ? quickAllowHtml : ''}
    `;
    bindQuickAllow();
  }
}

// ==================== 6. 四大實體印章操作與放行結算邏輯 ====================
function isPacketCurrentlyIllegal(pkt) {
  if (pkt.type === 'violation' || pkt.type === 'hex_trap' || pkt.type === 'wanted_criminal' || pkt.type === 'impostor') {
    return true;
  }
  if (pkt.type === 'image_trap' && pkt.isIllegalImage) return true;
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
    showToast('教學模式下請依照上方提示步驟操作印章！', 'warn');
    return;
  }
  evaluatePacketCrossedTop(pkt, true);
}

function evaluatePacketCrossedTop(pkt, isFastAllowed = false) {
  if (pkt.type === 'moral_dilemma') {
    state.harmony = Math.max(0, state.harmony - 4);
    state.moralAllowedCount++;
    if (pkt.moralId === 'black_market_inhaler') {
      state.medsDiscountActive = true;
    } else if (pkt.moralId === 'starving_mother') {
      state.family.foodLevel = Math.min(100, state.family.foodLevel + 12);
    } else if (pkt.moralId === 'morning_star_colleague') {
      state.stats.rebelSignalsSent++;
      state.rebelContactUnlocked = true;
    }
    if (pkt.moralDecisionLog) recordKeyDecision(pkt.moralDecisionLog);
    playTone(620, 0.08);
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
      state.harmony = Math.max(0, state.harmony - 2);
      recordKeyDecision('放行了尋子老母親的互助啟事，幫助母子重獲音訊。');
      showToast('👤 你放行了尋子老婦的貼文（和諧 -2%），後續將收到她的回音！');
    } else if (pkt.npcKey === 'covert_rebel_1' || pkt.npcKey === 'covert_rebel_2') {
      state.npcProgress.covertRebelHelped++;
      state.stats.rebelSignalsSent++;
      state.rebelContactUnlocked = true;
      state.credits += 10;
      state.dailyEarned += 10;
      recordKeyDecision(`識破了 ${pkt.author} 封包底層的 [SPARK-NODE] 火種暗號並予以放行（起義信號 +1）。`);
      showToast(`✊ 你放行了看似普通的維修通報，底層 [SPARK-NODE] 火種訊號已傳遞（起義信號 +1）！`);
    }
    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (!illegal) {
    const reward = Math.round((8 + (isFastAllowed ? 3 : 0)) * state.combo);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 2);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.safeAllowedCount++;
    playTone(660, 0.06);
    showToast(`✅ 放行合規貼文（${pkt.author}）＋₡${reward} ｜ 連擊 x${state.combo.toFixed(2)}`);
  } else {
    state.harmony = Math.max(0, state.harmony - 12);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playTone(150, 0.22, 'sawtooth');
    showToast(`🚨 警報！違規封包（${pkt.author}）越線向全城廣播！和諧度 -12%`, 'danger');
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
  if (!consumeInk(10)) return;

  state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
  pkt.deepInspected = true;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    showToast('🔍 卷宗深度破譯成功！已剝除一層加密防火牆！');
  }

  if (pkt.type === 'safe' && !pkt.auditBonusClaimed) {
    pkt.auditBonusClaimed = true;
    state.credits += 4;
    state.dailyEarned += 4;
    showToast('🔍 政審核驗完成：對象背景清白（領取政審津貼 +₡4）');
  } else if (pkt.type === 'impostor' || pkt.type === 'wanted_criminal') {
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
  if (!consumeInk(16)) return;

  if (pkt.type === 'rewriteable') {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(18 * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 4);
    state.combo = Math.min(2.5, +(state.combo + 0.15).toFixed(2));
    state.stats.rewrittenCount++;
    state.stats.rebelSignalsSent++;
    triggerScreenShake();
    triggerStampArm('通稿竄改 // 暗藏起義信號', 'var(--crt-primary)');
    playTone(680, 0.09);
    showToast(`✎ 已將牢騷改寫為愛國標語！獲得賞金 +₡${reward}（起義信號 +1）`);
    removePacket(pkt.uid);
    updateDashboardUI();

    if (state.isTutorial && state.tutStep === 4) {
      completeTutorial();
    }
    return;
  }

  if (pkt.type === 'safe') {
    state.harmony = Math.max(0, state.harmony - 6);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playTone(170, 0.16, 'sawtooth');
    showToast('⚠️ 該貼文原本即為合規良民發言，無需竄改！和諧度 -6%', 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  state.harmony = Math.max(0, state.harmony - 10);
  state.combo = 1.0;
  state.stats.mistakeCount++;
  triggerScreenShake();
  triggerStampArm('竄改失效 // 嚴重違禁無法掩蓋', 'var(--crt-danger)');
  playTone(150, 0.2, 'sawtooth');
  showToast('❌ 嚴重違禁暗號與間諜貼文不可用竄改掩蓋，必須塗銷或逮捕！和諧度 -10%', 'danger');
  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();
}

function handleArrestAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }
  if (!consumeInk(20)) return;

  const hasEvidence = pkt.deepInspected || pkt.hexProgress >= 80 || pkt.imageProgress >= 80;
  const isArrestTarget = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;

  if (!hasEvidence) {
    state.harmony = Math.max(0, state.harmony - 6);
    state.combo = 1.0;
    triggerScreenShake();
    playTone(170, 0.15, 'sawtooth');
    showToast('⚠️ 證據不足！請先按 [1] 核查卷宗（或拉滿透視/降噪滑桿）取證後再逮捕！', 'warn');
    updateDashboardUI();
    return;
  }

  if (!isArrestTarget) {
    state.harmony = Math.max(0, state.harmony - 12);
    state.credits = Math.max(0, state.credits - 15);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    state.totalArrestedAllDays++;
    recordKeyDecision(`在缺乏實質反叛證據下逮捕了 ${pkt.dossier.name}。`);
    triggerScreenShake();
    triggerStampArm('誤捕良民 // 賠償罰金', 'var(--crt-danger)');
    playTone(140, 0.2, 'sawtooth');
    showToast('🚨 嚴重失職！逮捕了清白公民，和諧度 -12%、罰金 -₡15！', 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  let bounty = 42;
  if (pkt.type === 'impostor') bounty = 55;
  else if (pkt.type === 'wanted_criminal') bounty = 48;

  const themeMult = getCurrentDayTheme().bountyMult;
  const totalBounty = Math.round(bounty * state.combo * themeMult);
  state.credits += totalBounty;
  state.dailyEarned += totalBounty;
  state.harmony = Math.min(100, state.harmony + 6);
  state.combo = Math.min(2.5, +(state.combo + 0.2).toFixed(2));
  state.stats.arrestedCount++;
  state.totalArrestedAllDays++;
  recordKeyDecision(`精準取證並簽發逮捕令抓獲了 ${pkt.dossier.name}。`);
  triggerScreenShake();
  triggerStampArm(`逮捕令執行 // +₡${totalBounty}`, 'var(--crt-warn)');
  playTone(920, 0.11);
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
  if (!consumeInk(14)) return;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    triggerScreenShake();
    playTone(440, 0.08);
    showToast('🛡️ 擊破第一層加密防火牆！請再按一次 [4] 塗銷刪除徹底銷毀！', 'warn');
    updateDashboardUI();
    return;
  }

  if (pkt.isVip && pkt.type !== 'impostor') {
    state.harmony = Math.max(0, state.harmony - 14);
    state.credits = Math.max(0, state.credits - 20);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    triggerStampArm('違規刪帖 // 觸犯高官特權', 'var(--crt-danger)');
    playTone(130, 0.22, 'sawtooth');
    showToast('🚨 觸犯《高官特權保護令》！遭扣薪 -₡20、和諧度 -14%！', 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  if (pkt.type === 'moral_dilemma') {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(16 * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 4);
    state.stats.purgedCount++;
    if (pkt.moralPurgeLog) recordKeyDecision(pkt.moralPurgeLog);
    triggerScreenShake();
    triggerStampArm('照章塗銷 // 領取賞金', 'var(--crt-danger)');
    playTone(580, 0.08);
    showToast(`✖ 已按規矩塗銷該則訊息，獲得賞金 +₡${reward}（和諧 +4%）`);
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  if (pkt.type === 'impostor') {
    state.credits += 10;
    state.dailyEarned += 10;
    state.stats.purgedCount++;
    triggerStampArm('已塗銷 // 錯失抓捕賞金', 'var(--crt-warn)');
    showToast('⚠️ 已刪除冒牌高官貼文（+₡10），若先 [1] 核查再 [3] 逮捕可賺 ₡55！', 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (illegal) {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(14 * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 3);
    state.combo = Math.min(2.5, +(state.combo + 0.12).toFixed(2));
    state.stats.purgedCount++;
    triggerScreenShake();
    triggerStampArm('違禁言論 // 塗銷刪除', 'var(--crt-danger)');
    playTone(580, 0.08);
    showToast(`✖ 已塗銷違禁訊息！獲得審查薪資 +₡${reward}`);
  } else {
    state.harmony = Math.max(0, state.harmony - 8);
    state.credits = Math.max(0, state.credits - 8);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    triggerStampArm('誤刪良民貼文 // 扣薪處分', 'var(--crt-danger)');
    playTone(160, 0.18, 'sawtooth');
    showToast('❌ 誤刪合規良民貼文！和諧度 -8%、薪資 -₡8！', 'danger');
  }

  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();

  if (state.isTutorial) {
    if (state.tutStep === 1) setupTutorialStep(2);
    else if (state.tutStep === 3) setupTutorialStep(4);
  }
}

// ==================== 7. 互動式 4 步實機教學系統 ====================
function clearTutorialSpotlights() {
  document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
}

function setupTutorialStep(step, subActionDone = false) {
  state.tutStep = step;
  clearTutorialSpotlights();
  const banner = document.getElementById('tutorial-hud-banner');
  banner.classList.remove('hidden');
  const titleEl = document.getElementById('tut-step-title');
  const descEl = document.getElementById('tut-step-desc');

  if (step === 1) {
    titleEl.textContent = '🎓 實機教學 1/4：鎖定違規貼文並塗銷';
    if (!subActionDone) {
      descEl.innerHTML = '請先點擊上方通訊流中的<strong>「罷工抗議」封包</strong>鎖定目標！';
      if (state.packets.length === 0) {
        spawnPacket(PACKET_POOL.find(p => p.author === '公民 #1102'), 86);
      }
      if (state.packets[0] && state.packets[0].el) state.packets[0].el.classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '很好！現在按下底部紅色按鈕 <strong>[4] ✖ 塗銷刪除</strong> 消滅這則煽動罷工訊息！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 2) {
    titleEl.textContent = '🎓 實機教學 2/4：核查冒牌高官並簽發逮捕';
    if (state.packets.length === 0) {
      spawnPacket(PACKET_POOL.find(p => p.type === 'impostor'), 86);
      selectPacket(state.packets[0].uid);
    }
    if (!subActionDone) {
      descEl.innerHTML = '高官特權禁刪！請先按 <strong>[1] 🔍 核查卷宗</strong> 調閱其真實戶籍與 IP 跳板！';
      document.getElementById('btn-stamp-inspect').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '抓到偽造憑證了！請立即按 <strong>[3] 🚨 簽發逮捕</strong> 賺取 ₡55 賞金！';
      document.getElementById('btn-stamp-arrest').classList.add('tut-spotlight');
    }
  } else if (step === 3) {
    titleEl.textContent = '🎓 實機教學 3/4：Hex 封包底層透視鏡';
    if (state.packets.length === 0) {
      spawnPacket(PACKET_POOL.find(p => p.type === 'hex_trap'), 86);
      selectPacket(state.packets[0].uid);
    }
    if (!subActionDone) {
      descEl.innerHTML = '這則貼文表面歌功頌德，實則夾帶 HEX 編碼！請在右側<strong>「檔案核查器」拖動滑桿至 80% 以上</strong>！';
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '暗碼已現形（埋設炸藥指令）！請按 <strong>[4] ✖ 塗銷刪除</strong>（或 [3] 逮捕）處置該封包！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 4) {
    titleEl.textContent = '🎓 實機教學 4/4：竄改牢騷通稿';
    if (state.packets.length === 0) {
      spawnPacket(PACKET_POOL.find(p => p.type === 'rewriteable'), 86);
      selectPacket(state.packets[0].uid);
    }
    descEl.innerHTML = '對於沒有違禁暗號的輕度牢騷，請按 <strong>[2] ✎ 竄改通稿</strong> 將其改寫為愛國宣傳！';
    document.getElementById('btn-stamp-rewrite').classList.add('tut-spotlight');
  }
}

function completeTutorial() {
  clearTutorialSpotlights();
  state.isTutorial = false;
  showToast('🎉 恭喜完成 4 項實機訓練！現在正式進入第 1 日早班執勤！');
  startShift(1, false);
}

// ==================== 8. 部長突發特命、外景監視畫布與主迴圈 ====================

function triggerMinisterDecree(forceRebel = false) {
  let chosen;
  if (forceRebel || !state.rebelContactUnlocked) {
    chosen = MINISTER_DECREES.find(d => d.isRebelContact);
  } else {
    const pool = MINISTER_DECREES.filter(d => !d.isRebelContact);
    chosen = pool[Math.floor(Math.random() * pool.length)];
  }

  if (chosen.isRebelContact) {
    state.rebelContactUnlocked = true;
  }

  state.decree = {
    text: chosen.text,
    words: chosen.words,
    fastInk: chosen.fastInk,
    timeLeft: 15
  };
  const bar = document.getElementById('minister-decree-bar');
  bar.classList.remove('hidden');
  document.getElementById('minister-decree-text').textContent = chosen.text;
  document.getElementById('minister-decree-timer').textContent = '15s';
  playTone(chosen.isRebelContact ? 780 : 980, 0.14, 'sawtooth');
  showToast(chosen.isRebelContact ? '✊ 收到地下反抗軍加密接頭訊號！下班後可進行暗中資助！' : '📢 收到真理部最高緊急插播指令！', chosen.isRebelContact ? 'normal' : 'danger');
}

function renderCityscapeCanvas(nowMs) {
  const canvas = document.getElementById('cityscape-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, danger } = getThemeColors();

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  const buildings = [
    { x: 6, w: 16, h: 42 },
    { x: 24, w: 18, h: 58 },
    { x: 44, w: 15, h: 36 },
    { x: 61, w: 21, h: 50 }
  ];
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1;
  buildings.forEach((b, idx) => {
    ctx.strokeRect(b.x, h - b.h, b.w, b.h);
    if (idx === 1) {
      ctx.fillStyle = Math.floor(nowMs / 400) % 2 === 0 ? danger : primary;
      ctx.fillRect(b.x + 7, h - b.h - 4, 4, 3);
    }
  });

  const beamX = 45 + Math.sin(nowMs * 0.0022) * 36;
  ctx.strokeStyle = state.harmony < 40 ? danger : primary;
  ctx.beginPath();
  ctx.moveTo(33, h - 58);
  ctx.lineTo(beamX, h);
  ctx.stroke();

  const statusLabel = document.getElementById('ui-city-status');
  if (state.harmony < 45) {
    statusLabel.textContent = '🔥動盪';
    statusLabel.style.color = danger;
    ctx.fillStyle = danger;
    for (let f = 0; f < 5; f++) {
      const fx = 12 + f * 17;
      const fy = h - 4 - ((Math.floor(nowMs / 120) + f) % 5);
      ctx.fillRect(fx, fy, 3, 3);
    }
  } else {
    statusLabel.textContent = '戒嚴';
    statusLabel.style.color = 'var(--crt-warn)';
  }
}

function updateDashboardUI() {
  document.getElementById('ui-day').textContent = `第 ${state.day} 天`;
  document.getElementById('ui-harmony').textContent = `${Math.round(state.harmony)}%`;
  document.getElementById('bar-harmony').style.width = `${Math.max(0, Math.min(100, state.harmony))}%`;
  document.getElementById('bar-harmony').style.background = state.harmony < 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  const inkPct = Math.round((state.ink / state.maxInk) * 100);
  document.getElementById('ui-ink').textContent = `${inkPct}%`;
  document.getElementById('bar-ink').style.width = `${Math.max(0, Math.min(100, inkPct))}%`;

  const inkCell = document.getElementById('cell-ink-box');
  const inkLabel = document.getElementById('ui-ink-label');
  if (state.combo >= 2.0) {
    inkCell.classList.add('fever-glow');
    inkLabel.textContent = '算力(半耗)';
    inkLabel.style.color = 'var(--crt-warn)';
  } else {
    inkCell.classList.remove('fever-glow');
    inkLabel.textContent = '終端算力';
    inkLabel.style.color = '';
  }

  document.getElementById('ui-credits').textContent = `₡${state.credits}`;
  document.getElementById('ui-combo-badge').textContent = state.combo >= 2.0
    ? `🔥 FEVER x${state.combo.toFixed(2)}`
    : `COMBO x${state.combo.toFixed(2)}`;

  const timerEl = document.getElementById('ui-shift-timer');
  if (state.isTutorial) {
    timerEl.textContent = '教學模式';
  } else if (state.isShiftOvertime) {
    timerEl.textContent = `收尾：剩 ${state.packets.length} 則`;
  } else {
    timerEl.textContent = `TIME: ${Math.ceil(state.shiftTimeLeft)}s`;
  }

  const btBtn = document.getElementById('btn-bullet-time');
  if (state.bulletTimeLeft > 0) {
    btBtn.textContent = `⚡ ${state.bulletTimeLeft.toFixed(0)}s`;
    btBtn.disabled = true;
  } else {
    btBtn.textContent = '⚡ 降速';
    btBtn.disabled = false;
  }
}

function checkImmediateGameOver() {
  if (state.isTutorial || state.verdict.active) return;
  if (state.harmony <= 0) {
    state.isShiftRunning = false;
    startFinalVerdict('harmony_zero');
    return;
  }
  // 結局 VIII：真理殉道者（後期和諧度跌破 20% 且起義信號 >= 5 時發動全城直播自爆）
  if (state.day >= 5 && state.harmony <= 18 && state.stats.rebelSignalsSent >= 5) {
    state.isShiftRunning = false;
    startFinalVerdict('truth_martyr');
  }
}

function gameLoop(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrameTime) / 1000);
  lastFrameTime = nowMs;

  renderCutsceneCanvas();
  renderVerdictRitualCanvas();
  renderEndingCinemaCanvas();

  if (state.verdict.active) {
    state.verdict.tick++;
    state.verdict.timeLeft = Math.max(0, state.verdict.timeLeft - dt);
    const secCeil = Math.ceil(state.verdict.timeLeft);
    if (secCeil < state.verdict.lastBeepSec && secCeil > 0) {
      state.verdict.lastBeepSec = secCeil;
      playTone(secCeil <= 3 ? 880 : 520, 0.06, 'square');
    }
    document.getElementById('verdict-countdown-text').textContent = `${state.verdict.timeLeft.toFixed(1)}s`;
    document.getElementById('verdict-timer-bar').style.width = `${(state.verdict.timeLeft / 10.0) * 100}%`;
    if (state.verdict.timeLeft <= 0) {
      confirmFinalVerdict();
    }
  }

  if (state.isShiftRunning) {
    renderCityscapeCanvas(nowMs);

    if (!state.isTutorial) {
      if (!state.isShiftOvertime) {
        state.shiftTimeLeft -= dt;
        if (state.shiftTimeLeft <= 0) {
          state.shiftTimeLeft = 0;
          state.isShiftOvertime = true;
          if (state.packets.length > 0) {
            playTone(620, 0.12);
            showToast(`🔔 下班鈴響！已停止接收新封包，請處理完畫面上剩餘 ${state.packets.length} 則訊息後下班！`, 'warn');
          }
        }
      }

      if (state.isShiftOvertime && state.packets.length === 0) {
        state.isShiftOvertime = false;
        endShiftAndOpenShop();
        mainLoopRaf = requestAnimationFrame(gameLoop);
        return;
      }

      if (!state.isShiftOvertime && !state.decreeTriggeredThisShift && state.shiftTimeLeft <= GAME_CONFIG.shiftDuration * 0.55) {
        state.decreeTriggeredThisShift = true;
        triggerMinisterDecree(false);
      }

      if (state.decree) {
        state.decree.timeLeft -= dt;
        const timerEl = document.getElementById('minister-decree-timer');
        if (timerEl) timerEl.textContent = `${Math.max(0, Math.ceil(state.decree.timeLeft))}s`;
        if (state.decree.timeLeft <= 0) {
          state.decree = null;
          document.getElementById('minister-decree-bar').classList.add('hidden');
        }
      }

      const coolingMult = (1 + state.upgrades.cooling * 0.45) * (state.decree && state.decree.fastInk ? 2.0 : 1.0);
      state.ink = Math.min(state.maxInk, state.ink + dt * 7.5 * coolingMult);

      if (!state.isShiftOvertime) {
        state.spawnTimerMs -= dt * 1000;
        if (state.spawnTimerMs <= 0) {
          spawnPacket();
          const purgePace = getCurrentDayTheme().bias === 'purge' ? 0.82 : 1.0;
          state.spawnTimerMs = Math.max(1050, (GAME_CONFIG.spawnIntervalMs - (state.day - 1) * 100) * purgePace);
        }
      }
    }

    if (state.bulletTimeLeft > 0) {
      state.bulletTimeLeft = Math.max(0, state.bulletTimeLeft - dt);
    }
    if (state.microFreezeLeft > 0) {
      state.microFreezeLeft = Math.max(0, state.microFreezeLeft - dt);
    }

    let speedMultiplier = 1.0;
    if (state.bulletTimeLeft > 0) speedMultiplier = 0.3;
    else if (state.microFreezeLeft > 0) speedMultiplier = 0.25;
    if (state.isTutorial) speedMultiplier = 0;

    const purgeSpeedBoost = getCurrentDayTheme().bias === 'purge' ? 1.18 : 1.0;
    const currentSpeed = (GAME_CONFIG.baseDriftSpeed + (state.day - 1) * 3.5) * speedMultiplier * purgeSpeedBoost;
    const MIN_GAP = 16;

    for (let i = 0; i < state.packets.length; i++) {
      const pkt = state.packets[i];
      let nextY = pkt.y - currentSpeed * dt;
      if (i > 0) {
        const prev = state.packets[i - 1];
        const prevH = (prev.el && prev.el.offsetHeight) ? prev.el.offsetHeight : 76;
        const minAllowedY = prev.y + prevH + MIN_GAP;
        if (nextY < minAllowedY) nextY = minAllowedY;
      }
      pkt.y = nextY;
      if (pkt.el) pkt.el.style.top = `${pkt.y}px`;
    }

    if (!state.isTutorial && state.packets.length > 0) {
      const topPkt = state.packets[0];
      if (topPkt.y <= -14) {
        evaluatePacketCrossedTop(topPkt, false);
      }
    }

    updateDashboardUI();
  }

  mainLoopRaf = requestAnimationFrame(gameLoop);
}

// ==================== 9. 下班結算與九大結局三幕式電影系統 ====================
function endShiftAndOpenShop() {
  state.isShiftRunning = false;
  state.family.coalBought = false;
  state.family.medsBought = false;
  state.family.meatBought = false;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'final-verdict-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  document.getElementById('night-shop-screen').classList.remove('hidden');
  scrollToTopInstant();

  document.getElementById('night-summary-title').textContent = `🌙 第 ${state.day} 日班次結算 // 生存配給與黑市交易`;
  document.getElementById('night-harmony-status').textContent = `和諧度：${Math.round(state.harmony)}%`;

  document.getElementById('night-report-box').innerHTML = `
    <div>📊 <strong>今日執勤績效：</strong>放行合規 <strong>${state.stats.safeAllowedCount}</strong> 則 ｜ 塗銷違規 <strong>${state.stats.purgedCount}</strong> 則 ｜ 竄改通稿 <strong>${state.stats.rewrittenCount}</strong> 則 ｜ 抓捕主謀 <strong>${state.stats.arrestedCount}</strong> 人</div>
    <div>💰 <strong>今日薪資與賞金總收入：</strong>+₡${state.dailyEarned} ｜ 失職紀錄：${state.stats.mistakeCount} 次</div>
  `;

  const bribeAmount = 40 + state.day * 5;
  document.getElementById('bribe-offer-text').textContent = `地下中間人塞來紙條：「把今天攔截到的高層醜聞報告壓下來，這袋 ₡${bribeAmount} 封口費 就是你的（和諧度 -10%）。」`;
  const accBtn = document.getElementById('btn-accept-bribe');
  const rejBtn = document.getElementById('btn-reject-bribe');
  accBtn.textContent = `💰 收下賄賂 (+₡${bribeAmount} / 和諧 -10%)`;
  accBtn.disabled = false;
  rejBtn.disabled = false;

  updateNightShopUI();
}

function updateNightShopUI() {
  const rent = GAME_CONFIG.dailyRent;
  const disposable = state.credits - rent;

  document.getElementById('night-credits-display').textContent = `₡${state.credits}`;
  const afterRentEl = document.getElementById('night-after-rent-display');
  afterRentEl.textContent = disposable >= 0
    ? `扣租(₡${rent})後可支配：₡${disposable}`
    : `⚠️ 距離房租(₡${rent})還差：₡${Math.abs(disposable)}`;
  afterRentEl.style.color = disposable >= 0 ? 'var(--crt-warn)' : 'var(--crt-danger)';

  const advBtn = document.getElementById('btn-emergency-advance');
  if (advBtn) advBtn.classList.toggle('hidden', disposable >= 0);

  document.getElementById('night-rent-breakdown').innerHTML = `
    <div style="font-weight:bold; color:var(--crt-warn); margin-bottom:2px;">🧾 國宅與生存開銷明細：</div>
    <div>• 當前持有現金：<strong>₡${state.credits}</strong> － 國宅強制房租：<strong>₡${rent}</strong> ＝ <strong>${disposable >= 0 ? `剩餘 ₡${disposable} 可自由採購` : '警告：現金不足以支付明日房租！'}</strong></div>
  `;

  const momPreview = Math.min(100, Math.max(0, state.family.momHealth - 18 + (state.family.coalBought ? 28 : 0)));
  const sisPreview = Math.min(100, Math.max(0, state.family.sisHealth - 18 + (state.family.medsBought ? 30 : 0)));
  const foodPreview = Math.min(100, Math.max(0, state.family.foodLevel - 18 + (state.family.meatBought ? 28 : 0)));

  document.getElementById('val-mom-hp').textContent = `${momPreview}%`;
  document.getElementById('bar-mom-hp').style.width = `${momPreview}%`;
  document.getElementById('val-sis-hp').textContent = `${sisPreview}%`;
  document.getElementById('bar-sis-hp').style.width = `${sisPreview}%`;
  document.getElementById('val-fam-food').textContent = `${foodPreview}%`;
  document.getElementById('bar-fam-food').style.width = `${foodPreview}%`;

  const notes = [];
  if (state.family.coalBought) notes.push('🔥 爐火燃起了暖意，母親：「這批煤塊真耐燒，腿上的風濕今晚總算沒再鑽心地疼了。」');
  else notes.push('❄️ 窗框結滿厚霜，母親裹緊舊棉被低聲咳嗽，暖氣煤塊已見底。');

  if (state.family.medsBought) notes.push('💊 妹妹小語吸入進口噴霧後呼吸平穩了許多：「哥，謝謝你，我明天一定乖乖在家等你下班。」');
  else notes.push('⚠️ 小語的氣喘噴霧所剩無幾，寒夜裡的每一次喘息都讓人揪心。');

  if (state.family.meatBought) notes.push('🥫 熱騰騰的燉肉罐頭讓一家人恢復了體力。');

  document.getElementById('family-status-note').innerHTML = notes.join('<br/>');

  const medsBtn = document.getElementById('btn-buy-meds');
  medsBtn.innerHTML = state.medsDiscountActive
    ? `💊 買進口氣喘藥 (半價 ₡14！) <span id="status-meds" style="font-size:0.69rem; opacity:0.8;">${state.family.medsBought ? '[已購買 ✔]' : '[未購]'}</span>`
    : `💊 買進口氣喘藥 (₡28) <span id="status-meds" style="font-size:0.69rem; opacity:0.8;">${state.family.medsBought ? '[已購買 ✔]' : '[未購]'}</span>`;

  document.getElementById('status-coal').textContent = state.family.coalBought ? '[已購買 ✔]' : '[未購]';
  document.getElementById('status-meat').textContent = state.family.meatBought ? '[已購買 ✔]' : '[未購]';

  const rebelBox = document.getElementById('rebel-funding-box');
  if (rebelBox) {
    rebelBox.classList.toggle('hidden', !state.rebelContactUnlocked);
    document.getElementById('rebel-signal-count').textContent = state.stats.rebelSignalsSent;
    const fundBtn = document.getElementById('btn-fund-rebellion');
    if (fundBtn) {
      fundBtn.disabled = state.stats.rebelFundedToday;
      fundBtn.textContent = state.stats.rebelFundedToday
        ? '✊ 今晚已秘密匯出起義物資資金 ✔'
        : '✊ 暗中資助反抗軍 (-₡30 / 起義信號 +2)';
    }
  }

  document.getElementById('lv-neural').textContent = `(Lv.${state.upgrades.neural})`;
  document.getElementById('lv-cooling').textContent = `(Lv.${state.upgrades.cooling})`;
  document.getElementById('lv-overclock').textContent = `(Lv.${state.upgrades.overclock})`;

  const neuralCost = 45 + state.upgrades.neural * 25;
  const coolingCost = 40 + state.upgrades.cooling * 25;
  const overclockCost = 55 + state.upgrades.overclock * 30;
  document.getElementById('btn-upg-neural').textContent = `購買 (₡${neuralCost})`;
  document.getElementById('btn-upg-cooling').textContent = `購買 (₡${coolingCost})`;
  document.getElementById('btn-upg-overclock').textContent = `購買 (₡${overclockCost})`;
}

function proceedToNextDay() {
  if (state.credits < GAME_CONFIG.dailyRent) {
    showToast(`🚨 現金不足以繳納 ₡${GAME_CONFIG.dailyRent} 國宅房租！請先確認是否預支或節省開銷。`, 'danger');
    return;
  }

  state.credits -= GAME_CONFIG.dailyRent;
  state.medsDiscountActive = false;
  state.family.momHealth = Math.min(100, state.family.momHealth - 18 + (state.family.coalBought ? 28 : 0));
  state.family.sisHealth = Math.min(100, state.family.sisHealth - 18 + (state.family.medsBought ? 30 : 0));
  state.family.foodLevel = Math.min(100, state.family.foodLevel - 18 + (state.family.meatBought ? 28 : 0));

  if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) {
    startFinalVerdict('family_perished');
    return;
  }

  if (state.day >= 7) {
    // 九大結局判定優先順序
    if (state.totalBribesTaken >= 2 && state.credits >= 220) {
      startFinalVerdict('black_gold_tycoon');
    } else if (state.harmony >= 85 && state.stats.rebelSignalsSent >= 6) {
      startFinalVerdict('double_agent_ghost');
    } else if (state.stats.rebelSignalsSent >= 8) {
      startFinalVerdict('rebellion_victory');
    } else if (state.harmony >= 90 && state.totalBribesTaken === 0 && state.stats.rebelSignalsSent <= 1) {
      startFinalVerdict('loyal_director');
    } else if (state.totalArrestedAllDays === 0 && state.moralAllowedCount >= 2 && state.harmony >= 25 && state.harmony <= 55) {
      startFinalVerdict('silent_watchman');
    } else {
      startFinalVerdict('winter_survivor');
    }
    return;
  }

  startShift(state.day + 1, false);
}

function startFinalVerdict(endingKey) {
  state.isShiftRunning = false;
  state.endingAnim.active = false;
  state.verdict.active = true;
  state.verdict.endingKey = endingKey;
  state.verdict.timeLeft = 10.0;
  state.verdict.lastBeepSec = 10;
  state.verdict.step1Done = false;
  state.verdict.tick = 0;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  document.getElementById('final-verdict-screen').classList.remove('hidden');
  scrollToTopInstant();

  const cfg = VERDICT_CONFIGS[endingKey] || VERDICT_CONFIGS.winter_survivor;
  document.getElementById('verdict-packet-sender').textContent = cfg.sender;
  document.getElementById('verdict-packet-channel').textContent = cfg.channel;
  document.getElementById('verdict-packet-body').textContent = cfg.body;
  document.getElementById('verdict-packet-meta').textContent = cfg.meta;
  document.getElementById('verdict-btn-main').textContent = cfg.btnMain;
  document.getElementById('verdict-btn-sub').textContent = cfg.btnSub;
  document.getElementById('verdict-countdown-text').textContent = '10.0s';
  document.getElementById('verdict-timer-bar').style.width = '100%';

  const step1Btn = document.getElementById('btn-verdict-step1');
  const finalBtn = document.getElementById('btn-execute-final-verdict');
  finalBtn.className = `crt-btn verdict-mega-btn ${cfg.btnStyle}`;

  if (cfg.hasStep1) {
    step1Btn.classList.remove('hidden');
    step1Btn.disabled = false;
    document.getElementById('verdict-step1-main').textContent = cfg.step1Main;
    document.getElementById('verdict-step1-sub').textContent = cfg.step1Sub;
    finalBtn.disabled = true;
    document.getElementById('verdict-status-code').textContent = '[等待執行第 1 步儀式]';
  } else {
    step1Btn.classList.add('hidden');
    finalBtn.disabled = false;
    document.getElementById('verdict-status-code').textContent = '[終局鎖定・不可撤銷]';
  }

  triggerScreenShake();
  playTone(440, 0.18, 'sawtooth');
}

function performVerdictStep1() {
  if (!state.verdict.active || state.verdict.step1Done) return;
  state.verdict.step1Done = true;
  const step1Btn = document.getElementById('btn-verdict-step1');
  const finalBtn = document.getElementById('btn-execute-final-verdict');
  step1Btn.disabled = true;
  document.getElementById('verdict-step1-main').textContent = '✔ 前置儀式已完成';
  finalBtn.disabled = false;
  document.getElementById('verdict-status-code').textContent = '[就緒・請執行最終判決]';
  triggerScreenShake();
  playTone(740, 0.12);
}

function confirmFinalVerdict() {
  if (!state.verdict.active) return;
  const key = state.verdict.endingKey;
  state.verdict.active = false;
  triggerScreenShake();
  triggerStampArm('FINAL VERDICT // 終局判決已執行', 'var(--crt-warn)');
  openEndingCinema(key);
}

function renderVerdictRitualCanvas() {
  const canvas = document.getElementById('verdict-ritual-canvas');
  if (!canvas || !state.verdict.active) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();
  const t = state.verdict.tick;
  const key = state.verdict.endingKey;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  if (key === 'family_perished') {
    // 404B 心電圖由微弱跳動漸漸拉成直線
    ctx.strokeStyle = danger;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 16; x < w - 16; x += 3) {
      const ratio = (x - 16) / (w - 32);
      let y = h / 2;
      if (!state.verdict.step1Done && ratio < 0.45) {
        const p = (x + t * 2.5) % 52;
        if (p > 22 && p < 27) y -= 26;
        else if (p >= 27 && p < 32) y += 16;
      }
      if (x === 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = danger;
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(state.verdict.step1Done ? 'TELEMETRY DISCONNECTED // 連線已中斷' : 'ECG SIGNAL: 0 BPM [FLATLINE]', 20, 22);
  } else if (key === 'rebellion_victory') {
    // 電子腳鐐從閉合到熔斷分開
    const gap = state.verdict.step1Done ? Math.min(48, (t % 90) * 1.4 + 18) : 0;
    ctx.strokeStyle = state.verdict.step1Done ? '#ffcc00' : danger;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2 - gap, h / 2, 28, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2 + gap, h / 2, 28, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.fillStyle = primary;
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(state.verdict.step1Done ? 'ANKLE MONITOR SEVERED // 廣播塔準備就緒' : 'ANKLE MONITOR #NA-404-771 // 等待過載熔斷', 20, 22);
  } else if (key === 'loyal_director') {
    // 全視之眼逐漸放大凝視
    const rScale = state.verdict.step1Done ? 1.35 : 0.95 + Math.sin(t * 0.08) * 0.08;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 110 * rScale, 36 * rScale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffcc00';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 14 * rScale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 頻率脈衝與通緝掃描波形
    ctx.strokeStyle = key === 'harmony_zero' || key === 'truth_martyr' ? danger : primary;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 16; x < w - 16; x += 4) {
      const amp = state.verdict.step1Done ? 28 : 14;
      const y = h / 2 + Math.sin((x + t * 5) * 0.07) * amp * Math.cos(x * 0.02);
      if (x === 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

// ==================== 10. 全銀幕三幕式電影分鏡過場與最終結算檔案 ====================

function updateEndingCinemaActUI() {
  const act = state.endingAnim.act;
  const romanActs = ['ACT I / III', 'ACT II / III', 'ACT III / III'];
  document.getElementById('end-cinema-act-badge').textContent = romanActs[act] || `ACT ${act + 1} / III`;
  document.getElementById('end-cinema-title').textContent = state.endingAnim.titles[act] || '';
  document.getElementById('end-cinema-subtitle').textContent = state.endingAnim.captions[act] || '';
  for (let i = 0; i < 3; i++) {
    const bar = document.getElementById(`end-prog-${i}`);
    if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
  }
  document.getElementById('btn-end-cinema-next').textContent = act < 2 ? '下一幕 ▶' : '進入檔案 ▶';
  scrollToTopInstant();
}

function openEndingCinema(endingKey) {
  const data = ENDINGS_DATA[endingKey] || ENDINGS_DATA.winter_survivor;
  state.isShiftRunning = false;
  state.endingAnim.active = true;
  state.endingAnim.key = endingKey;
  state.endingAnim.act = 0;
  state.endingAnim.tick = 0;
  state.endingAnim.titles = data.actTitles;
  state.endingAnim.captions = data.captions;

  saveUnlockedEnding(endingKey);
  if (data.sound) data.sound();

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  document.getElementById('ending-cinema-screen').classList.remove('hidden');

  updateEndingCinemaActUI();
}

function showEndingReportScreen() {
  const endingKey = state.endingAnim.key;
  const data = ENDINGS_DATA[endingKey] || ENDINGS_DATA.winter_survivor;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-cinema-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));

  const screenEl = document.getElementById('ending-screen');
  screenEl.className = `stage-panel crt-box ${data.mood || ''}`;
  screenEl.classList.remove('hidden');

  document.getElementById('ending-archive-header').textContent = data.archiveHeader || '🏁 終局存檔 // NEO-AUTORIA ARCHIVE';

  const notes = data.epilogueNotes || [];
  const logs = state.decisionLog.length > 0
    ? state.decisionLog
    : [
        `第 1 日：接管第 404 號監視終端，在寒風中開始首日執勤。`,
        `第 ${state.day} 日：累積起義信號 ${state.stats.rebelSignalsSent} 點，和諧度維持在 ${Math.round(state.harmony)}%。`
      ];

  const headerBox = document.getElementById('ending-header-dossier');
  const bodyBox = document.getElementById('ending-body');
  const epilogueWrap = document.getElementById('ending-epilogue-wrapper');
  const epilogueCards = document.getElementById('ending-epilogue-cards');
  const timelineList = document.getElementById('ending-timeline-list');

  // 依結局類型切換截然不同的版面載體，徹底打破公式感
  if (endingKey === 'rebellion_victory') {
    // 載體 A：《晨星報》復刊頭版報紙排版
    headerBox.style.cssText = 'padding:12px; border:2px solid var(--crt-warn); background:rgba(45,34,4,0.35); display:flex; flex-direction:column; gap:6px; text-align:center;';
    headerBox.innerHTML = `
      <div style="font-size:0.68rem; letter-spacing:2px; border-bottom:1px solid var(--crt-warn); padding-bottom:3px;">MORNING STAR SPECIAL EDITION // 停刊九十日後復刊第一號</div>
      <div style="font-size:1.18rem; font-weight:bold; color:var(--crt-warn); letter-spacing:2px;">《 晨 星 報 》 黎 明 號 外</div>
      <div style="display:flex; justify-content:space-between; font-size:0.68rem; opacity:0.9; border-top:1px dashed var(--crt-warn); padding-top:3px;">
        <span>主編：林默 (自由公民 #0404)</span>
        <span>定價：免費傳閱</span>
        <span>${data.stamp}</span>
      </div>
    `;
    bodyBox.style.cssText = 'padding:10px; font-size:0.79rem; line-height:1.65; border:1px solid var(--crt-warn);';
    bodyBox.innerHTML = `
      <div style="font-size:0.94rem; font-weight:bold; color:var(--crt-warn); margin-bottom:6px; text-align:center;">${data.headline}</div>
      <div style="display:grid; grid-template-columns:1fr; gap:8px;">
        <p style="text-indent:2em;">${data.body}</p>
        <div style="border-top:1px dashed var(--crt-border); padding-top:5px; font-size:0.72rem; display:flex; justify-content:space-around; color:var(--crt-primary);">
          <span>⚡ 點燃起義信號：${state.stats.rebelSignalsSent} 次</span>
          <span>🕊️ 守護市民和諧：${Math.round(state.harmony)}%</span>
        </div>
      </div>
    `;
    document.getElementById('ending-epilogue-heading').textContent = '🗞️ 復刊號外・全城現場特稿';
    epilogueCards.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr; gap:6px;">
        ${notes.map(n => `
          <div style="padding:7px 9px; border:1px dashed var(--crt-warn); background:rgba(15,12,2,0.7); font-size:0.74rem; line-height:1.5;">
            <span style="color:var(--crt-warn); font-weight:bold;">${n.tag}</span> ${n.text}
          </div>
        `).join('')}
      </div>
    `;
  } else if (endingKey === 'harmony_zero' || endingKey === 'truth_martyr') {
    // 載體 B：緊急處決令與截獲錄音帶電報體
    headerBox.style.cssText = 'padding:10px; border:2px solid var(--crt-danger); background:repeating-linear-gradient(-45deg, rgba(60,5,5,0.45), rgba(60,5,5,0.45) 10px, rgba(20,2,2,0.85) 10px, rgba(20,2,2,0.85) 20px); display:flex; justify-content:space-between; align-items:center; gap:8px;';
    headerBox.innerHTML = `
      <div style="font-size:0.73rem; line-height:1.45;">
        <div style="color:var(--crt-danger); font-weight:bold;">${data.docCode}</div>
        <div>${data.docSubject}</div>
        <div style="font-size:0.95rem; font-weight:bold; color:#fff; margin-top:3px;">${data.title}</div>
      </div>
      <div style="border:3px solid var(--crt-danger); color:var(--crt-danger); background:#090101; padding:5px 8px; font-weight:bold; transform:rotate(-8deg); flex-shrink:0;">${data.stamp}</div>
    `;
    bodyBox.style.cssText = 'padding:10px; font-size:0.78rem; line-height:1.62; border-color:var(--crt-danger); background:rgba(25,2,2,0.65);';
    bodyBox.innerHTML = `
      <div style="color:var(--crt-danger); font-weight:bold; margin-bottom:5px;">[INTERCEPTED BROADCAST // 殘留頻段紀錄]</div>
      <p>${data.body}</p>
      <div style="margin-top:8px; padding:6px; border:1px dashed var(--crt-danger); font-size:0.72rem; color:var(--crt-warn);">
        官方封鎖通告：${data.headline}（原始檔案已由內務部加密 [████████]）
      </div>
    `;
    document.getElementById('ending-epilogue-heading').textContent = data.epilogueHeading;
    epilogueCards.innerHTML = notes.map((n, i) => `
      <div style="padding:6px 8px; border-bottom:1px dotted var(--crt-danger); font-size:0.74rem; line-height:1.5;">
        <span style="color:var(--crt-danger); font-weight:bold;">REC-0${i + 1} ${n.tag}</span><br/>
        <span>${n.text}</span>
      </div>
    `).join('');
  } else if (endingKey === 'family_perished' || endingKey === 'winter_survivor' || endingKey === 'silent_watchman') {
    // 載體 C：私人手札與爐邊日記體（溫潤、內斂、弱化官僚表單）
    headerBox.style.cssText = 'padding:11px; border:1px double currentColor; background:rgba(5,12,10,0.6); display:flex; flex-direction:column; gap:4px;';
    headerBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.72rem; opacity:0.85;">
        <span>📓 私人手札殘頁 // 1984 冬季備忘</span>
        <span style="border:1px solid currentColor; padding:1px 6px;">${data.stamp}</span>
      </div>
      <div style="font-size:1.02rem; font-weight:bold; margin-top:2px;">${data.title}</div>
      <div style="font-size:0.73rem; opacity:0.82;">${data.docSubject}</div>
    `;
    bodyBox.style.cssText = 'padding:11px; font-size:0.8rem; line-height:1.7; border-style:dotted;';
    bodyBox.innerHTML = `
      <p style="text-indent:2em; margin-bottom:8px;">${data.body}</p>
      <div style="font-size:0.71rem; opacity:0.75; border-top:1px dotted currentColor; padding-top:5px;">
        夾在日記裡的剪報邊角：「${data.headline}」
      </div>
    `;
    document.getElementById('ending-epilogue-heading').textContent = data.epilogueHeading;
    epilogueCards.innerHTML = notes.map(n => `
      <div style="padding:7px 10px; border-left:2px solid currentColor; background:rgba(255,255,255,0.03); font-size:0.75rem; line-height:1.55;">
        <div style="font-weight:bold; opacity:0.9; margin-bottom:2px;">${n.tag}</div>
        <div>${n.text}</div>
      </div>
    `).join('');
  } else {
    // 載體 D：最高機密權力檔案與暗網帳本（鋼鐵齒輪 / 黑金巨鱷 / 雙面幽靈）
    headerBox.style.cssText = 'padding:10px; background:rgba(1,9,3,0.88); display:flex; justify-content:space-between; align-items:center; gap:8px;';
    headerBox.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:3px; font-size:0.74rem;">
        <div style="color:var(--crt-warn); font-weight:bold;">${data.docCode}</div>
        <div style="opacity:0.88;">${data.docSubject}</div>
        <div style="font-size:0.96rem; font-weight:bold; margin-top:2px;">${data.title}</div>
      </div>
      <div style="border:3px double ${data.stampColor}; color:${data.stampColor}; padding:6px 10px; font-size:0.86rem; font-weight:bold; transform:rotate(${data.stampRot}); flex-shrink:0;">${data.stamp}</div>
    `;
    bodyBox.style.cssText = 'padding:10px; font-size:0.78rem; line-height:1.62;';
    bodyBox.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:4px; margin-bottom:8px; text-align:center; font-size:0.71rem;">
        <div class="crt-box" style="padding:4px;">和諧度<br/><strong>${Math.round(state.harmony)}%</strong></div>
        <div class="crt-box" style="padding:4px;">起義信號<br/><strong>${state.stats.rebelSignalsSent}</strong></div>
        <div class="crt-box" style="padding:4px;">秘密資產<br/><strong>₡${state.credits}</strong></div>
      </div>
      <p>${data.body}</p>
      <div style="margin-top:7px; font-size:0.72rem; color:var(--crt-warn);">📰 外部報導：${data.headline}</div>
    `;
    document.getElementById('ending-epilogue-heading').textContent = data.epilogueHeading;
    epilogueCards.innerHTML = notes.map((n, idx) => `
      <div class="epilogue-note-card" style="margin-left:${idx * 6}px; border-left-color:${data.stampColor};">
        <div style="font-weight:bold; color:var(--crt-warn); margin-bottom:2px;">${n.tag}</div>
        <div>${n.text}</div>
      </div>
    `).join('');
  }

  timelineList.innerHTML = logs.map((item, idx) => `<div>[${String(idx + 1).padStart(2, '0')}] ${item}</div>`).join('');

  scrollToTopInstant();
  triggerScreenShake();
  triggerStampArm(`${data.stamp} // 終局歸檔`, data.stampColor || 'var(--crt-warn)');
}

function renderEndingCinemaCanvas() {
  const canvas = document.getElementById('ending-cinema-canvas');
  if (!canvas || !state.endingAnim.active || document.getElementById('ending-cinema-screen').classList.contains('hidden')) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();

  state.endingAnim.tick++;
  const t = state.endingAnim.tick;
  const key = state.endingAnim.key;
  const act = state.endingAnim.act;
  const actTick = t % 480;

  if (t % 480 === 0 && act < 2) {
    state.endingAnim.act++;
    updateEndingCinemaActUI();
  }

  ctx.fillStyle = '#010603';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const driftZoom = 1 + Math.sin(t * 0.008) * 0.025;
  ctx.translate(w / 2, h / 2);
  ctx.scale(driftZoom, driftZoom);
  ctx.translate(-w / 2, -h / 2);

  if (act === 1) {
    // 第 II 幕：隔日清晨《晨星報 / 真理報》頭版印刷特寫 ＋ 緩慢重型終局蓋章
    const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
    const endStampImpact = 115;
    if (actTick >= endStampImpact && actTick < endStampImpact + 20) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    ctx.fillStyle = '#030d06';
    ctx.fillRect(54, 44, w - 108, h - 88);
    ctx.strokeStyle = key === 'rebellion_victory' || key === 'truth_martyr' ? '#ffcc00' : primary;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(54, 44, w - 108, h - 88);

    ctx.fillStyle = key === 'rebellion_victory' ? '#ffcc00' : primary;
    ctx.font = 'bold 18px Courier New';
    const paperName = (key === 'rebellion_victory' || key === 'truth_martyr')
      ? '《晨星報》 MORNING STAR // 號外特刊'
      : '《真理報》 TRUTH DAILY // 聯邦官方頭版';
    ctx.fillText(paperName, 76, 80);

    ctx.strokeStyle = dim;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(76, 92); ctx.lineTo(w - 76, 92);
    ctx.stroke();

    ctx.fillStyle = '#e6ffed';
    ctx.font = 'bold 14px Courier New';
    const hl = data.headline;
    ctx.fillText(hl.slice(0, 26), 76, 124);
    if (hl.length > 26) ctx.fillText(hl.slice(26), 76, 148);

    ctx.strokeStyle = primary;
    ctx.strokeRect(76, 168, 220, 125);
    for (let b = 0; b < 5; b++) {
      const bh = 40 + ((b * 19) % 55);
      ctx.fillStyle = dim;
      ctx.fillRect(92 + b * 38, 285 - bh, 26, bh);
    }

    ctx.fillStyle = primary;
    ctx.font = '12px Courier New';
    for (let ln = 0; ln < 6; ln++) {
      ctx.fillText('████ ░░░ ██████ ░░░░ ███ ████', 316, 185 + ln * 20);
    }

    const scanY = 48 + ((t * 3) % (h - 96));
    ctx.strokeStyle = 'rgba(255, 204, 0, 0.35)';
    ctx.beginPath();
    ctx.moveTo(56, scanY); ctx.lineTo(w - 56, scanY);
    ctx.stroke();

    // 緩慢降落的終局歸檔重型鋼印（actTick 30~115 緩速下壓）
    if (actTick >= 30) {
      const rawProg = Math.min(1, (actTick - 30) / 85);
      const easeProg = 1 - Math.pow(1 - rawProg, 2.2);
      const stampStroke = (key === 'harmony_zero' || key === 'truth_martyr') ? danger
        : (key === 'rebellion_victory' || key === 'black_gold_tycoon') ? '#ffcc00' : primary;

      if (actTick >= endStampImpact) {
        const rippleR = (actTick - endStampImpact) * 2.8;
        if (rippleR < 260) {
          ctx.strokeStyle = stampStroke;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(w / 2 + 75, h / 2 + 25, rippleR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.translate(w / 2 + 75, h / 2 + 25);
      ctx.rotate(-0.14);
      const sScale = 2.4 - easeProg * 1.4;
      ctx.globalAlpha = Math.min(1, rawProg * 1.5);
      ctx.scale(sScale, sScale);
      ctx.fillStyle = 'rgba(4, 10, 6, 0.92)';
      ctx.fillRect(-108, -28, 216, 56);
      ctx.strokeStyle = stampStroke;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-108, -28, 216, 56);
      ctx.fillStyle = stampStroke;
      ctx.font = 'bold 20px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(data.stamp, 0, 7);
      ctx.restore();
    }
  } else if (key === 'harmony_zero' || key === 'truth_martyr') {
    if (Math.floor(t / 14) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 59, 59, 0.16)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = danger;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(w / 2 - 120, 62, 240, 220);
    const sweep = Math.sin(t * 0.06) * 190;
    ctx.fillStyle = 'rgba(255, 59, 59, 0.18)';
    ctx.beginPath();
    ctx.moveTo(w / 2, 26);
    ctx.lineTo(w / 2 + sweep - 120, h - 28);
    ctx.lineTo(w / 2 + sweep + 120, h - 28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = danger;
    ctx.font = 'bold 18px Courier New';
    ctx.fillText(key === 'truth_martyr' ? 'BROADCAST OVERRIDE // 全城直播中' : 'ALERT: #NA-404-771 TERMINATED', w / 2 - 155, 175);
  } else if (key === 'family_perished') {
    ctx.strokeStyle = '#7ea8be';
    ctx.lineWidth = 2;
    ctx.strokeRect(110, 48, w - 220, 210);
    ctx.beginPath();
    ctx.moveTo(w / 2, 48); ctx.lineTo(w / 2, 258);
    ctx.moveTo(110, 152); ctx.lineTo(w - 110, 152);
    ctx.stroke();

    ctx.strokeStyle = danger;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(40, h - 62);
    ctx.lineTo(w - 40, h - 62);
    ctx.stroke();
    const dotX = 40 + ((t * 4) % (w - 80));
    ctx.fillStyle = danger;
    ctx.fillRect(dotX - 4, h - 66, 8, 8);
  } else if (key === 'rebellion_victory') {
    for (let i = 0; i < 11; i++) {
      const bx = 26 + i * 54;
      const bh = 100 + ((i * 37) % 135);
      ctx.strokeStyle = primary;
      ctx.strokeRect(bx, h - 42 - bh, 42, bh);
      const litCount = Math.min(6, Math.floor(t / 28) - (i % 3));
      ctx.fillStyle = '#ffcc00';
      for (let win = 0; win < litCount; win++) {
        ctx.fillRect(bx + 10 + (win % 2) * 14, h - 66 - Math.floor(win / 2) * 24, 8, 10);
      }
    }
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, 64, 34 + Math.sin(t * 0.05) * 4, 0, Math.PI);
    ctx.stroke();
  } else if (key === 'loyal_director' || key === 'double_agent_ghost') {
    const cx = w / 2, cy = h / 2 - 14;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 165, 74, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = key === 'double_agent_ghost' ? '#ffcc00' : primary;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'black_gold_tycoon') {
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 2.5;
    const shipX = 120 + ((t * 1.1) % 340);
    ctx.beginPath();
    ctx.moveTo(shipX, 220);
    ctx.lineTo(shipX + 160, 220);
    ctx.lineTo(shipX + 135, 255);
    ctx.lineTo(shipX + 15, 255);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(shipX + 40, 185, 65, 35);
    ctx.strokeStyle = primary;
    ctx.beginPath();
    ctx.moveTo(0, 258); ctx.lineTo(w, 258);
    ctx.stroke();
  } else {
    // 結局 V 風雪餘生 / 結局 IX 無聲守夜人：極光與暖燈小屋
    if (key === 'silent_watchman') {
      ctx.strokeStyle = '#4ef5c8';
      ctx.lineWidth = 3;
      for (let a = 0; a < 3; a++) {
        ctx.beginPath();
        for (let x = 20; x < w - 20; x += 12) {
          const ay = 65 + a * 24 + Math.sin(x * 0.015 + t * 0.03 + a) * 18;
          if (x === 20) ctx.moveTo(x, ay);
          else ctx.lineTo(x, ay);
        }
        ctx.stroke();
      }
    }
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(w / 2 - 110, 130, 220, 150);
    ctx.fillStyle = 'rgba(255, 204, 0, 0.34)';
    ctx.fillRect(w / 2 - 42, 175, 84, 58);
    ctx.strokeStyle = '#ffcc00';
    ctx.strokeRect(w / 2 - 42, 175, 84, 58);
  }

  ctx.restore();
  drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, `EPILOGUE // ${key.toUpperCase()}`);
}

// ==================== 11. 互動事件與開發者模式控制台 ====================
let guideTabIdx = 0;
function renderGuideTab(idx) {
  guideTabIdx = idx;
  document.querySelectorAll('#guide-tabs-row button').forEach((btn, i) => {
    btn.classList.toggle('crt-btn-solid', i === idx);
  });
  document.getElementById('guide-tab-body').innerHTML = GUIDE_CONTENT[idx] || GUIDE_CONTENT[0];
}

function cycleTheme() {
  const body = document.body;
  if (!body.classList.contains('amber-theme') && !body.classList.contains('cyan-theme')) {
    body.classList.add('amber-theme');
    showToast('🖥️ 螢幕磷光色調：琥珀黃 (AMBER)');
  } else if (body.classList.contains('amber-theme')) {
    body.classList.remove('amber-theme');
    body.classList.add('cyan-theme');
    showToast('🖥️ 螢幕磷光色調：冰晶藍 (CYAN)');
  } else {
    body.classList.remove('cyan-theme');
    showToast('🖥️ 螢幕磷光色調：經典綠 (PHOSPHOR GREEN)');
  }
}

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
  document.getElementById('dev-val-ink').textContent = `${Math.round((state.ink / state.maxInk) * 100)}%`;
  document.getElementById('dev-val-combo').textContent = `x${state.combo.toFixed(2)}`;
  document.getElementById('modal-dev').classList.remove('hidden');
}

function bindAllEvents() {
  // 開機與序章過場控制（加入防連點冷卻，並將新的一幕計時歸零，確保跳到下一幕開頭）
  let lastCutsceneClickMs = 0;
  document.getElementById('btn-skip-boot').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-to-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));
  document.getElementById('btn-cutscene-prev').addEventListener('click', () => {
    const now = Date.now();
    if (now - lastCutsceneClickMs < 280) return;
    lastCutsceneClickMs = now;
    if (state.cutscene.act > 0) {
      state.cutscene.act--;
      state.cutscene.tick = 1;
      updateCutsceneUI();
    }
  });
  document.getElementById('btn-cutscene-pause').addEventListener('click', () => {
    state.cutscene.paused = !state.cutscene.paused;
    updateCutsceneUI();
  });
  document.getElementById('btn-cutscene-next').addEventListener('click', () => {
    const now = Date.now();
    if (now - lastCutsceneClickMs < 280) return;
    lastCutsceneClickMs = now;
    if (state.cutscene.act < 3) {
      state.cutscene.act++;
      state.cutscene.tick = 1;
      updateCutsceneUI();
    } else {
      switchIntroStage('intro-stage-dossier');
    }
  });
  document.getElementById('btn-cutscene-finish').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-enter-lobby').addEventListener('click', () => switchIntroStage('intro-stage-lobby'));
  document.getElementById('btn-rewatch-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));

  // 終局圖鑑檔案庫
  document.getElementById('btn-open-archive-boot').addEventListener('click', openArchiveModal);
  document.getElementById('btn-open-archive-ending').addEventListener('click', openArchiveModal);
  document.getElementById('btn-close-archive').addEventListener('click', () => document.getElementById('modal-archive').classList.add('hidden'));

  // 大廳與主工位按鈕
  document.getElementById('btn-open-guide-lobby').addEventListener('click', () => {
    renderGuideTab(0);
    document.getElementById('modal-guide').classList.remove('hidden');
  });
  document.getElementById('btn-toggle-theme-lobby').addEventListener('click', cycleTheme);
  document.getElementById('btn-start-tut-lobby').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-start-shift-1').addEventListener('click', () => startShift(1, false));

  document.getElementById('btn-hud-tutorial').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-exit-tutorial').addEventListener('click', () => {
    clearTutorialSpotlights();
    state.isTutorial = false;
    startShift(1, false);
  });
  document.getElementById('btn-hud-guide').addEventListener('click', () => {
    renderGuideTab(0);
    document.getElementById('modal-guide').classList.remove('hidden');
  });
  document.getElementById('btn-hud-theme').addEventListener('click', cycleTheme);
  document.getElementById('btn-hud-highlight').addEventListener('click', (e) => {
    state.highlightKeywords = !state.highlightKeywords;
    e.currentTarget.textContent = state.highlightKeywords ? '🖍️ 禁詞:開' : '🖍️ 禁詞';
    state.packets.forEach(renderPacketCardContent);
  });

  document.getElementById('btn-bullet-time').addEventListener('click', () => {
    if (state.upgrades.overclock <= 0 && !state.isTutorial) {
      showToast('⚠️ 尚未安裝「超頻主頻降速模組」，請於下班後在黑市購買！', 'warn');
      return;
    }
    if (state.bulletTimeLeft > 0) return;
    state.bulletTimeLeft = 6.0;
    playTone(480, 0.14);
    showToast('⚡ 超頻降速啟動！全頻道通訊流減速 70%（持續 6 秒）');
    updateDashboardUI();
  });

  // 四大實體機械印章與手冊開關
  document.getElementById('btn-stamp-inspect').addEventListener('click', handleInspectAction);
  document.getElementById('btn-stamp-rewrite').addEventListener('click', handleRewriteAction);
  document.getElementById('btn-stamp-arrest').addEventListener('click', handleArrestAction);
  document.getElementById('btn-stamp-purge').addEventListener('click', handlePurgeAction);

  document.getElementById('btn-toggle-manual').addEventListener('click', (e) => {
    const drawer = document.getElementById('manual-drawer-content');
    const isHidden = drawer.classList.toggle('hidden');
    e.currentTarget.textContent = isHidden ? '▲ 展開手冊' : '▼ 收起手冊';
  });

  // 操作手冊分頁
  document.getElementById('btn-close-guide').addEventListener('click', () => document.getElementById('modal-guide').classList.add('hidden'));
  document.getElementById('btn-guide-start-tut').addEventListener('click', () => {
    document.getElementById('modal-guide').classList.add('hidden');
    startShift(1, true);
  });
  document.querySelectorAll('#guide-tabs-row button').forEach(btn => {
    btn.addEventListener('click', () => renderGuideTab(parseInt(btn.dataset.tab, 10) || 0));
  });

  // 下班結算商店互動
  document.getElementById('btn-accept-bribe').addEventListener('click', () => {
    if (state.stats.bribeTaken || state.stats.bribeRejected) return;
    const bribeAmount = 40 + state.day * 5;
    state.stats.bribeTaken = true;
    state.totalBribesTaken++;
    state.credits += bribeAmount;
    state.harmony = Math.max(0, state.harmony - 10);
    recordKeyDecision(`收下了地下中間人 ₡${bribeAmount} 的高層封口費。`);
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playTone(620, 0.1);
    showToast(`💰 已收下封口費 +₡${bribeAmount}（和諧度 -10%）`, 'warn');
    updateNightShopUI();
  });

  document.getElementById('btn-reject-bribe').addEventListener('click', () => {
    if (state.stats.bribeTaken || state.stats.bribeRejected) return;
    state.stats.bribeRejected = true;
    state.harmony = Math.min(100, state.harmony + 5);
    recordKeyDecision('嚴詞拒絕了高層封口費賄賂，堅守了審查員底線。');
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playTone(760, 0.08);
    showToast('🛡️ 你嚴詞拒絕了非法賄賂（和諧度 +5%）');
    updateNightShopUI();
  });

  document.getElementById('btn-buy-coal').addEventListener('click', () => {
    if (state.family.coalBought) return;
    if (state.credits < 22) { showToast('聯邦幣不足 ₡22！', 'danger'); return; }
    state.credits -= 22;
    state.family.coalBought = true;
    playTone(640, 0.07);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meds').addEventListener('click', () => {
    if (state.family.medsBought) return;
    const cost = state.medsDiscountActive ? 14 : 28;
    if (state.credits < cost) { showToast(`聯邦幣不足 ₡${cost}！`, 'danger'); return; }
    state.credits -= cost;
    state.family.medsBought = true;
    playTone(640, 0.07);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meat').addEventListener('click', () => {
    if (state.family.meatBought) return;
    if (state.credits < 18) { showToast('聯邦幣不足 ₡18！', 'danger'); return; }
    state.credits -= 18;
    state.family.meatBought = true;
    playTone(640, 0.07);
    updateNightShopUI();
  });

  document.getElementById('btn-fund-rebellion').addEventListener('click', () => {
    if (state.stats.rebelFundedToday) return;
    if (state.credits < 30) { showToast('聯邦幣不足 ₡30！', 'danger'); return; }
    state.credits -= 30;
    state.stats.rebelFundedToday = true;
    state.stats.rebelSignalsSent += 2;
    recordKeyDecision('暗中匯出 ₡30 資助地下反抗軍購買無線電與醫療物資（起義信號 +2）。');
    playTone(820, 0.12);
    showToast('✊ 秘密物資資金已匯出！起義信號 +2');
    updateNightShopUI();
  });

  document.getElementById('btn-upg-neural').addEventListener('click', () => {
    const cost = 45 + state.upgrades.neural * 25;
    if (state.credits < cost) { showToast(`聯邦幣不足 ₡${cost}！`, 'danger'); return; }
    state.credits -= cost;
    state.upgrades.neural++;
    playTone(800, 0.09);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-cooling').addEventListener('click', () => {
    const cost = 40 + state.upgrades.cooling * 25;
    if (state.credits < cost) { showToast(`聯邦幣不足 ₡${cost}！`, 'danger'); return; }
    state.credits -= cost;
    state.upgrades.cooling++;
    state.maxInk += 50;
    state.ink = state.maxInk;
    playTone(800, 0.09);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-overclock').addEventListener('click', () => {
    const cost = 55 + state.upgrades.overclock * 30;
    if (state.credits < cost) { showToast(`聯邦幣不足 ₡${cost}！`, 'danger'); return; }
    state.credits -= cost;
    state.upgrades.overclock++;
    playTone(800, 0.09);
    updateNightShopUI();
  });

  document.getElementById('btn-next-day').addEventListener('click', proceedToNextDay);
  document.getElementById('btn-emergency-advance').addEventListener('click', () => {
    if (state.credits >= GAME_CONFIG.dailyRent) return;
    state.credits += 35;
    state.harmony = Math.max(0, state.harmony - 8);
    playTone(320, 0.12, 'sawtooth');
    showToast('⚠️ 已向真理部申請緊急預支 +₡35（和諧度 -8%）', 'warn');
    updateNightShopUI();
  });

  // 終局最後 10 秒互動判決按鈕與結局三幕式電影控制（加入防連點冷卻，並將新的一幕計時歸零）
  let lastEndCinemaClickMs = 0;
  document.getElementById('btn-verdict-step1').addEventListener('click', performVerdictStep1);
  document.getElementById('btn-execute-final-verdict').addEventListener('click', confirmFinalVerdict);
  document.getElementById('btn-end-cinema-prev').addEventListener('click', () => {
    const now = Date.now();
    if (now - lastEndCinemaClickMs < 280) return;
    lastEndCinemaClickMs = now;
    if (state.endingAnim.act > 0) {
      state.endingAnim.act--;
      state.endingAnim.tick = 1;
      updateEndingCinemaActUI();
    }
  });
  document.getElementById('btn-end-cinema-next').addEventListener('click', () => {
    const now = Date.now();
    if (now - lastEndCinemaClickMs < 280) return;
    lastEndCinemaClickMs = now;
    if (state.endingAnim.act < 2) {
      state.endingAnim.act++;
      state.endingAnim.tick = 1;
      updateEndingCinemaActUI();
    } else {
      showEndingReportScreen();
    }
  });
  document.getElementById('btn-end-cinema-finish').addEventListener('click', showEndingReportScreen);
  document.getElementById('btn-rewatch-end-cinema').addEventListener('click', () => openEndingCinema(state.endingAnim.key));
  document.getElementById('btn-restart-game').addEventListener('click', () => location.reload());

  // ==================== 開發者模式控制台事件 ====================
  ['btn-dev-boot', 'btn-dev-hud', 'btn-dev-ending'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', openDevModal);
  });
  document.getElementById('btn-close-dev').addEventListener('click', () => document.getElementById('modal-dev').classList.add('hidden'));

  document.getElementById('dev-inp-day').addEventListener('input', (e) => {
    state.day = parseInt(e.target.value, 10) || 1;
    document.getElementById('dev-val-day').textContent = state.day;
    const theme = getCurrentDayTheme();
    document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-harmony').addEventListener('input', (e) => {
    state.harmony = parseInt(e.target.value, 10) || 0;
    document.getElementById('dev-val-harmony').textContent = `${state.harmony}%`;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-credits').addEventListener('input', (e) => {
    state.credits = Math.max(0, parseInt(e.target.value, 10) || 0);
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
  });

  document.getElementById('btn-dev-add-credits').addEventListener('click', () => {
    state.credits += 200;
    document.getElementById('dev-inp-credits').value = state.credits;
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
    showToast('🛠 DEV：已增加 +₡200 聯邦幣');
  });

  document.getElementById('dev-inp-rebel').addEventListener('input', (e) => {
    state.stats.rebelSignalsSent = parseInt(e.target.value, 10) || 0;
    document.getElementById('dev-val-rebel').textContent = state.stats.rebelSignalsSent;
  });

  document.getElementById('dev-inp-mom').addEventListener('input', (e) => {
    state.family.momHealth = parseInt(e.target.value, 10) || 0;
    document.getElementById('dev-val-mom').textContent = `${state.family.momHealth}%`;
  });

  document.getElementById('dev-inp-sis').addEventListener('input', (e) => {
    state.family.sisHealth = parseInt(e.target.value, 10) || 0;
    document.getElementById('dev-val-sis').textContent = `${state.family.sisHealth}%`;
  });

  document.getElementById('btn-dev-max-ink').addEventListener('click', () => {
    state.ink = state.maxInk;
    document.getElementById('dev-val-ink').textContent = '100%';
    updateDashboardUI();
    showToast('🛠 DEV：終端算力已補滿 100%');
  });

  document.getElementById('btn-dev-fever-combo').addEventListener('click', () => {
    state.combo = 2.2;
    document.getElementById('dev-val-combo').textContent = 'x2.20';
    updateDashboardUI();
    showToast('🛠 DEV：已啟動 COMBO x2.20 超頻狂熱（印章算力半耗）');
  });

  document.querySelectorAll('[data-dev-spawn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetType = btn.dataset.devSpawn;
      document.getElementById('modal-dev').classList.add('hidden');
      if (!state.isShiftRunning) startShift(state.day, false);
      let tpl = null;
      if (targetType === 'moral') tpl = PACKET_POOL.find(p => p.type === 'moral_dilemma');
      else if (targetType === 'impostor') tpl = PACKET_POOL.find(p => p.type === 'impostor');
      else if (targetType === 'wanted_criminal') tpl = PACKET_POOL.find(p => p.type === 'wanted_criminal');
      else if (targetType === 'hex_trap') tpl = PACKET_POOL.find(p => p.type === 'hex_trap');
      else if (targetType === 'image_trap') tpl = PACKET_POOL.find(p => p.type === 'image_trap');
      else if (targetType === 'safe_armor') tpl = PACKET_POOL.find(p => p.armorHp === 2);
      if (tpl) {
        spawnPacket(tpl, 95);
        showToast(`🛠 DEV：已投放指定測試封包（${tpl.author}）`);
      }
    });
  });

  document.getElementById('btn-dev-trigger-decree').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    if (!state.isShiftRunning) startShift(state.day, false);
    triggerMinisterDecree(false);
  });

  document.getElementById('btn-dev-unlock-rebel').addEventListener('click', () => {
    state.rebelContactUnlocked = true;
    state.stats.rebelSignalsSent = Math.max(state.stats.rebelSignalsSent, 4);
    document.getElementById('dev-inp-rebel').value = state.stats.rebelSignalsSent;
    document.getElementById('dev-val-rebel').textContent = state.stats.rebelSignalsSent;
    showToast('🛠 DEV：已解鎖反抗軍接頭並將起義信號設為 4');
  });

  document.getElementById('btn-dev-end-shift').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    endShiftAndOpenShop();
  });

  document.querySelectorAll('[data-dev-ending]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.devEnding;
      document.getElementById('modal-dev').classList.add('hidden');
      startFinalVerdict(key);
    });
  });

  // 鍵盤快捷鍵支援
  window.addEventListener('keydown', (e) => {
    if (state.verdict.active) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!state.verdict.step1Done && !document.getElementById('btn-verdict-step1').classList.contains('hidden')) {
          performVerdictStep1();
        } else {
          confirmFinalVerdict();
        }
      }
      return;
    }
    if (!state.isShiftRunning) return;
    if (e.key === '1') handleInspectAction();
    else if (e.key === '2') handleRewriteAction();
    else if (e.key === '3') handleArrestAction();
    else if (e.key === '4') handlePurgeAction();
    else if (e.key === ' ') {
      e.preventDefault();
      document.getElementById('btn-bullet-time').click();
    }
  });
}

// ==================== 12. 啟動初始化 ====================
window.addEventListener('DOMContentLoaded', () => {
  loadUnlockedEndings();
  bindAllEvents();
  startBootSequence();
  lastFrameTime = performance.now();
  mainLoopRaf = requestAnimationFrame(gameLoop);
});

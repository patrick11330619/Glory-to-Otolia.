// [MODULE 02/05] js/02-audio.js — 初始狀態工廠與 WebAudio 五聲部程序化音效引擎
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
    unlockedEndings: [],
    arrestedRebelCount: 0,
    serialArcs: {
      violinist: 'unseen',
      miner: 'unseen',
      whistleblower: 'unseen',
      zhouNet: 0
    }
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

// [v12.16] 膠片放映機機械快門咔噠音效（切幕 150ms 轉場聯動）
function playShutterClickSound() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(1180, now + 0.055);
    osc2.frequency.exponentialRampToValueAtTime(420, now + 0.09);
    gain2.gain.setValueAtTime(0.032, now + 0.055);
    gain2.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.055);
    osc2.stop(now + 0.095);
  } catch (e) {}
}

// [v12.16] 劇本字幕逐字打字機微弱機械鍵擊音
function playTypewriterTick() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(760 + Math.random() * 140, now);
    gain.gain.setValueAtTime(0.012, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.018);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.018);
  } catch (e) {}
}

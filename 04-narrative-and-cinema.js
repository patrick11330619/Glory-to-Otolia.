// [MODULE 04/05] js/04-narrative-and-cinema.js — 敘事擴充、多日人物線、絕密殘卷室與像素電影繪圖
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
    waveEl.textContent = `📡 暗網:${sig}/10`;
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
      descEl.innerHTML = '步驟 ①：此封包夾帶<strong>[高噪點圖檔]</strong>！請在右側「檔案核查器」<strong>點擊點陣噪點網格 3 次</strong>掃描還原真相！';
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
  showToast('🎉 恭喜完成全部 6 項實機教學！獲得 ₡20 實習津貼，正式進入第 1 日大夜班（23:00–06:00）！');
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

      if (state.dailyRebelAssistCount > 2 && (state.stats.rebelSignalsSent || 0) < 12) {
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

    if (!state.isTutorial && state.dailyRebelAssistCount > 2 && (state.stats.rebelSignalsSent || 0) < 12) {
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
    if (state.stats.rebelSignalsSent >= E.rebellionMinSignals && (state.arrestedRebelCount || 0) >= 2 && state.stats.rebelSignalsSent < 16) {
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
    title: '🚢 第七日午夜 23:58 // 第九不凍港碼頭加密電報',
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
    if ((state.arrestedRebelCount || 0) >= 2 && state.stats.rebelSignalsSent < 16) return 'harmony_zero';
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
      { key: 'border_ferryman', num: 'X', name: '邊境擺渡人', hint: '第5夜可選：暗助起義(信號≥4)且未抓捕反抗軍，接受老周越境接應。' },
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
      actTitles: ['第一幕：後巷的維修卡車', '第二幕：熄燈穿越界河哨', '第三幕：界河彼岸的修理鋪'],
      captions: [
        '第七日深夜，老周開著滿載舊電纜的電信局維修卡車停在國宅 404B 後巷，用三長兩短的喇叭聲接走了你們一家。',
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
        '次日清晨，母親與小語住進了恆溫供暖的第一區幹部公寓並配有私人醫生上門診療，再也不必為煤塊與噴霧發愁。',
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
        '你冒險放行並掩護了她為年幼體弱的兒子阿明託人從南溪鎮帶止咳藥與營養奶粉的紀錄，而她也用亡夫在南溪鎮郵電系統的舊人脈替你鋪好了退路。',
        '三天後，你們在南方溫暖濕潤的小鎮郵局分揀家書，小語在院子裡追逐著久違的陽光。'
      ],
      body: '你沒有成為英雄，也沒有成為權貴，只是在力所能及的範圍內護住了樓下那對孤兒寡母。善意在寒冬裡悄然流轉，最終帶著你們一家離開了這座令人窒息的監視之城。',
      epilogueNotes: [
        { tag: '✉️ 王大姐與孩子', text: '隨後也帶著孩子搭上南下的早班列車投奔親戚，兩家人逢年過節總會聚在一起包餃子。' },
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
      meta: '路線：國宅 404B 後巷 ➔ 界河舊鐵路維修橋',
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
    if (state.day === 5 && !state.v540ZhouTriggered && state.stats.rebelSignalsSent >= 3 && (state._laoZhouHelped || 0) >= 1 && (state.arrestedRebelCount || 0) === 0) {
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
      { tag: '📻 自由新奧托里亞廣播電台', text: '你留守在主控室里，將這段時日攔截的所有黑幕檔案與起義宣言向十二個行政區循環播送了整整三天三夜。' },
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
      { tag: '🚢 自由港的匿名富商', text: '帶著在黑市與權貴之間周旋賺來的巨額資金，你買通第九不凍港的破冰船船長，在暴風雪夜悄然駛離了聯邦領海。' },
      { tag: '🏠 母親與妹妹小語', text: '在氣候溫暖的南方中立港市，你買下一棟帶花園的白色洋房，小語的氣喘再也沒有發作過，母親也在院子裡種滿了山茶花。' },
      { tag: '🧥 陳科長的暴怒', text: '發現機密帳本與大筆走私保證金不翼而飛後，陳科長下達了全境海捕文書，卻對早已更換新身分的你們無可奈何。' },
      { tag: '✉️ 留給王大姐的匿名匯票', text: '臨行前你在 402B 門縫裡塞了一隻裝滿聯邦硬幣與通用糧油配給券的鐵皮餅乾盒，沒有留下任何署名。' },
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
      { tag: '🕯️ 國宅 404B 的平凡日常', text: '你既沒有改變世界，也沒有出賣靈魂，只是用連日來的疲憊與妥協，換來了壁爐裡微弱卻真實的火光與桌上的熱湯。' },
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
      sender: '發訊源：第九不凍港暗樁 // 破冰船「信天翁號」',
      channel: '[加密海事頻道・離境倒數]',
      body: '走私保證金已全數入帳，家屬已登船進入底艙密室。銷毀工位檔案並立即撤離。',
      meta: '航線：第九不凍港 ➔ 南方中立自由港',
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
      meta: '狀態：存活 // 明日大夜班 23:00 準時上崗',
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
    twin_stars_dawn:   { accent: '#ffd166', glow: 'rgba(255,209,102,0.45)', hint: '▼ 雙星軌道已交會！請按住金色諧振指紋 2.2 秒點亮全城破曉 ▼' },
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
        item.channel = '內務部內部加密頻道';
        item.text = '【督察備忘】請將所有涉及『配給短缺』之異常雜訊歸類為『惡意造謠』並予以物理隔離，維護節前祥和氛圍。';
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
          const daysWorked = Math.max(1, state.day || 1);
          const boughtAnySupply = (state.family && (state.family.coalBought || state.family.medsBought || state.family.meatBought)) || (state._totalSuppliesBought > 0);
          if (daysWorked <= 2 && !boughtAnySupply) {
            calibratedText += `（由於你在執勤第 ${daysWorked} 日便突遭變故、尚未及為家裡添購過冬物資，母女倆只能靠鄰居暗中接濟的薄粥與舊棉被苦苦支撐。）`;
          } else if (avgFam < 42) {
            calibratedText += `（由於這 ${daysWorked} 天裡物資極度匱乏，母親的風濕與小語的氣喘仍留下嚴重病根，往後仍需漫長而艱辛的調養。）`;
          } else if (avgFam >= 78 && boughtAnySupply) {
            calibratedText += `（得益於你在這 ${daysWorked} 天嚴冬裡不惜代價購回的煤塊、肉罐頭與進口藥劑，母女倆的氣色明顯紅潤許多，總算熬過了最致命的寒潮。）`;
          } else {
            calibratedText += `（經歷這 ${daysWorked} 天的動盪後，母女倆依靠有限的配給與鄰里互助勉強穩住了病情。）`;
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
          ? '煤爐裡的火光在牆壁上投下搖晃的暖影。母親把你連日省吃儉用換來的藥瓶整齊排在木架上，小語則趴在窗台邊，哈出一口白氣，在結霜的玻璃上畫了一隻展翅的飛鳥。這些日子的每一次煎熬與妥協，終於換來了屋簷下片刻的安穩。'
          : '寒風從老舊窗框的縫隙裡鑽進屋內，吹得桌上的油燈明滅不定。母親把僅剩的一條厚毛毯全蓋在小語身上，自己披著舊大衣坐在床沿守夜；連日來的薪水幾乎全填進了房租與物價的無底洞，活下去本身就已耗盡全部力氣。'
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

    window.setInnerMonologue = setInnerMonologue;

  function pickStableMonologue(pool, pkt, salt = 0) {
    if (!Array.isArray(pool) || pool.length === 0) return '';
    const seed = ((pkt && pkt.uid) ? pkt.uid * 31 : (state.day || 1) * 17) + salt;
    return pool[Math.abs(seed) % pool.length];
  }

  function buildPacketRealtimeMonologue(pkt, inspected = false) {
    const momDead = Boolean(state.motherDead);
    const sisDead = Boolean(state.xiaoyuDead);
    const momCritical = !momDead && state.family && state.family.momHealth <= 40;
    const sisCritical = !sisDead && state.family && state.family.sisHealth <= 40;
    const arrests = state.totalArrestedAllDays || 0;
    const rebels = (state.stats && state.stats.rebelSignalsSent) || 0;
    const arcs = state.serialArcs || {};

    if (!pkt) {
      if (state.decree) {
        return '「紅色警示燈亮起來了……第三處的監聽線路正直接並聯在我的終端上，連呼吸都得小心。」';
      }
      if (momDead && sisDead) {
        return '「……404B 的燈再也不會亮了。腳鐐還冰冷地鎖在腳踝上，可我已經不知道自己在替誰守這道門。」';
      }
      if (momDead && !sisDead) {
        return sisCritical
          ? '「母親不在了，小語昨晚又咳了一整夜……我絕不能讓這個家再失去最後一盞燈。」'
          : '「母親把最後一塊煤留給了小語……我必須守好這道閘門，帶妹妹撐過這場永冬。」';
      }
      if (sisDead && !momDead) {
        return '「監視塔的冷光映在玻璃上……小語的床位空了，現在這世上我只剩母親一個親人了。」';
      }
      if (sisCritical || momCritical) {
        return '「出門前屋裡的煤渣已經見底，小語的噴霧也快空了……今晚無論如何得湊夠買藥的錢。」';
      }
      if (state.shiftTimeLeft <= 16 && state.shiftTimeLeft > 0) {
        return '「太陽穴突突地跳，眼前的綠色字符開始重影……再撐一會兒，下班的鐘聲就快敲響了。」';
      }
      if (arrests >= 5 && rebels === 0) {
        return '「指尖沾著印泥，心口卻越來越冷……原來把活生生的人變成一疊結案卷宗，只需要幾個夜晚。」';
      }
      if (rebels >= 6) {
        return '「整座城市的暗流都在這塊螢幕底下涌動……只要火種還沒熄滅，這座高塔總有崩塌的一天。」';
      }
      if (state.day === 1) {
        return '「腳踝上的拘束環又收緊了一格……只要撐過這七天，就能替小語換回整盒進口噴霧。」';
      }

      const idlePools = [
        `「第 ${state.day} 個寒夜的輪值。每一行跳動的字符背後都是活生生的人，也牽著 404B 的爐火。」`,
        '「窗外的探照燈又掃過雪地了……在這裡，沉默有時是保護，有時卻是另一種共謀。」',
        '「父親以前常說，校對員的筆尖能留住真相；可現在我的指尖，卻握著抹除真相的閘門。」'
      ];
      return pickStableMonologue(idlePools, null, state.day || 1);
    }

    const author = pkt.author || '';
    const text = pkt.text || '';
    const channel = pkt.channel || '';
    const combined = `${author} ${text} ${channel}`;

    if (/王秀蘭|王大姐|402B/.test(author)) {
      if (momDead) {
        return '「是隔壁 402B 的王大姐……母親走後，每天傍晚都是她端著熱小米粥來照看小語。」';
      }
      return inspected
        ? '「戶籍簿上寫著她只是個替老伴求藥的退休紡織工……可一旦放這封信過去，腳鐐的警報隨時會響。」'
        : '「隔壁 402B 的王大姐平時總端熱粥來照看小語……可一旦放這封信過去，腳鐐的警報隨時會響。」';
    }

    if (/周國棟|老周/.test(author)) {
      return inspected
        ? '「老周在機房線路圖夾層裡留了暗記——他還在用父親當年教他的摩斯電碼聯絡城西。」'
        : '「老周是父親當年電信局的老同事……他傳來的每一份設備檢修單，字縫裡似乎都另有深意。」';
    }

    if (/陳科長|陳振華|特別督察/.test(author)) {
      return inspected
        ? '「內務部第三處的直接簽發令……這種大人物的調令哪怕漏掉一個標點，都會招來特警破門。」'
        : '「內務部第三處的督察專線……這群坐在暖氣房裡的大人物，隨手一道命令就能決定幾百戶人的生死。」';
    }

    if (/蘇菲|小提琴|蘆葦渡口|界河/.test(combined)) {
      if (arcs.violinist === 'saved' || arcs.violinist === 'stage2_saved') {
        return inspected
          ? '「是蘇菲老師！她們母女真的熬過了界河的風雪，小安的高燒也退下來了……」'
          : '「這串水文暗號的節奏很熟悉——是那對帶著小提琴盒逃亡的母女又傳來消息了！」';
      }
      return inspected
        ? '「音樂學院的蘇菲老師帶著發高燒的女兒躲在蘆葦渡口……那把琴盒裡裝的不是違禁品，是她們最後的活路。」'
        : '「這串渡口潮汐暗號……是想趁著今夜暴風雪偷渡過界河的逃亡者嗎？」';
    }

    if (/礦區|七號礦|塌方|撫卹金/.test(combined)) {
      return inspected
        ? '「七號煤礦塌方的真實遇難名單……他們想把這份染血的名單壓在檔案庫最底層，連撫卹金都想吞掉。」'
        : '「來自極北七號煤礦的加密回傳……字裡行間全是礦井深處的煤灰與哭聲。」';
    }

    if (/灰鴿|書記官/.test(combined)) {
      return inspected
        ? '「檔案館書記官偷偷抄錄的內部清洗名錄……他把自己的腦袋別在褲腰帶上，只為把名單送出高牆。」'
        : '「沒有署名的內網中繼信號，跳轉路徑卻直指中央檔案館的絕密室……」';
    }

    if (/沈默舟|晨星報/.test(combined)) {
      return inspected
        ? '「鉛字油墨的氣味彷彿透過螢幕傳了過來……沈總編還活著，舊城區地下印刷所的火種還沒斷！」'
        : '「《晨星報》的輪轉機居然還在轉……父親當年就是因為校對這份報紙被帶走的。」';
    }

    if (/刀疤劉|劉黑虎/.test(author)) {
      return sisDead
        ? '「就是這群囤積居奇的黑市藥販！小語走前連一口乾淨的噴霧都吸不上……這群蛀蟲不配留在街上。」'
        : '「竟敢把兒童支氣管藥扣在黑市倉庫裡抬價！小語每次夜裡喘不過氣的樣子我都記在心裡……」';
    }

    if (pkt.type === 'impostor') {
      const beforePool = [
        '「這份高官密令的用詞透著一股市井氣，印信編號的格式也有些蹊蹺……得仔細查查底細。」',
        '「掛著內務部的金色頭銜，發訊語氣卻像個急著脫手的黑市販子……這裡頭一定有鬼。」',
        '「官僚公文向來講究繁文縟節，這封信的落款時間卻對不上——有人在冒用高層的通行證。」'
      ];
      const afterPool = [
        '「署名的印信規格不對，路由竟從黑市跳轉……這群蛀蟲連救命的支氣管藥都敢倒賣。」',
        '「IP 軌跡直指第三區地下黑網！披著官服干走私勾當，這回總算抓到他的狐狸尾巴了。」',
        '「偽造的電子簽章在卷宗裡原形畢露——原來高牆裡外的蛀蟲早就在暗地裡勾結在一起。」'
      ];
      return pickStableMonologue(inspected ? afterPool : beforePool, pkt, inspected ? 11 : 3);
    }

    if (pkt.type === 'wanted_criminal') {
      const beforePool = [
        '「發訊終端不斷在廢棄工廠區跳頻，這股肅殺的語氣不像是尋常百姓……」',
        '「信號源帶著強烈的電磁干擾雜訊，像是從某個地下掩體裡強行接駁出來的。」',
        '「這種冷硬的行動代號與時間座標，透著一股硝煙味……不能掉以輕心。」'
      ];
      const afterPool = [
        '「比對檔案完全吻合，正是前天在配給站製造爆炸案的流竄分子——若放任他潛伏，整條街區都會遭殃。」',
        '「前科紀錄寫得觸目驚心，他手裡還握著雷管清單……這一回，鎖定他不是為了賞錢，是為了街上的無辜人。」',
        '「卷宗上的通緝肖像與路由完全重合，這個人身上背著好幾條平民的命債。」'
      ];
      return pickStableMonologue(inspected ? afterPool : beforePool, pkt, inspected ? 13 : 5);
    }

    if (pkt.type === 'hex_trap') {
      const beforePool = [
        '「這段看似普通的氣象回報背後，似乎還藏著一層經過十六進位加密的暗流……」',
        '「字符長度的尾端多出了一串不規則的十六進位碼，像是有人在公開頻道底下挖了條暗道。」',
        '「表面上寫著風平浪靜，底層數據卻在劇烈跳動——有人正試圖穿透監視塔的過濾網。」'
      ];
      const afterPool = [
        '「底層密文解開了——是城西工友約定明晚集結的暗號。放行就是點燃火種，抹除就能換來今夜的安穩。」',
        '「十六進位夾層裡藏著地下聯絡網的接頭座標……我的手指懸在閘門上方，這一念之間就能改寫許多人的命運。」',
        '「原來那些看似亂碼的數字，拼起來是一句『寒冬終有盡頭』……我的心跳突然漏了一拍。」'
      ];
      return pickStableMonologue(inspected ? afterPool : beforePool, pkt, inspected ? 17 : 7);
    }

    if (pkt.type === 'moral_dilemma') {
      const beforePool = [
        '「又是一封寫滿無奈的民間求援信……如果我就這樣抹掉它，和那些冷血的監視塔機器又有什麼區別？」',
        '「字字句句都在寒風裡發抖——他們只是想活下去，可在這座城市裡，連呼救都成了一種罪過。」',
        '「我看著寄件人顫抖的筆觸，忽然想起了前幾天深夜在藥店門口排長隊的母親……」'
      ];
      const afterPool = [
        '「戶籍簿上寫得清清楚楚，只是個在寒冬裡走投無路的普通市民……可我的手正按在審查閘門上。」',
        '「沒有任何前科，只是一個被配給制度逼到牆角的普通家庭……腳鐐的冰冷貼著皮膚提醒我代價。」',
        '「卷宗裡乾乾淨淨，唯獨窮困與疾病成了他們最大的原罪。」'
      ];
      return pickStableMonologue(inspected ? afterPool : beforePool, pkt, inspected ? 19 : 9);
    }

    if (pkt.type === 'rewriteable') {
      const rewritePool = [
        '「只是底層百姓在寒風裡的幾句私下抱怨……我可以替他潤飾成溫順的頌歌，也可以在字縫裡悄悄留下一線暗號。」',
        '「排隊買不到黑麵包的牢騷話——在這個年代，連嘆氣都得小心翼翼地包裝成感恩。」',
        '「他不過是說了句『今年冬天特別冷』……就看我這支筆，想把它改成粉飾太平的讚美詩，還是傳遞火種的密語。」'
      ];
      return pickStableMonologue(rewritePool, pkt, 23);
    }

    if (pkt.type === 'violation') {
      const violationPool = [
        '「字裡行間全是不加掩飾的怒火與抗議——這封信一旦流向全城廣播網，監視塔的警報立刻就會響徹整棟大樓。」',
        '「寫信的人連一點掩飾都懶得做了，滾燙的控訴幾乎要灼穿這塊綠色的螢幕。」',
        '「這種直白揭露配給黑幕的文字，在第三處眼裡就是最危險的火星——只要越過那條紅線，後果不堪設想。」'
      ];
      return pickStableMonologue(violationPool, pkt, 29);
    }

    if (pkt.type === 'recurring_npc') {
      return '「又是這個熟悉的名字……在這個風雪交加的冬天裡，我們彼此的命運似乎已經悄悄纏在了一起。」';
    }

    const safeBeforePool = [
      '「一段平靜的家常報平安短訊，在這個戒嚴的冬夜裡顯得格外難得。」',
      '「只是工廠輪班與晚飯的瑣碎交代——越是這種時候，越希望這樣的普通人能平安無事。」',
      '「沒有暗號，沒有怨言，只有寒夜裡彼此叮囑添衣的幾句家常話。」'
    ];
    const safeAfterPool = [
      '「戶籍與路由都乾乾淨淨，只是個安分守己的普通市民——讓他平安通過吧。」',
      '「政審紀錄一片清白，在這個處處充滿猜忌的監視塔裡，這樣的卷宗讓人稍微鬆了口氣。」',
      '「確認過身分與發訊源了，確實只是個老實本分的市民，早點放行讓他家裡人安心吧。」'
    ];
    return pickStableMonologue(inspected ? safeAfterPool : safeBeforePool, pkt, inspected ? 37 : 31);
  }
  window.buildPacketRealtimeMonologue = buildPacketRealtimeMonologue;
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

  // 竄改通稿的心理獨白（修正雙參數簽名 pkt, mode，並尊重單親線家屬狀態）
  if (typeof executeRewriteWithMode === 'function') {
    const _v580OrigRewrite = executeRewriteWithMode;
    executeRewriteWithMode = function(pkt, mode) {
      _v580OrigRewrite.apply(this, arguments);
      if (mode === 'loyal') {
        const familyRef = state.xiaoyuDead ? '這個冷清的家需要煤塊' : '妹妹還需要那瓶噴霧';
        setInnerMonologue(`「我把他的實話改寫成了樣板讚美詩……對不起，但${familyRef}。」`);
      } else if (mode === 'covert') {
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
    { type: 'safe', author: '陳小雅 (第4區紡織廠)', channel: '市民私信', text: '【已讀回信】爸剛到廠門口了，熱飯還溫著！謝謝你剛剛放過那條訊息，祝好人平安。' },
    { type: 'safe', author: '李伯伯 (舊城區鍋爐房)', channel: '鄰里頻道', text: '【已讀回信】多虧剛才那條通知及時送到，三棟樓的老人今晚都領到備用煤塊了！' },
    { type: 'safe', author: '周醫師 (第七平民診所)', channel: '醫療聯絡', text: '【已讀回信】退燒藥已經順利送到發燒孩子手裡了，感謝終端機那頭願意網開一面的人。' }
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

    box.style.display = 'none';
    return;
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

      const actualDay = Math.max(1, state.day || 1);
      const dayLabel = String(actualDay).padStart(2, '0');
      compBox.innerHTML = `
        <div style="font-weight:bold; color:#ffe866; letter-spacing:0.6px;">🪪 #NA-404-771 終身監管檔案首尾對照（DAY 01 ➔ DAY ${dayLabel}）</div>
        <div class="dossier-comp-grid">
          <div class="dossier-comp-col">
            <div style="font-weight:bold; color:#a8dadc;">【第 1 日入職基準】</div>
            <div>• 身分：戴罪戴鐐見習審查員</div>
            <div>• 初始餘額：₡45（配給起點）</div>
            <div>• 母親／小語狀態：80% / 80%</div>
            <div>• 系統評語：亟待觀察的前報社殘黨</div>
          </div>
          <div class="dossier-comp-col">
            <div style="font-weight:bold; color:#ffd166;">【第 ${actualDay} 日終局結算${actualDay < 7 ? '（提前終局）' : ''}】</div>
            <div>• 累積逮捕 ${arrestCnt} 人｜良心放行 ${moralCnt} 次</div>
            <div>• 結餘資金：₡${state.credits}｜和諧度：${Math.round(state.harmony)}%</div>
            <div>• 母親／小語最終狀態：${momHp}% / ${sisHp}%</div>
            <div>• 終期定性：${(ENDINGS_DATA[key] && ENDINGS_DATA[key].title) || '已歸檔'}</div>
          </div>
        </div>
      `;
    };
  }
})();




// =========================================================================
// v6.80 電影過場與終章落款引擎（單一主控、6幕世界觀導讀、氛圍特寫構圖、THE END）
// =========================================================================
(function initV630CinemaEngine() {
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
      if (idx % 3 === 0 && typeof playTone === 'function' && !state.audioMuted) {
        playTone(760 + (idx % 4) * 55, 0.016, 'triangle', 0.012);
      }
      if (idx >= text.length) {
        clearInterval(twTimers[slotKey]);
        twTimers[slotKey] = null;
        el.classList.remove('typewriter-cursor');
      }
    }, 24);

    el.onclick = () => {
      if (twTimers[slotKey]) {
        clearInterval(twTimers[slotKey]);
        twTimers[slotKey] = null;
      }
      el.textContent = el.dataset.fullText || text;
      el.classList.remove('typewriter-cursor');
    };
  }

  let lastNavStamp = 0;
  function canNavigate() {
    const now = Date.now();
    if (now - lastNavStamp < 240) return false;
    lastNavStamp = now;
    return true;
  }

  function bindSingleClick(id, fn) {
    const oldEl = document.getElementById(id);
    if (!oldEl || !oldEl.parentNode) return;
    const freshEl = oldEl.cloneNode(true);
    oldEl.parentNode.replaceChild(freshEl, oldEl);
    freshEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!canNavigate()) return;
      fn();
    });
  }

  // -----------------------------------------------------------------------
  // 一、開頭 6 幕完整世界觀與劇情脈絡導讀
  // -----------------------------------------------------------------------
  const INTRO_ACTS_6 = [
    {
      title: '第一幕：1984 寒冬・高牆之下的新奧托里亞',
      subtitle: '1984 年寒冬，極權國家新奧托里亞實施全面言論封鎖與「和諧評分」配給制；沒有通過審查的文字，連同寫字的人都會在深夜消失。'
    },
    {
      title: '第二幕：《晨星報》查封夜・燃燒的鉛字',
      subtitle: '三天前深夜，你任職的獨立報社《晨星報》在印刷揭露配給黑幕與麵包長龍的特刊前夕遭真理部查封；輪轉機被貼上封條，總編沈默舟被內務部押入北境看守所，只有你因基層校對身分暫時留下一命。'
    },
    {
      title: '第三幕：國宅 404B・斷暖與見底的藥瓶',
      subtitle: '家裡的煤塊已經見底，母親靠縫補勉強撐著，患有氣喘的妹妹小語在寒夜裡抱著舊布偶低聲咳嗽；沒有薪水與配給券，你們撐不過這個冬天。'
    },
    {
      title: '第四幕：#NA-404-771・戴罪監管協議',
      subtitle: '內務部陳科長以母親與小語的配給資格為籌碼，強迫你簽下戴罪監管協議；右腳踝上的電子拘束腳鐐內建生物定位與高壓脈衝模組，一旦越界或和諧度歸零，便會立即鎖死座標並觸發高壓電擊麻痺，引導特警就地押解。'
    },
    {
      title: '第五幕：404 號終端機・紅章與暗網低語',
      subtitle: '你的任務是審查全城通訊封包——攔截違禁言論換取微薄薪資買煤買藥；但字裡行間也藏著地下反抗軍「晨星殘響」的加密求救訊號。'
    },
    {
      title: '第六幕：雪夜跨河橋・七日審判開始',
      subtitle: '為了讓家人活過寒冬，還是冒死替黑夜留下一絲火種？你踏進 404 號隔離間坐上轉椅——螢幕幽綠亮起，七日審查正式開始。'
    }
  ];

  updateCutsceneUI = function() {
    const act = Math.max(0, Math.min(5, state.cutscene.act || 0));
    state.cutscene.act = act;
    const roman = ['ACT I / VI', 'ACT II / VI', 'ACT III / VI', 'ACT IV / VI', 'ACT V / VI', 'ACT VI / VI'];
    const indEl = document.getElementById('cutscene-act-indicator');
    const titleEl = document.getElementById('cutscene-title');
    const subEl = document.getElementById('cutscene-subtitle');
    const pauseBtn = document.getElementById('btn-cutscene-pause');
    const nextBtn = document.getElementById('btn-cutscene-next');

    if (indEl) indEl.textContent = roman[act];
    if (titleEl) titleEl.textContent = INTRO_ACTS_6[act].title;
    if (subEl) runTypewriter(subEl, INTRO_ACTS_6[act].subtitle, 'cutscene');
    if (pauseBtn) pauseBtn.textContent = state.cutscene.paused ? '▶ 繼續' : '⏸ 暫停';
    if (nextBtn) nextBtn.textContent = act === 5 ? '進入檔案 ▶' : '下一幕 ▶';

    for (let i = 0; i < 6; i++) {
      const bar = document.getElementById(`act-prog-${i}`);
      if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
    }
    if (typeof scrollToTopInstant === 'function') scrollToTopInstant();
  };

  bindSingleClick('btn-cutscene-prev', () => {
    state.cutscene.act = Math.max(0, state.cutscene.act - 1);
    state.cutscene.tick = state.cutscene.act * 560 + 1;
    updateCutsceneUI();
  });

  bindSingleClick('btn-cutscene-next', () => {
    if (state.cutscene.act < 5) {
      state.cutscene.act += 1;
      state.cutscene.tick = state.cutscene.act * 560 + 1;
      updateCutsceneUI();
    } else {
      if (twTimers.cutscene) clearInterval(twTimers.cutscene);
      switchIntroStage('intro-stage-dossier');
    }
  });

  // -----------------------------------------------------------------------
  // 二、12 種結局文案（校對邏輯與時間線）+ 專屬 THE END 終章設定
  // -----------------------------------------------------------------------
  const ENDINGS_V630 = {
    harmony_zero: {
      actTitles: ['第一幕：鐵鏽色的雪巷', '第二幕：封閉囚車的震顫', '第三幕：第七礦區的永夜'],
      captions: [
        '紅藍警燈把國宅樓下的積雪染成鐵鏽色，防爆盾撞開 404B 木門時，母親追出來遺落的毛線手套孤零零留在了車輪印旁。',
        '全封閉鋼板囚車沿著結冰公路顛簸行駛，車頂網罩防爆燈在昏暗中搖晃，高處通氣鐵柵縫隙裡，雪光一點點吞沒了城市。',
        '極北第七號瀝青礦區沒有黎明，你背負著沉重的編號與腳鐐望向暴風雪深處，井架高塔的探照燈在灰暗天幕下冷酷掃視。'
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
        '壁爐裡最後一點橘紅餘燼冷成白灰，寒風從窗縫鑽進 404B 室，吹動地板上掉落的舊布偶與那張還沒兌換的半價藥券。',
        '你攥著剛領到微薄薪水換來的半價藥券衝回樓下，推開門時卻只見熄滅的爐灰與再無起伏的生命監測儀。',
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
      actTitles: ['第一幕：全頻段解密脈衝', '第二幕：推倒鐵絲網的黎明', '第三幕：陽光下的重逢'],
      captions: [
        '你按下全頻段解密紅鍵的瞬間，螢幕聲波化作金色洪流衝向全城，遠處兵工廠與變電站接連亮起響應的火光。',
        '老周帶著工人糾察隊推倒寫著「ORDER」的鐵絲網路障，高舉《晨星報》赤紅旗幟的人群湧向破曉中的中央廣場。',
        '積雪融化的清晨，國宅門前灑滿久違的暖陽，母親微笑著扶著欄杆，小語摘下厚圍巾在陽光下張開雙臂迎接微風。'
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
        '特警的紅色雷射瞄準點穿透防爆玻璃，你死死按住發送鍵直到控制台冒出濃煙，倒數歸零前將黑幕清單播向全城。',
        '全城高音喇叭與收音機同時響起你的廣播聲，市民推開窗戶把音量轉到最大，舉著火把與《晨星報》舊刊湧上街頭點燃黑夜。',
        '推翻體制十年後的歷史博物館玻璃櫃裡，佈滿彈孔的舊終端依然亮著微光，年輕學生們站在櫃前聆聽那段唯讀廣播錄音。'
      ],
      theEnd: {
        bg: '#160d12',
        accent: '#e63946',
        textCol: '#f8f9fa',
        sub: 'BROADCAST 180s // READ-ONLY ARCHIVE',
        stamp: 'IMMORTALIZED',
        particle: 'embers'
      }
    },
    loyal_director: {
      actTitles: ['第一幕：黑色高階制服', '第二幕：恆溫別墅的背影', '第三幕：全視之塔頂層'],
      captions: [
        '總局會議室長桌前，你接過象徵最高權限的金質徽章，昔日不可一世的陳科長默默低頭退向陰影角落。',
        '第一區恆溫別墅裡壁爐火光旺盛，小語抱著舊布偶坐在真皮沙發一角，窗邊的母親看著身穿黑制服的你，轉身擦拭舊相框。',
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
        '昏暗檯燈下，你將黑市金券與新護照裝進皮箱，並在 404B 桌上留下一枚黃銅鑰匙與留給鄰居王大姐的聯邦幣鐵盒。',
        '第九不凍港的漆黑破冰貨輪鳴笛駛離碼頭，你裹緊大衣護著母親與小語站在船舷邊，看著探照燈在暴雪中漸漸遠去。',
        '陽光燦爛的南方中立港市，白色洋房前盛開著紅色山茶花，母親在藤椅上微笑喝茶，小語抱著布偶在花園裡曬太陽。'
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
      actTitles: ['第一幕：後巷的維修卡車', '第二幕：熄燈穿越界河哨', '第三幕：界河彼岸的修理鋪'],
      captions: [
        '第5日深夜，老周開著滿載舊電纜的電信局維修卡車停在 404B 後巷，用三長兩短的喇叭聲接走了你們一家。',
        '老周替母親與小語裹緊防寒毛毯，憑藉電信局三十年的舊通行證與手繪換崗表，卡車熄燈悄然滑過零下二十度的界河防線。',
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
        '氣派卻冷清的第一區幹部公寓內，暖氣恆定在 24°C，小語抱著舊布偶獨自坐在寬大沙發一角，望著窗外寂靜的街道。',
        '黃昏雪地裡，你披著筆挺黑色呢子大衣走過昔日舊國宅，身後 402B 門口已被貼上黃色封條；你沒有回頭，指尖摩挲著金筆。'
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
    },
    twin_stars_dawn: {
      actTitles: [
        '第一幕：零點雙星・不流血接管',
        '第二幕：雪融時分・北境歸人',
        '第三幕：星火長明・平凡的英雄'
      ],
      captions: [
        '吹哨者灰鴿從內部開啟監視塔防爆門，老周切斷特警武裝頻段，守衛在未開一槍的情況下放下步槍；陳科長望著窗外漫天星火，默默將北境釋放令放在桌上。',
        '破曉第一班北境專列駛入中央站台，總編沈默舟走下車廂，與林默並肩舉起復刊的《晨星報》特刊；母親、小語與端著熱粥的王大姐相擁重逢。',
        '高牆拆除後的第一個春天，蘇菲母女在廣場拉響《晨星小夜曲》；你沒有成為高高在上的新統治者，只是在晨星旗幟下繼續替市民校對每一封家書。'
      ],
      theEnd: {
        bg: '#0c1324',
        accent: '#ffd166',
        textCol: '#fff8e7',
        sub: 'TRUE ENDING XIII // TWIN STARS DAWN',
        stamp: 'DAWN ETERNAL',
        particle: 'sun'
      }
    }
  };

  if (typeof ENDINGS_DATA !== 'undefined') {
    Object.keys(ENDINGS_V630).forEach(k => {
      if (ENDINGS_DATA[k]) {
        ENDINGS_DATA[k].actTitles = ENDINGS_V630[k].actTitles;
        ENDINGS_DATA[k].captions = ENDINGS_V630[k].captions;
      }
    });
  }

  openEndingCinema = function(key, fromArchive = false) {
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || ENDINGS_DATA.winter_survivor;
    const cfg = ENDINGS_V630[key] || ENDINGS_V630.winter_survivor;
    state.isShiftRunning = false;
    state.verdict.active = false;
    state.endingAnim.active = true;
    state.endingAnim.key = key;
    state.endingAnim.act = 0;
    state.endingAnim.tick = 0;
    state.endingAnim.staticBurst = 0;
    state.endingAnim.fromArchive = fromArchive;
    state.endingAnim.titles = cfg.actTitles;
    state.endingAnim.captions = cfg.captions;

    if (typeof saveUnlockedEnding === 'function') saveUnlockedEnding(key);

    ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-screen']
      .forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
    document.getElementById('ending-cinema-screen').classList.remove('hidden');
    document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
    if (typeof scrollToTopInstant === 'function') scrollToTopInstant();

    updateEndingCinemaUI();
  };

  updateEndingCinemaUI = function() {
    const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
    state.endingAnim.act = act;
    const key = state.endingAnim.key || 'winter_survivor';
    const cfg = ENDINGS_V630[key] || ENDINGS_V630.winter_survivor;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    const badgeEl = document.getElementById('end-cinema-act-badge');
    const titleEl = document.getElementById('end-cinema-title');
    const subEl = document.getElementById('end-cinema-subtitle');
    const nextBtn = document.getElementById('btn-end-cinema-next');

    if (act < 3) {
      const roman = ['ACT I / III', 'ACT II / III', 'ACT III / III'];
      if (badgeEl) badgeEl.textContent = roman[act];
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

  bindSingleClick('btn-end-cinema-prev', () => {
    const key = state.endingAnim.key || 'winter_survivor';
    const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 540 : 480;
    state.endingAnim.act = Math.max(0, state.endingAnim.act - 1);
    state.endingAnim.tick = state.endingAnim.act * actTicks + 1;
    state.endingAnim.staticBurst = 10;
    updateEndingCinemaUI();
  });

  bindSingleClick('btn-end-cinema-next', () => {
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
  // 三、高精細 2x2 點陣精靈與氛圍特寫渲染工具（取消快速踩踏動作，改用沉穩呼吸與微幅搖曳）
  // -----------------------------------------------------------------------
  const S = 4;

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
      const x = ((i * 53 + t * vx + Math.sin(t * 0.03 + i) * 5) % 320 + 320) % 320;
      const y = ((i * 31 + t * vy) % maxY + maxY) % maxY;
      ctx.fillRect(Math.round(x) * S, Math.round(y) * S, sz * S, sz * S);
    }
  }

  // 沉穩點陣人物精靈：移除快速踩踏腿部迴圈，僅保留極緩慢呼吸（每 48 幀 1px）與衣角微動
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
      pose = 'stand', // 'stand' | 'sit' | 'desk' | 'crouch' | 'back' | 'cuffed_sit'
      frame = 0,
      hasShackle = false,
      holding = null,
      facing = 1,
      scale = 1,
      coughing = false
    } = opts;

    ctx.save();
    ctx.translate(Math.round(x) * S, Math.round(y) * S);
    ctx.scale(facing * scale, scale);

    const breathe = Math.floor(frame / 48) % 2;
    const sway = Math.floor(frame / 36) % 2;
    const coughY = (coughing && Math.floor(frame / 18) % 5 === 0) ? 1 : 0;

    if (pose === 'sit' || pose === 'cuffed_sit') {
      pBox(ctx, -6, -35 + breathe + coughY, 12, 6, hair);
      pRect(ctx, -4, -34 + breathe + coughY, 6, 2, hairHi);
      pBox(ctx, -5, -29 + breathe + coughY, 10, 9, skin);
      pRect(ctx, -5, -22 + breathe + coughY, 10, 2, skinShade);
      pRect(ctx, 2, -26 + breathe + coughY, 2, 2, '#111');
      pRect(ctx, 2, -26 + breathe + coughY, 1, 1, '#fff');
      if (scarf) {
        pBox(ctx, -6, -20 + breathe, 12, 4, scarf);
        pRect(ctx, 1, -17 + breathe, 3, 6, scarf);
      }
      pBox(ctx, -6, -16 + breathe, 12, 16, coat);
      pRect(ctx, -6, -16 + breathe, 4, 16, coatShade);
      pBox(ctx, -4, 0, 14, 6, pants);
      pBox(ctx, 6, 5, 5, 11, pants);
      pBox(ctx, 6, 15, 7, 3, '#111');
      if (pose === 'cuffed_sit') {
        pRect(ctx, 3, -4 + breathe, 5, 3, skinShade);
        pRect(ctx, 4, -5 + breathe, 4, 2, '#adb5bd');
        pRect(ctx, 2, -3 + breathe, 2, 2, '#ff6b6b');
      }
      if (holding === 'doll') {
        pBox(ctx, 4, -12 + breathe, 6, 7, '#d4a373', '#3d2c24');
        pRect(ctx, 5, -10 + breathe, 1, 1, '#111');
        pRect(ctx, 8, -10 + breathe, 1, 1, '#111');
        pRect(ctx, 6, -8 + breathe, 2, 2, '#e63946');
      } else if (holding === 'newspaper') {
        pBox(ctx, 5, -18 + breathe, 8, 10, '#e8e2d0', '#333');
        pRect(ctx, 7, -16 + breathe, 4, 1, '#444');
        pRect(ctx, 7, -13 + breathe, 4, 1, '#444');
      } else if (holding === 'book') {
        pBox(ctx, 5, -16 + breathe, 8, 6, '#f4eed8', '#333');
        pRect(ctx, 7, -14 + breathe, 4, 1, '#ffb703');
      }
    } else if (pose === 'desk') {
      pBox(ctx, -6, -37 + breathe, 12, 6, hair);
      pRect(ctx, -4, -36 + breathe, 6, 2, hairHi);
      pBox(ctx, -5, -31 + breathe, 10, 9, skin);
      pRect(ctx, 2, -28 + breathe, 2, 2, '#111');
      if (scarf) pBox(ctx, -6, -22 + breathe, 12, 4, scarf);
      pBox(ctx, -6, -18 + breathe, 12, 18, coat);
      pRect(ctx, -6, -18 + breathe, 4, 18, coatShade);
      const armY = -12 + (Math.floor(frame / 18) % 3 === 0 ? -2 : 0);
      pBox(ctx, 4, armY, 10, 4, coat);
      pRect(ctx, 13, armY, 3, 3, skin);
    } else if (pose === 'crouch') {
      pBox(ctx, -6, -25 + breathe + coughY, 12, 6, hair);
      pBox(ctx, -5, -19 + breathe + coughY, 10, 8, skin);
      pRect(ctx, 2, -16 + breathe + coughY, 2, 2, '#111');
      pBox(ctx, -7, -11 + breathe, 14, 11, coat);
      if (holding === 'doll') {
        pBox(ctx, 4, -9 + breathe, 6, 6, '#d4a373', '#3d2c24');
        pRect(ctx, 6, -7 + breathe, 2, 2, '#e63946');
      }
    } else {
      // 沉穩站立 / 背影（雙腳穩固站立，不作快速原地踏步）
      pBox(ctx, -6, -46 + breathe, 12, 7, hair);
      if (pose !== 'back') {
        pRect(ctx, -4, -45 + breathe, 6, 2, hairHi);
        pBox(ctx, -5, -39 + breathe, 10, 9, skin);
        pRect(ctx, -5, -32 + breathe, 10, 2, skinShade);
        pRect(ctx, 2, -36 + breathe, 2, 2, '#111');
        pRect(ctx, 2, -36 + breathe, 1, 1, '#fff');
      } else {
        pBox(ctx, -5, -39 + breathe, 10, 9, hair);
      }
      if (scarf) {
        pBox(ctx, -6, -30 + breathe, 12, 4, scarf);
        pRect(ctx, -4 - sway, -27 + breathe, 3, 8, scarf);
      }
      pBox(ctx, -7, -26 + breathe, 14, 18, coat);
      pRect(ctx, -7, -26 + breathe, 4, 18, coatShade);
      if (pose !== 'back') {
        pRect(ctx, -1, -26 + breathe, 3, 17, '#1f2421');
        pRect(ctx, 0, -22 + breathe, 1, 1, '#adb5bd');
        pRect(ctx, 0, -16 + breathe, 1, 1, '#adb5bd');
      }
      // 穩固雙腿站姿（微幅前後錯步）
      pBox(ctx, -5, -8, 4, 8, pants);
      pBox(ctx, 1, -8, 4, 8, pants);
      pBox(ctx, -5, -1, 6, 3, '#111');
      pBox(ctx, 1, -1, 6, 3, '#111');

      if (hasShackle) {
        pRect(ctx, 0, -4, 6, 3, '#ff9f1c');
        pRect(ctx, 1, -3, 2, 1, '#ff0055');
        if (Math.floor(frame / 14) % 2 === 0) {
          pRect(ctx, 6, -6, 2, 2, '#66e0ff');
        }
      }

      if (holding === 'book' || holding === 'letter') {
        pBox(ctx, 5, -24 + breathe, 8, 6, holding === 'letter' ? '#90e0ef' : '#f4eed8');
        pRect(ctx, 7, -22 + breathe, 4, 1, '#555');
        pRect(ctx, 7, -20 + breathe, 4, 1, '#555');
      } else if (holding === 'bag') {
        pBox(ctx, -11, -22 + breathe, 6, 10, '#582f0e');
        pRect(ctx, -10, -20 + breathe, 4, 2, '#ffd166');
      } else if (holding === 'lamp') {
        pRect(ctx, 6, -18 + breathe, 4, 6, '#ffd166');
        pRect(ctx, 4, -20 + breathe, 8, 10, 'rgba(255, 209, 102, 0.28)');
      } else if (holding === 'flag') {
        pRect(ctx, 6, -48 + breathe, 2, 36, '#8d6e63');
        pBox(ctx, 8, -48 + breathe + sway, 16, 10, '#e63946');
        pRect(ctx, 12, -45 + breathe + sway, 6, 4, '#ffd166');
      } else if (holding === 'cup') {
        pBox(ctx, 6, -23 + breathe, 4, 5, '#e9ecef');
        pRect(ctx, 7, -26 + breathe - sway, 1, 2, 'rgba(255,255,255,0.6)');
      } else if (holding === 'pen') {
        pRect(ctx, 6, -23 + breathe, 6, 2, '#ffd166');
      } else if (holding === 'rifle') {
        pRect(ctx, -4, -26 + breathe, 14, 3, '#111');
        pRect(ctx, 4, -30 + breathe, 2, 8, '#111');
      }
    }
    ctx.restore();
  }

  // 1984 軍用平頭裝甲押解車（外部視角）
  function drawArmoredPrisonTruckExterior(ctx, x, y, t) {
    pBox(ctx, x, y + 14, 34, 38, '#2b3642', '#0b0d10');
    pBox(ctx, x + 3, y + 18, 14, 14, '#8ecae6', '#111');
    pRect(ctx, x + 5, y + 20, 4, 8, 'rgba(255,255,255,0.35)');
    pBox(ctx, x - 3, y + 44, 38, 8, '#111', '#333');
    pRect(ctx, x - 2, y + 38, 3, 4, '#ffd166');
    pCone(ctx, x - 2, y + 40, x - 54, y + 54, 24, 'rgba(255, 243, 176, 0.22)');

    pBox(ctx, x + 35, y + 6, 86, 46, '#1b263b', '#0b0d10');
    pRect(ctx, x + 63, y + 6, 1, 46, '#0f172a');
    pRect(ctx, x + 92, y + 6, 1, 46, '#0f172a');
    for (let rx = x + 39; rx <= x + 115; rx += 10) {
      pRect(ctx, rx, y + 9, 1, 1, '#64748b');
      pRect(ctx, rx, y + 48, 1, 1, '#64748b');
    }
    pBox(ctx, x + 44, y + 13, 44, 5, '#090d14', '#475569');
    for (let gx = x + 48; gx <= x + 84; gx += 6) pRect(ctx, gx, y + 13, 2, 5, '#64748b');
    pBox(ctx, x + 98, y + 12, 20, 38, '#243240', '#090d14');
    pRect(ctx, x + 108, y + 12, 1, 38, '#090d14');
    pRect(ctx, x + 104, y + 28, 9, 3, '#94a3b8');

    const flash = Math.floor(t / 10) % 2 === 0;
    pBox(ctx, x + 56, y, 14, 6, flash ? '#ff0055' : '#00bbf9', '#111');
    pBox(ctx, x + 22, y + 8, 8, 6, '#475569', '#111');

    [x + 16, x + 56, x + 98].forEach(wx => {
      pBox(ctx, wx - 2, y + 44, 18, 12, '#0f172a', '#000');
      pBox(ctx, wx, y + 46, 14, 14, '#111', '#475569');
      pRect(ctx, wx + 4, y + 50, 6, 6, '#64748b');
    });
  }

  // 1984 封閉鋼板囚車內部視角
  function drawPrisonTruckInterior(ctx, t) {
    const shakeY = Math.round(Math.sin(t * 0.25) * 1);
    ctx.save();
    ctx.translate(0, shakeY * S);

    pRect(ctx, 0, 0, 320, 190, '#161b22');
    pRect(ctx, 0, 0, 320, 24, '#0d1117');
    for (let vx = 18; vx < 310; vx += 46) {
      pRect(ctx, vx, 24, 4, 108, '#21262d');
      pRect(ctx, vx + 1, 30, 2, 2, '#484f58');
      pRect(ctx, vx + 1, 90, 2, 2, '#484f58');
    }

    const lampSway = Math.round(Math.sin(t * 0.08) * 2);
    pBox(ctx, 152 + lampSway, 24, 16, 8, '#ffd166', '#484f58');
    pCone(ctx, 160 + lampSway, 32, 160 + lampSway, 136, 140, 'rgba(255, 209, 102, 0.08)');

    pBox(ctx, 44, 34, 52, 8, '#90e0ef', '#30363d');
    for (let gx = 48; gx <= 92; gx += 6) pRect(ctx, gx, 34, 2, 8, '#161b22');
    pBox(ctx, 224, 34, 52, 8, '#90e0ef', '#30363d');
    for (let gx = 228; gx <= 272; gx += 6) pRect(ctx, gx, 34, 2, 8, '#161b22');

    pBox(ctx, 128, 38, 64, 94, '#090c10', '#30363d');
    drawSpritePerson(ctx, { x: 162, y: 128, hair: '#0b0d10', coat: '#161b22', coatShade: '#0d1117', holding: 'rifle', frame: t });
    for (let bx = 134; bx <= 186; bx += 8) pRect(ctx, bx, 38, 2, 94, '#484f58');
    pRect(ctx, 128, 78, 64, 3, '#484f58');

    pBox(ctx, 16, 106, 106, 6, '#30363d', '#0d1117');
    pRect(ctx, 32, 112, 4, 20, '#21262d');
    pRect(ctx, 96, 112, 4, 20, '#21262d');
    pBox(ctx, 198, 106, 106, 6, '#30363d', '#0d1117');
    pRect(ctx, 218, 112, 4, 20, '#21262d');
    pRect(ctx, 282, 112, 4, 20, '#21262d');

    pRect(ctx, 0, 132, 320, 58, '#0d1117');
    for (let fx = 12; fx < 310; fx += 24) pRect(ctx, fx, 146, 8, 2, '#21262d');
    ctx.restore();
  }

  // 1984 綠皮慢車車廂
  function draw1984PassengerTrain(ctx, t, skyCol, farCol, midCol, isSunny = false) {
    pRect(ctx, 0, 22, 320, 74, skyCol);
    if (isSunny) {
      pRect(ctx, 252, 30, 16, 16, '#fff3b0');
      pRect(ctx, 249, 27, 22, 22, 'rgba(255, 243, 176, 0.25)');
    }
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 52 - t * 0.35) % 380 + 380) % 380 - 30;
      const bh = 22 + (i % 3) * 11;
      pRect(ctx, bx, 96 - bh, 42, bh, farCol);
    }
    const poleX = 320 - ((t * 2.4) % 380);
    pRect(ctx, poleX, 22, 4, 74, midCol);
    pRect(ctx, poleX - 7, 32, 18, 2, midCol);
    pRect(ctx, 0, 88, 320, 8, midCol);

    pRect(ctx, 0, 0, 320, 24, '#3d362e');
    pRect(ctx, 0, 22, 320, 3, '#221e19');
    pRect(ctx, 24, 15, 72, 2, '#8d6e63');
    pBox(ctx, 42, 8, 22, 7, '#582f0e', '#111');
    pRect(ctx, 220, 15, 72, 2, '#8d6e63');
    pBox(ctx, 240, 9, 18, 6, '#6c584c', '#111');

    pRect(ctx, 0, 24, 18, 72, '#544b40');
    pRect(ctx, 102, 24, 26, 72, '#544b40');
    pRect(ctx, 216, 24, 24, 72, '#544b40');
    pRect(ctx, 302, 24, 18, 72, '#544b40');

    pBox(ctx, 108, 36, 14, 18, '#e8e2d0', '#2b2620');
    pRect(ctx, 112, 40, 6, 6, '#e63946');

    pRect(ctx, 16, 28, 288, 2, '#9e9e9e');
    for (let rx = 36; rx <= 284; rx += 38) {
      const sway = Math.round(Math.sin(t * 0.06 + rx) * 2);
      pRect(ctx, rx, 30, 2, 6, '#757575');
      pBox(ctx, rx - 2 + sway, 36, 6, 6, 'transparent', '#dcdcdc');
    }

    pRect(ctx, 0, 96, 320, 26, '#36322f');
    pRect(ctx, 0, 122, 320, 68, '#4d4843');
    if (isSunny) {
      const shift = Math.round(Math.sin(t * 0.015) * 8);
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
      pWindowSnow(ctx, t, 26, 20, 108, 68, 24);
    }
    pRect(ctx, 79, 20, 3, 68, '#2b3330');
    pRect(ctx, 26, 53, 108, 3, '#2b3330');

    pBox(ctx, 16, 110, 288, 56, '#332922', '#1a1410');
    pBox(ctx, 172, 58, 72, 52, '#434a46', '#1e2220');
    const scrCol = alertMode ? (Math.floor(t / 8) % 2 === 0 ? '#800f2f' : '#d90429') : '#062612';
    pRect(ctx, 179, 64, 58, 36, scrCol);
    pRect(ctx, 168, 110, 80, 14, alertMode ? 'rgba(217, 4, 41, 0.25)' : 'rgba(56, 176, 0, 0.18)');
    pRect(ctx, 184, 70, 36, 2, alertMode ? '#fff' : '#38b000');
    pRect(ctx, 184, 77, 46, 2, alertMode ? '#ffd166' : '#70e000');
    pRect(ctx, 184, 84, 28, 2, alertMode ? '#fff' : '#38b000');
    pBox(ctx, 178, 112, 56, 6, '#6c757d', '#111');
    pBox(ctx, 132, 100, 24, 10, '#e8e2d0', '#333');
    pBox(ctx, 252, 98, 10, 12, '#d90429', '#111');
    pBox(ctx, 270, 96, 16, 14, '#212529', '#000');
    pRect(ctx, 275, 101, 6, 6, '#e9ecef');
  }

  function pWindowSnow(ctx, t, gx, gy, gw, gh, count = 20) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx * S, gy * S, gw * S, gh * S);
    ctx.clip();
    ctx.fillStyle = '#e0fbfc';
    for (let i = 0; i < count; i++) {
      const sx = gx + (((i * 23 - t * 0.35 + Math.sin(t * 0.04 + i) * 3) % gw + gw) % gw);
      const sy = gy + (((i * 17 + t * 0.52) % gh + gh) % gh);
      ctx.fillRect(Math.round(sx) * S, Math.round(sy) * S, S, S);
    }
    // 窗角結霜冰晶細節
    ctx.fillStyle = 'rgba(202, 240, 248, 0.45)';
    ctx.fillRect(gx * S, gy * S, 6 * S, 2 * S);
    ctx.fillRect(gx * S, (gy + 2) * S, 3 * S, 2 * S);
    ctx.fillRect((gx + gw - 6) * S, (gy + gh - 2) * S, 6 * S, 2 * S);
    ctx.restore();
  }

  function drawHome404B1984(ctx, t, warmFire = true, snowOutside = true) {
    // 牆面木板與壁紙紋理
    pRect(ctx, 0, 0, 320, 190, '#1a1412');
    for (let wy = 16; wy < 122; wy += 16) pRect(ctx, 0, wy, 320, 1, '#241c18');
    // 牆上舊相框與層架細節
    pBox(ctx, 134, 30, 26, 20, '#2b211c', '#4a3b32');
    pRect(ctx, 138, 34, 18, 12, '#3d312a');
    pBox(ctx, 130, 62, 44, 3, '#4a3b32', '#1a120e');
    pBox(ctx, 136, 54, 7, 8, '#6d597a', '#111');
    pBox(ctx, 146, 56, 10, 6, '#8d6e63', '#111');

    // 窗框與嚴格裁切的窗外飄雪（絕不再飄進室內）
    pBox(ctx, 32, 22, 76, 62, snowOutside ? '#0d2133' : '#8ecae6', '#4a3b32');
    if (snowOutside) {
      pWindowSnow(ctx, t, 32, 22, 76, 62, 22);
    } else {
      pRect(ctx, 88, 28, 12, 12, '#fff3b0');
    }
    pRect(ctx, 69, 22, 3, 62, '#4a3b32');
    pRect(ctx, 32, 52, 76, 3, '#4a3b32');
    // 窗台藥瓶與枯枝
    pBox(ctx, 38, 74, 8, 10, '#a8dadc', '#2b3330');
    pRect(ctx, 41, 66, 2, 10, '#582f0e');

    // 磚砌壁爐（支援三種狀態：true 旺火 / 'embers' 見底微弱餘燼 / false 熄滅冷灰）
    pBox(ctx, 208, 48, 72, 74, '#4a352b', '#221712');
    pRect(ctx, 212, 52, 64, 2, '#63473a');
    pRect(ctx, 224, 76, 40, 46, '#120d0b');
    if (warmFire === 'embers') {
      const dimFlk = Math.floor(t / 14) % 2;
      pRect(ctx, 232, 117, 24, 4, '#3d2c24');
      pRect(ctx, 237, 116 - dimFlk, 12, 3 + dimFlk, '#9e2a2b');
      pRect(ctx, 241, 117, 5, 2, '#e07a5f');
      pRect(ctx, 218, 122, 52, 10, 'rgba(158, 42, 43, 0.12)');
    } else if (warmFire) {
      const flk = Math.floor(t / 6) % 3;
      pRect(ctx, 230, 96 - flk * 2, 28, 26 + flk * 2, '#f77f00');
      pRect(ctx, 236, 103 - flk, 16, 19 + flk, '#fcbf49');
      pRect(ctx, 192, 122, 104, 24, 'rgba(247, 127, 0, 0.16)');
    } else {
      pRect(ctx, 228, 116, 32, 6, '#555');
    }

    // 木地板與接縫紋理
    pRect(ctx, 0, 122, 320, 68, '#291f19');
    for (let fy = 136; fy < 190; fy += 16) pRect(ctx, 0, fy, 320, 1, '#1e1612');
    pBox(ctx, 88, 96, 76, 26, '#583e2e', '#261a12');
  }

  // -----------------------------------------------------------------------
  // 四、開頭 6 幕原生 640x380 氛圍電影渲染
  // -----------------------------------------------------------------------
  renderCutsceneCanvas = function() {
    const canvas = document.getElementById('cutscene-canvas');
    if (!canvas || document.getElementById('intro-stage-cutscene').classList.contains('hidden')) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (!state.cutscene.paused) {
      state.cutscene.tick++;
      if (state.cutscene.tick % 560 === 0 && state.cutscene.act < 5) {
        state.cutscene.act++;
        updateCutsceneUI();
      }
    }

    const t = state.cutscene.tick;
    const act = Math.max(0, Math.min(5, state.cutscene.act || 0));

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (act === 0) {
      // ACT I: 1984 寒冬高牆與探照燈剪影（無人物，純粹世界觀壓迫感）
      pSky(ctx, ['#060a12', '#0e1726', '#18263d']);
      pBox(ctx, 214, 22, 46, 106, '#1b263b', '#090d14');
      pBox(ctx, 206, 16, 62, 12, '#2b3a4a', '#090d14');
      pRect(ctx, 231, 19, 12, 5, '#ff4d4d');
      pCone(ctx, 237, 22, 110 + Math.sin(t * 0.02) * 70, 130, 74, 'rgba(255, 248, 200, 0.16)');
      pBox(ctx, 28, 54, 112, 74, '#161b26', '#090d14');
      pBox(ctx, 42, 68, 84, 20, '#800f2f', '#ffd166');
      pRect(ctx, 50, 75, 68, 2, '#ffd166');
      pRect(ctx, 58, 81, 52, 2, '#f8f9fa');
      pRect(ctx, 0, 128, 320, 62, '#cad2c5');
      for (let fx = 10; fx < 310; fx += 18) pRect(ctx, fx, 116, 2, 12, '#475569');
      pRect(ctx, 0, 119, 320, 2, '#64748b');
      pParticles(ctx, t, 52, '#ffffff', -1.1, 0.9, 1);
    } else if (act === 1) {
      // ACT II: 《晨星報》查封夜，輪轉機捲紙軸特寫 + 林默背影回望火光
      pSky(ctx, ['#0b0e14', '#161b26', '#212838']);
      pRect(ctx, 0, 126, 320, 64, '#1b1f26');
      pBox(ctx, 22, 32, 126, 94, '#2b303a', '#111');
      pBox(ctx, 40, 52, 76, 58, '#495057', '#1a1d24');
      pBox(ctx, 48, 60, 20, 20, '#f8f9fa', '#333');
      pRect(ctx, 56, 68, 4, 4, '#111');
      pRect(ctx, 50, 74, 62, 8, '#ffd166');
      pRect(ctx, 54, 76, 54, 3, '#d90429');
      const flk = Math.floor(t / 6) % 2;
      pRect(ctx, 88, 92 - flk * 3, 22, 18 + flk * 3, '#f77f00');
      pRect(ctx, 156, 122, 10, 4, '#e8e2d0');
      pParticles(ctx, t, 20, '#f8f9fa', 0.7, -0.35, 2, 125);
      drawSpritePerson(ctx, { x: 204, y: 128, coat: '#3c4f3d', pose: 'stand', facing: -1, frame: t });
    } else if (act === 2) {
      // ACT III: 國宅 404B，小語抱著舊布偶輕咳、桌上藥瓶與紅字催租單
      drawHome404B1984(ctx, t, 'embers', true);
      pBox(ctx, 112, 88, 8, 8, '#4cc9f0', '#111');
      pBox(ctx, 128, 92, 16, 4, '#ff4d4d', '#111');
      drawSpritePerson(ctx, { x: 66, y: 118, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
      drawSpritePerson(ctx, { x: 174, y: 122, hair: '#5c4033', coat: '#e6ccb2', scarf: '#f28482', pose: 'crouch', holding: 'doll', coughing: true, frame: t });
    } else if (act === 3) {
      // ACT IV: 審訊室與電子腳鐐特寫
      pSky(ctx, ['#14181d', '#1e242b', '#283038']);
      pRect(ctx, 0, 126, 320, 64, '#1b2026');
      pBox(ctx, 76, 98, 168, 28, '#3d444d', '#111');
      pBox(ctx, 146, 92, 26, 6, '#f8f9fa', '#111');
      pBox(ctx, 122, 94, 14, 4, '#90e0ef', '#111');
      drawSpritePerson(ctx, { x: 112, y: 126, hair: '#adb5bd', coat: '#2b2d42', frame: t });
      drawSpritePerson(ctx, { x: 204, y: 126, coat: '#3c4f3d', hasShackle: true, facing: -1, frame: t });
      pBox(ctx, 236, 134, 68, 38, '#0b1318', '#ff4d4d');
      pRect(ctx, 244, 154, 52, 8, '#495057');
      pRect(ctx, 262, 152, 16, 12, '#ff9f1c');
      pRect(ctx, 267, 155, 6, 6, Math.floor(t / 12) % 2 === 0 ? '#ff0055' : '#66e0ff');
    } else if (act === 4) {
      // ACT V: 404 號終端機與紅章特寫（無人物，營造螢幕反光沉浸感）
      drawWorkstation1984(ctx, t, false, false);
      pRect(ctx, 184, 91, 42, 2, '#00f5d4');
    } else {
      // ACT VI: 雪夜跨河橋上佇立背影（沉穩站立，無快速踏步）
      pSky(ctx, ['#070d17', '#0f1c2e', '#1a2d47']);
      pBox(ctx, 218, 20, 44, 108, '#1b263b', '#090d14');
      pBox(ctx, 210, 14, 60, 12, '#2b3a4a', '#090d14');
      pRect(ctx, 234, 17, 12, 5, '#ff4d4d');
      pCone(ctx, 240, 20, 110 + Math.sin(t * 0.025) * 65, 130, 68, 'rgba(255, 248, 200, 0.17)');
      pRect(ctx, 0, 128, 320, 62, '#cad2c5');
      pRect(ctx, 0, 124, 320, 4, '#4a4e69');
      drawSpritePerson(ctx, { x: 118, y: 128, coat: '#3c4f3d', scarf: '#6c757d', pose: 'stand', hasShackle: true, frame: t });
      pParticles(ctx, t, 48, '#ffffff', -1.2, 0.95, 1);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / VI', 'ACT II / VI', 'ACT III / VI', 'ACT IV / VI', 'ACT V / VI', 'ACT VI / VI'][act];
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // 1984 ARCHIVE REEL — #NA-404-771`, 14, 16);
    ctx.fillStyle = '#a8dadc';
    ctx.fillText(INTRO_ACTS_6[act].title, 14, h - 9);
    ctx.restore();
  };

  // -----------------------------------------------------------------------
  // 五、結局三幕 + 第四幕專屬 THE END 終章落款渲染
  // -----------------------------------------------------------------------
  function drawEndingFinaleCard(ctx, key, t) {
    const cfg = (ENDINGS_V630[key] || ENDINGS_V630.winter_survivor).theEnd;
    const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};

    pRect(ctx, 0, 0, 320, 190, cfg.bg);

    if (cfg.particle === 'snow') {
      pParticles(ctx, t, 42, 'rgba(220, 238, 251, 0.55)', -0.6, 0.7, 1);
    } else if (cfg.particle === 'embers') {
      pParticles(ctx, t, 38, 'rgba(255, 183, 3, 0.72)', 0.25, -0.7, 1);
    } else if (cfg.particle === 'flyers') {
      pParticles(ctx, t, 30, 'rgba(248, 249, 250, 0.65)', 0.35, 0.55, 2);
    } else if (cfg.particle === 'aurora') {
      for (let ax = 0; ax < 320; ax += 6) {
        const wv = Math.sin(ax * 0.04 + t * 0.03) * 14;
        pRect(ctx, ax, 24 + wv, 6, 26, ax % 12 === 0 ? 'rgba(82, 183, 136, 0.35)' : 'rgba(181, 23, 158, 0.28)');
      }
    } else if (cfg.particle === 'sun') {
      pParticles(ctx, t, 30, 'rgba(255, 243, 176, 0.48)', 0.15, -0.25, 1);
    } else {
      for (let gx = 16; gx < 320; gx += 24) pRect(ctx, gx, 20, 1, 150, 'rgba(255,255,255,0.05)');
      for (let gy = 20; gy < 170; gy += 24) pRect(ctx, 16, gy, 288, 1, 'rgba(255,255,255,0.05)');
    }

    pBox(ctx, 26, 26, 268, 138, 'rgba(0, 0, 0, 0.44)', cfg.accent);
    pBox(ctx, 30, 30, 260, 130, 'transparent', 'rgba(255, 255, 255, 0.18)');

    ctx.save();
    const cx = (ctx.canvas ? ctx.canvas.width : 640) / 2;
    const cy = (ctx.canvas ? ctx.canvas.height : 380) / 2;
    const sc = (ctx.canvas ? ctx.canvas.width : 640) / 640;
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.font = 'bold 52px Courier New';
    ctx.fillText('THE END', 4, -22);
    ctx.fillStyle = cfg.textCol;
    ctx.fillText('THE END', 0, -26);

    ctx.fillStyle = cfg.accent;
    ctx.fillRect(-180, -4, 360, 3);

    ctx.fillStyle = cfg.accent;
    ctx.font = 'bold 15px Courier New';
    ctx.fillText(cfg.sub, 0, 26);

    ctx.fillStyle = '#e8e2d0';
    ctx.font = 'bold 16px Courier New';
    ctx.fillText(data.title || '', 0, 56);

    ctx.translate(168, 86);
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
    const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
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
        pSky(ctx, ['#090d16', '#141c2b', '#1f293d']);
        pRect(ctx, 0, 128, 320, 62, '#cad2c5');
        pBox(ctx, 18, 24, 84, 104, '#2b303a', '#111');
        pRect(ctx, 38, 48, 18, 24, '#ff4d4d');
        drawArmoredPrisonTruckExterior(ctx, 178, 70, t);
        drawSpritePerson(ctx, { x: 112, y: 128, hair: '#4a4e69', coat: '#6d597a', frame: t });
        pRect(ctx, 134, 134, 5, 4, '#e63946');
        drawSpritePerson(ctx, { x: 146, y: 128, coat: '#3c4f3d', hasShackle: true, frame: t });
        drawSpritePerson(ctx, { x: 164, y: 128, hair: '#111', coat: '#1b263b', holding: 'rifle', frame: t });
        pParticles(ctx, t, 42, '#ffffff', -1.0, 0.9, 1);
      } else if (act === 1) {
        drawPrisonTruckInterior(ctx, t);
        drawSpritePerson(ctx, { x: 46, y: 106, coat: '#415a77', pose: 'cuffed_sit', frame: t });
        drawSpritePerson(ctx, { x: 84, y: 106, coat: '#3c4f3d', pose: 'cuffed_sit', frame: t });
        drawSpritePerson(ctx, { x: 234, y: 106, coat: '#2b3a4a', pose: 'cuffed_sit', facing: -1, frame: t });
        drawSpritePerson(ctx, { x: 272, y: 106, coat: '#334155', pose: 'cuffed_sit', facing: -1, frame: t });
      } else {
        pSky(ctx, ['#101620', '#1c2533', '#293547']);
        pRect(ctx, 0, 122, 320, 68, '#8da9c4');
        pRect(ctx, 0, 122, 320, 3, '#334155');
        pBox(ctx, 236, 22, 22, 100, '#0d131a', '#05070a');
        pBox(ctx, 228, 16, 38, 10, '#1b263b', '#05070a');
        pCone(ctx, 247, 22, 130 + Math.sin(t * 0.02) * 70, 126, 75, 'rgba(255, 248, 200, 0.18)');
        drawSpritePerson(ctx, { x: 96, y: 122, coat: '#4a5568', pose: 'stand', hasShackle: true, frame: t });
        pBox(ctx, 114, 102, 34, 18, '#2d3748', '#111');
        pRect(ctx, 116, 99, 30, 4, '#0f172a');
        pBox(ctx, 118, 118, 8, 8, '#111', '#555');
        pBox(ctx, 136, 118, 8, 8, '#111', '#555');
        pParticles(ctx, t, 58, '#f0f4f8', -1.5, 1.0, 1);
      }
    } else if (key === 'family_perished') {
      if (act === 0) {
        drawHome404B1984(ctx, t, false, true);
        pBox(ctx, 114, 90, 18, 5, '#e8e2d0', '#333');
        pBox(ctx, 138, 126, 7, 7, '#d4a373', '#3d2c24');
        pRect(ctx, 140, 128, 2, 2, '#e63946');
        pParticles(ctx, t, 32, '#cfe8f3', -0.6, 0.7, 1);
      } else if (act === 1) {
        pSky(ctx, ['#070c14', '#0e1726', '#162338']);
        pRect(ctx, 0, 128, 320, 62, '#cad2c5');
        pRect(ctx, 76, 36, 4, 92, '#4a4e69');
        pRect(ctx, 71, 32, 14, 6, '#ffd166');
        pCone(ctx, 78, 38, 78, 130, 64, 'rgba(255, 209, 102, 0.16)');
        drawSpritePerson(ctx, { x: 148, y: 128, coat: '#2f3e46', scarf: '#6c757d', pose: 'stand', frame: t });
        pBox(ctx, 162, 123, 8, 6, '#d4a373', '#111');
        pRect(ctx, 172, 126, 4, 3, '#4cc9f0');
        pParticles(ctx, t, 44, '#ffffff', -0.7, 0.9, 1);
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
        pParticles(ctx, t, 26, '#ffd166', 0.25, -0.8, 1);
      } else if (act === 1) {
        pSky(ctx, ['#1d1e2c', '#3d2c3e', '#7f4f24']);
        pRect(ctx, 0, 126, 320, 64, '#343a40');
        pBox(ctx, 24, 34, 66, 92, '#1d202f', '#0b0d10');
        pBox(ctx, 230, 42, 68, 84, '#1d202f', '#0b0d10');
        pRect(ctx, 138, 118, 44, 8, '#6c757d');
        drawSpritePerson(ctx, { x: 108, y: 126, coat: '#457b9d', holding: 'flag', pose: 'stand', frame: t });
        drawSpritePerson(ctx, { x: 196, y: 126, coat: '#3c4f3d', pose: 'stand', frame: t });
        if (hasRebel) pBox(ctx, 116, 78, 18, 10, '#e63946', '#ffd166');
        pParticles(ctx, t, 32, '#ff9f1c', 0.4, -0.85, 1);
      } else {
        pSky(ctx, ['#62b6cb', '#bee9e8', '#cae9ff']);
        pRect(ctx, 256, 24, 18, 18, '#ffb703');
        pRect(ctx, 0, 128, 320, 62, '#80b918');
        drawSpritePerson(ctx, { x: 118, y: 128, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawSpritePerson(ctx, {
          x: 154,
          y: 128,
          hair: '#5c4033',
          coat: '#f28482',
          pose: 'stand',
          holding: sisHealthy ? null : 'doll',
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
        pParticles(ctx, t, 28, '#ffbe0b', 0.5, -0.95, 1);
      } else if (act === 1) {
        pSky(ctx, ['#0d0a0f', '#1c1520', '#2d1e2f']);
        pRect(ctx, 0, 128, 320, 62, '#211d24');
        drawSpritePerson(ctx, { x: 84, y: 128, coat: '#4a4e69', holding: 'lamp', frame: t });
        drawSpritePerson(ctx, { x: 148, y: 128, coat: '#6d597a', holding: 'flag', frame: t });
        drawSpritePerson(ctx, { x: 212, y: 128, coat: '#3d405b', holding: 'lamp', frame: t });
        pParticles(ctx, t, 46, '#f8f9fa', 0.35, 0.6, 2);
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
        pBox(ctx, 44, 68, 232, 50, '#2b2d42', '#0b0d10');
        pBox(ctx, 78, 44, 48, 24, '#415a77', '#0b0d10');
        pBox(ctx, 92, 32, 12, 12, '#111', '#475569');
        pParticles(ctx, t, 14, 'rgba(100, 116, 139, 0.55)', -1.0, -0.5, 3, 40);
        drawSpritePerson(ctx, { x: 168, y: 68, coat: '#3c4f3d', frame: t });
        drawSpritePerson(ctx, { x: 192, y: 68, hair: '#4a4e69', coat: '#6d597a', frame: t });
        drawSpritePerson(ctx, { x: 214, y: 72, hair: '#5c4033', coat: '#f28482', scale: 0.85, frame: t });
        pParticles(ctx, t, 40, '#e0fbfc', -1.4, 0.85, 1);
      } else {
        pSky(ctx, ['#48cae4', '#90e0ef', '#caf0f8']);
        pRect(ctx, 252, 22, 18, 18, '#ffd166');
        pRect(ctx, 0, 126, 320, 64, '#52b788');
        pBox(ctx, 28, 46, 98, 80, '#f8f9fa', '#adb5bd');
        pBox(ctx, 22, 38, 110, 10, '#e76f51', '#9e2a2b');
        pRect(ctx, 144, 118, 8, 8, '#e63946');
        pRect(ctx, 164, 118, 8, 8, '#e63946');
        drawSpritePerson(ctx, { x: 194, y: 120, hair: '#4a4e69', coat: '#6d597a', pose: 'sit', frame: t });
        drawSpritePerson(ctx, { x: 238, y: 126, hair: '#5c4033', coat: '#f28482', pose: 'stand', holding: 'doll', scale: 0.88, frame: t });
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
        draw1984PassengerTrain(ctx, t, '#caf0f8', '#90e0ef', '#2d6a4f', true);
        drawSpritePerson(ctx, { x: 64, y: 102, coat: '#3c4f3d', pose: 'sit', holding: 'book', frame: t });
        drawSpritePerson(ctx, { x: 248, y: 102, hair: '#adb5bd', coat: '#6c584c', pose: 'sit', holding: 'newspaper', facing: -1, frame: t });
      } else {
        pSky(ctx, ['#04120e', '#081c15', '#0d2b20']);
        for (let ax = 0; ax < 320; ax += 6) {
          const wave = Math.sin(ax * 0.04 + t * 0.03) * 14;
          pRect(ctx, ax, 22 + wave, 6, 24, ax % 12 === 0 ? 'rgba(82, 183, 136, 0.55)' : 'rgba(181, 23, 158, 0.45)');
        }
        pRect(ctx, 0, 126, 320, 64, '#d8f3dc');
        pBox(ctx, 86, 72, 78, 54, '#582f0e', '#261406');
        pRect(ctx, 104, 88, 22, 16, '#ffd166');
        pRect(ctx, 110, 91, 8, 8, '#ffb703');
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
        pParticles(ctx, t, 42, '#ffffff', -1.1, 0.9, 1);
      } else if (act === 1) {
        pRect(ctx, 0, 0, 320, 190, '#3d2c24');
        pBox(ctx, 112, 28, 96, 72, '#caf0f8', '#221712');
        pParticles(ctx, t, 20, '#ffffff', -2.0, 0.45, 1, 100);
        pRect(ctx, 0, 122, 320, 68, '#2b1e16');
        pBox(ctx, 32, 106, 12, 16, '#ffd166', '#111');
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
        pBox(ctx, 124, 118, 12, 8, '#bc6c25', '#333');
        drawSpritePerson(ctx, { x: 192, y: 126, coat: '#0b090a', pose: 'stand', frame: t });
        if (hasBribe) pRect(ctx, 198, 104, 4, 2, '#ffd166');
      }
    } else {
      if (act === 0) {
        drawHome404B1984(ctx, t, true, true);
        pBox(ctx, 56, 114, 20, 6, '#4cc9f0', '#111');
        drawSpritePerson(ctx, { x: 112, y: 122, coat: '#3c4f3d', holding: 'letter', frame: t });
      } else if (act === 1) {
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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 26, w, 26);

    const roman = ['ACT I / III', 'ACT II / III', 'ACT III / III', 'FINALE // THE END'][act] || 'ACT I / III';
    ctx.fillStyle = data.stampColor || '#66ff99';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText(`${roman} // CRT-1984 ARCHIVE — ${data.docCode || '#NA-404-771'}`, 14, 16);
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
// v6.80 全流程敘事沉浸升級、12結局專屬指紋儀式、封包佇列防下滑與新手防漏看系統
// =========================================================================
(function initV640FullPolish() {
  // -----------------------------------------------------------------------
  // 1. 移除執勤頂部多餘裝飾列，釋放封包空間
  // -----------------------------------------------------------------------
  function purgeClutterStrips() {
    ['env-telemetry-strip', 'desk-props-strip'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
  }
  purgeClutterStrips();

  // -----------------------------------------------------------------------
  // 2. 封包防往下滑出視窗：限制同屏最多 3 張可見卡片，多餘封包進入緩衝佇列
  // -----------------------------------------------------------------------
  state.pendingPacketQueue = [];
  const _v630SpawnPacket = spawnPacket;
  spawnPacket = function(customTemplate = null, customStartY = null) {
    const streamEl = document.getElementById('stream-container');
    const containerH = (streamEl && streamEl.clientHeight) ? streamEl.clientHeight : 280;
    const maxVisible = containerH < 240 ? 2 : 3;

    if (!customTemplate && state.packets.length >= maxVisible) {
      return;
    }

    let lowestBottom = 0;
    state.packets.forEach(p => {
      const h = (p.el && p.el.offsetHeight) ? p.el.offsetHeight : 74;
      if (p.y + h > lowestBottom) lowestBottom = p.y + h;
    });

    if (customStartY === null && lowestBottom + 14 > containerH - 12) {
      if (customTemplate) {
        state.pendingPacketQueue.push(customTemplate);
      }
      return;
    }

    _v630SpawnPacket(customTemplate, customStartY);

    // 新手第1天首張封包無時間壓力微提示
    if (state.day === 1 && !state.isTutorial && !state._firstPacketHintShown && state.packets.length === 1) {
      state._firstPacketHintShown = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft || 0, 6.0);
      const bodyEl = document.getElementById('forensics-body');
      if (bodyEl) {
        bodyEl.innerHTML = `<div style="color:var(--crt-warn); font-weight:bold; line-height:1.5;">💡 【首封包操作提示】時間已暫時凍結！<br>無違規請按 <kbd>[Enter]</kbd> 或右滑放行；含今日禁詞請按 <kbd>[4]</kbd> 塗銷。</div>`;
      }
    }
  };

  const _v630MainLoop = mainGameLoop;
  mainGameLoop = function(now) {
    purgeClutterStrips();

    // 若佇列中有等待的劇情封包且畫面有空位，立即從底部平滑放出
    if (state.isShiftRunning && !state.isTutorial && state.pendingPacketQueue && state.pendingPacketQueue.length > 0) {
      const streamEl = document.getElementById('stream-container');
      const containerH = (streamEl && streamEl.clientHeight) ? streamEl.clientHeight : 280;
      let lowestBottom = 0;
      state.packets.forEach(p => {
        const h = (p.el && p.el.offsetHeight) ? p.el.offsetHeight : 74;
        if (p.y + h > lowestBottom) lowestBottom = p.y + h;
      });
      if (state.packets.length < 3 && lowestBottom + 14 <= containerH - 16) {
        const nextTpl = state.pendingPacketQueue.shift();
        _v630SpawnPacket(nextTpl, null);
      }
    }

    _v630MainLoop(now);

    // 低和諧度周邊紅光呼吸警戒
    const rootEl = document.getElementById('crt-monitor-root');
    if (rootEl) {
      rootEl.classList.toggle('low-harmony-pulse', state.isShiftRunning && !state.isTutorial && state.harmony <= 30);
    }
  };

  // 封包蓋章按壓視覺回饋
  const _v630RemovePacket = removePacket;
  removePacket = function(uid, incinerate = true) {
    const pkt = state.packets.find(p => p.uid === uid);
    if (pkt && pkt.el) {
      pkt.el.classList.add('stamp-pressed');
    }
    setTimeout(() => _v630RemovePacket(uid, incinerate), 55);
  };

  // -----------------------------------------------------------------------
  // 3. 新手防漏看三層導引 + 多週目直達大廳
  // -----------------------------------------------------------------------
  const TUT_SEEN_KEY = 'neo_autoria_tut_completed_v1';

  function refreshLobbyOnboardingState() {
    const tutDone = localStorage.getItem(TUT_SEEN_KEY) === '1';
    const tutBtn = document.getElementById('btn-start-tut-lobby');
    const startBtn = document.getElementById('btn-start-shift-lobby');
    if (tutBtn) {
      tutBtn.classList.toggle('tut-priority-glow', !tutDone);
      tutBtn.textContent = tutDone
        ? '🎓 重新啟動互動式實機教學（6 項核心操作）'
        : '🎓 【新手必讀・推薦】啟動 60 秒互動式實機教學';
    }
    if (startBtn) {
      startBtn.classList.toggle('crt-btn-solid', tutDone);
    }
  }

  const _v630SwitchStage = switchIntroStage;
  switchIntroStage = function(stageName) {
    _v630SwitchStage(stageName);
    if (stageName === 'intro-stage-lobby') {
      refreshLobbyOnboardingState();
    }
  };

  // 標記完成教學
  const _v630StartShift = startShift;
  startShift = function(dayNum = 1, isTut = false) {
    if (isTut) {
      localStorage.setItem(TUT_SEEN_KEY, '1');
    }
    state._firstPacketHintShown = false;
    _v630StartShift(dayNum, isTut);
    purgeClutterStrips();
  };

  // 攔截未完成教學者直接點擊「立即上崗」，彈出輕量崗前確認框
  const startLobbyBtn = document.getElementById('btn-start-shift-lobby');
  if (startLobbyBtn) {
    startLobbyBtn.addEventListener('click', (e) => {
      const tutDone = localStorage.getItem(TUT_SEEN_KEY) === '1';
      if (tutDone || state._bypassTutConfirm) {
        state._bypassTutConfirm = false;
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();

      if (document.getElementById('novice-guard-modal')) return;
      const modal = document.createElement('div');
      modal.id = 'novice-guard-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-window" style="max-width:390px; border:2px solid var(--crt-warn);">
          <div style="font-weight:bold; color:var(--crt-warn); border-bottom:1px dashed var(--crt-warn); padding-bottom:6px;">
            ⚠️ 崗前安全核備 // 首次執勤提醒
          </div>
          <div style="font-size:0.78rem; line-height:1.58;">
            偵測到您尚未進行過<strong>60 秒實機操作教學</strong>。404 號終端包含「禁詞塗銷、通稿竄改、戶籍核查與加密破譯」四項高壓指令，直接上崗容易因誤判導致和諧度歸零。
          </div>
          <div style="display:flex; flex-direction:column; gap:7px; margin-top:4px;">
            <button id="btn-guard-do-tut" class="crt-btn crt-btn-warn tut-priority-glow" style="padding:9px; font-weight:bold;">
              🎓 先進行 60 秒實機教學（強烈推薦）
            </button>
            <button id="btn-guard-skip-tut" class="crt-btn" style="padding:7px; font-size:0.74rem; opacity:0.86;">
              確定直接上崗（跳過教學）
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('btn-guard-do-tut').onclick = () => {
        modal.remove();
        localStorage.setItem(TUT_SEEN_KEY, '1');
        startShift(1, true);
      };
      document.getElementById('btn-guard-skip-tut').onclick = () => {
        modal.remove();
        localStorage.setItem(TUT_SEEN_KEY, '1');
        state._bypassTutConfirm = true;
        startLobbyBtn.click();
      };
    }, true);
  }

  // 多週目已解鎖過結局時，開機結束自動直達大廳免重複看片
  const btnBootNext = document.getElementById('btn-boot-next');
  if (btnBootNext) {
    btnBootNext.addEventListener('click', (e) => {
      if (state.unlockedEndings && state.unlockedEndings.length >= 1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        switchIntroStage('intro-stage-lobby');
        showToast('🪪 歡迎回來，林默。已為您直達終端大廳（右上角可隨時重看開頭影像）。');
      }
    }, true);
  }

  // -----------------------------------------------------------------------
  // 4. 全部 12 種結局專屬「指紋認證終局判決台」視覺儀式 + 柔化長按容差
  // -----------------------------------------------------------------------
  cancelBiometricHold = function() {
    if (!state.verdict.active || !state.verdict.isHolding) return;
    state.verdict.isHolding = false;
    if (state.verdict.holdProgress > 0 && state.verdict.holdProgress < 100) {
      // 平滑回退 35%，而非瞬間歸零，避免手機觸控微滑挫敗
      state.verdict.holdProgress = Math.max(0, state.verdict.holdProgress - 35);
      playTone(300, 0.08, 'sawtooth', 0.03);
      showToast('⚠️ 鋼印感應中斷，請按住直至 100% 完成簽署！', 'warn');
    }
    updateBiometricHoldVisuals();
  };

  renderVerdictRitualCanvas = function() {
    const canvas = document.getElementById('verdict-ritual-canvas');
    if (!canvas || !state.verdict.active) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const { primary, dim, danger } = getThemeColors();
    const key = state.verdict.endingKey || 'winter_survivor';
    const t = state.verdict.tick;
    const done = state.verdict.step1Done;
    const holdPct = state.verdict.holdProgress / 100;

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

    // 右側指紋生物辨識儀表（隨長按進度發光擴散）
    const fpX = w - 68;
    const fpY = h / 2;
    if (state.verdict.isHolding) {
      const pulseR = 14 + ((t * 1.5) % 34);
      ctx.strokeStyle = `rgba(255, 204, 0, ${1 - pulseR / 48})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fpX, fpY, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let r = 8; r <= 34; r += 6) {
      ctx.strokeStyle = holdPct > 0 ? '#ffcc00' : (done ? primary : dim);
      ctx.lineWidth = r === 34 ? 2.2 : 1.4;
      ctx.beginPath();
      const ang = (r % 12 === 0 ? 1 : -1) * t * 0.025;
      ctx.arc(fpX, fpY, r, ang, ang + Math.PI * 2 * (holdPct > 0 ? Math.max(0.25, holdPct) : 0.85));
      ctx.stroke();
    }
    if (state.verdict.isHolding) {
      const scanY = fpY - 34 + Math.abs(((t * 2.5) % 136) - 68);
      ctx.strokeStyle = danger;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(fpX - 38, scanY); ctx.lineTo(fpX + 38, scanY);
      ctx.stroke();
    }

    // 左側：12 種結局各自專屬的動態儀式圖騰
    const leftW = w - 135;
    ctx.font = 'bold 12px Courier New';

    if (key === 'harmony_zero') {
      ctx.strokeStyle = danger;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 38, leftW - 30, 52);
      for (let bx = 34; bx < leftW - 18; bx += 10) {
        ctx.fillStyle = (bx % 20 === 0) ? danger : '#ff9f1c';
        ctx.fillRect(bx, 48, (bx % 30 === 0) ? 5 : 2, 32);
      }
      ctx.fillStyle = danger;
      ctx.fillText('WARRANT #NA-404-771 // 礦區流放拘捕令鎖定', 22, 24);
    } else if (key === 'family_perished') {
      ctx.strokeStyle = done ? dim : '#7ea8be';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 22; x < leftW; x += 6) {
        const y = h / 2 + 10 + (done ? 0 : Math.sin((x + t * 2) * 0.1) * 1.5);
        x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#9ecae1';
      ctx.fillText('RESIDENCE 404B // 生命體徵監測訊號歸零', 22, 24);
    } else if (key === 'rebellion_victory') {
      const cx = leftW / 2, cy = h / 2 + 8;
      ctx.strokeStyle = done ? primary : danger;
      ctx.lineWidth = 4;
      if (!done) {
        ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = danger;
        ctx.fillText('LOCKED: #NA-404-771 電子拘束腳鐐', 22, 24);
      } else {
        const gap = 0.55 + Math.sin(t * 0.15) * 0.12;
        ctx.beginPath(); ctx.arc(cx - 6, cy, 26, gap, Math.PI * 2 - gap); ctx.stroke();
        ctx.fillStyle = '#ffcc00';
        for (let sp = 0; sp < 8; sp++) {
          const a = sp * 0.85 + t * 0.2;
          const d = 8 + ((t * 2 + sp * 7) % 24);
          ctx.fillRect(cx + 16 + Math.cos(a) * d, cy + Math.sin(a) * d, 2.5, 2.5);
        }
        ctx.fillStyle = primary;
        ctx.fillText('SHACKLE MELTED // 全城 12 廣播塔訊號點亮！', 22, 24);
      }
    } else if (key === 'truth_martyr') {
      ctx.strokeStyle = danger;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(24, 38, leftW - 30, 50);
      ctx.fillStyle = done ? 'rgba(51,255,102,0.18)' : 'rgba(255,59,59,0.22)';
      ctx.fillRect(28, 42, leftW - 38, 42);
      ctx.fillStyle = '#ffcc00';
      const cutX = 32 + ((t * 3.4) % (leftW - 46));
      for (let k = 0; k < 6; k++) ctx.fillRect(cutX + (Math.random() - 0.5) * 14, 40 + Math.random() * 22, 2.5, 2.5);
      ctx.fillStyle = done ? primary : danger;
      ctx.fillText('BROADCAST 180s // 防爆門遭切割・全頻段強制播送中', 22, 24);
    } else if (key === 'loyal_director') {
      for (let gx = 28; gx < leftW - 20; gx += 32) {
        for (let gy = 40; gy < 88; gy += 22) {
          ctx.strokeStyle = '#ffd166';
          ctx.strokeRect(gx, gy, 24, 16);
          ctx.fillStyle = ((gx + gy + Math.floor(t / 15)) % 2 === 0) ? 'rgba(255, 209, 102, 0.35)' : 'rgba(255,255,255,0.06)';
          ctx.fillRect(gx + 2, gy + 2, 20, 12);
        }
      }
      ctx.fillStyle = '#ffd166';
      ctx.fillText('DIRECTORATE // 全視之塔十二區監控網格鎖定', 22, 24);
    } else if (key === 'black_gold_tycoon') {
      for (let b = 0; b < 11; b++) {
        const bh = 12 + ((b * 9 + Math.floor(t * 0.45)) % 36);
        ctx.fillStyle = '#48cae4';
        ctx.fillRect(28 + b * 28, 90 - bh, 18, bh);
      }
      ctx.fillStyle = '#48cae4';
      ctx.fillText(`PORT 09 ESCAPE // 離岸資金 ₡${state.credits} 清算轉移`, 22, 24);
    } else if (key === 'double_agent_ghost') {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      for (let x = 24; x < leftW - 16; x += 8) {
        const y1 = h / 2 + 8 + Math.sin((x + t * 4) * 0.08) * 16;
        const y2 = h / 2 + 8 - Math.sin((x + t * 4) * 0.08) * 16;
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(x, y1, 3, 3);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x, y2, 3, 3);
      }
      ctx.fillStyle = '#00f5d4';
      ctx.fillText('GHOST PROTOCOL // 內務部與暗網雙重密鑰消磁中', 22, 24);
    } else if (key === 'silent_watchman') {
      ctx.strokeStyle = '#52b788';
      ctx.strokeRect(28, 38, 96, 52);
      ctx.strokeRect(128, 38, 96, 52);
      ctx.fillStyle = '#d8f3dc';
      ctx.fillText('0 WRONGFUL ARRESTS', 42, 68);
      ctx.fillStyle = '#52b788';
      ctx.fillText('ARCTIC STATION 07 // 零冤案紀錄簿封存', 22, 24);
    } else if (key === 'border_ferryman') {
      ctx.strokeStyle = '#66e0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, 76); ctx.lineTo(110, 76); ctx.lineTo(150, 48); ctx.lineTo(leftW - 20, 48);
      ctx.stroke();
      const dotX = 26 + ((t * 2.2) % (leftW - 46));
      const dotY = dotX < 110 ? 76 : (dotX < 150 ? 76 - (dotX - 110) * 0.7 : 48);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(dotX - 3, dotY - 3, 6, 6);
      ctx.fillStyle = '#66e0ff';
      ctx.fillText('UNDERGROUND CABLE // 界河地下管線撤離座標同步', 22, 24);
    } else if (key === 'young_hawk') {
      ctx.strokeStyle = '#ffd700';
      ctx.strokeRect(26, 38, leftW - 36, 52);
      ctx.fillStyle = '#ffd700';
      const sigW = Math.min(leftW - 64, 40 + ((t * 1.8) % (leftW - 80)));
      ctx.fillRect(42, 72, sigW, 3);
      ctx.fillText('SPECIAL PROMOTION // 純金鋼筆簽署晉升認罪書', 22, 24);
    } else if (key === 'southern_post') {
      ctx.strokeStyle = '#7dff9b';
      ctx.strokeRect(26, 38, leftW - 36, 52);
      ctx.fillStyle = '#7dff9b';
      ctx.fillText('TRAIN 08:40 -> NANXI SOUTH STATION [APPROVED]', 38, 68);
      ctx.fillText('NANXI POST OFFICE // 南溪鎮調職列車時刻核准', 22, 24);
    } else if (key === 'twin_stars_dawn') {
      // 雙星共振軌道與全頻段金色諧振波
      const cx = leftW / 2, cy = h / 2 + 4;
      const rOrbit = 34 + holdPct * 14;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, rOrbit, 0, Math.PI * 2); ctx.stroke();
      const ang = t * 0.06;
      const s1x = cx + Math.cos(ang) * rOrbit, s1y = cy + Math.sin(ang) * rOrbit * 0.6;
      const s2x = cx - Math.cos(ang) * rOrbit, s2y = cy - Math.sin(ang) * rOrbit * 0.6;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(s1x, s1y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#00f5d4';
      ctx.beginPath(); ctx.arc(s2x, s2y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.beginPath();
      for (let x = 22; x < leftW; x += 5) {
        const y = cy + Math.sin((x + t * 5) * 0.08) * (10 + holdPct * 16) * Math.cos(x * 0.03);
        if (x === 22) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('TWIN-STAR RESONANCE // 塔內外雙星頻段同步鎖定', 22, 24);
    } else {
      // winter_survivor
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

  // -----------------------------------------------------------------------
  // 5. 遊戲結束階段沉浸感升級：鋼印重砸動畫、陣營氛圍色調、四格核定摘要與一鍵分享
  // -----------------------------------------------------------------------
  const _v630TriggerEnding = triggerEnding;
  triggerEnding = function(key) {
    _v630TriggerEnding(key);
    const endScreen = document.getElementById('ending-screen');
    const sealEl = document.getElementById('ending-stamp-seal');

    if (endScreen) {
      endScreen.classList.remove('mood-rebel', 'mood-regime', 'mood-tragic', 'mood-hope');
      if (['rebellion_victory', 'truth_martyr', 'double_agent_ghost'].includes(key)) {
        endScreen.classList.add('mood-rebel');
      } else if (['loyal_director', 'young_hawk', 'harmony_zero'].includes(key)) {
        endScreen.classList.add('mood-regime');
      } else if (['family_perished'].includes(key)) {
        endScreen.classList.add('mood-tragic');
      } else {
        endScreen.classList.add('mood-hope');
      }
    }

    if (sealEl) {
      sealEl.classList.remove('stamp-slam-active');
      void sealEl.offsetWidth;
      sealEl.classList.add('stamp-slam-active');
      if (typeof playMechanicalStampSound === 'function') {
        setTimeout(() => playMechanicalStampSound(true), 120);
      }
    }

    // 在結局主文下方自動插入「本局檔案四格核定摘要」
    const bodyEl = document.getElementById('ending-body');
    if (bodyEl && !document.getElementById('ending-metrics-grid')) {
      const momHp = state.family ? state.family.momHealth : 80;
      const sisHp = state.family ? state.family.sisHealth : 80;
      const grid = document.createElement('div');
      grid.id = 'ending-metrics-grid';
      grid.style.cssText = 'display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin-top:8px; padding-top:8px; border-top:1px dashed currentColor; font-size:0.72rem;';
      grid.innerHTML = `
        <div>📊 最終和諧指數：<strong>${Math.round(state.harmony)}%</strong></div>
        <div>💰 結算聯邦幣：<strong>₡${state.credits}</strong></div>
        <div>🏠 家屬狀態：<strong>母 ${momHp}% / 妹 ${sisHp}%</strong></div>
        <div>⚖️ 審查紀錄：<strong>捕 ${state.totalArrestedAllDays || 0} / 放 ${state.moralAllowedCount || 0}</strong></div>
      `;
      bodyEl.appendChild(grid);
    }

    // 動態更新抉擇軌跡標題與實際天數紀錄（絕不出現第 1 天卻寫第 1~7 日）
    const actualEndDay = Math.max(1, state.day || 1);
    const tlHeading = document.getElementById('ending-timeline-heading');
    if (tlHeading) {
      tlHeading.textContent = actualEndDay === 1
        ? '📜 第 1 日關鍵抉擇軌跡'
        : `📜 第 1～${actualEndDay} 日關鍵抉擇軌跡`;
    }
    const timelineEl = document.getElementById('ending-timeline-list');
    if (timelineEl && (!state.decisionLog || state.decisionLog.length === 0)) {
      const spanText = actualEndDay === 1 ? '第 1 日執勤期間' : `第 1～${actualEndDay} 日執勤期間`;
      const autoLogs = [
        `${spanText}：累計放行良民 ${state.stats ? state.stats.safeAllowedCount : 0} 件、塗銷違禁 ${state.stats ? state.stats.purgedCount : 0} 件。`,
        state.totalBribesTaken > 0 ? `暗中收受了 ${state.totalBribesTaken} 筆體制外黑金酬謝。` : `${spanText}未收受任何黑金賄賂。`,
        `最終存檔編號 #NA-404-771 已於終端機永久封存。`
      ];
      timelineEl.innerHTML = autoLogs.map(item => `<div>• ${item}</div>`).join('');
    }
  };

  // -----------------------------------------------------------------------
  // 6. 夜間 404B 小窗天氣與小語剪紙星星細節連動
  // -----------------------------------------------------------------------
  const _v630NightWindow = renderNightWindowCanvas;
  renderNightWindowCanvas = function() {
    if (typeof _v630NightWindow === 'function') _v630NightWindow();
    const cvs = document.getElementById('night-window-canvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const w = cvs.width, h = cvs.height;
    if (state.family && state.family.coalBought && state.family.medsBought) {
      // 煤塊與噴霧皆備齊時，窗角貼上小語的金色剪紙星星
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(w - 18, 12, 6, 2);
      ctx.fillRect(w - 16, 10, 2, 6);
    } else if (state.family && !state.family.coalBought) {
      // 缺煤斷暖時，窗緣結出淡藍冰霜
      ctx.fillStyle = 'rgba(180, 235, 255, 0.55)';
      ctx.fillRect(5, 5, w - 10, 3);
      ctx.fillRect(5, h - 8, w - 10, 3);
    }
  };
})();


// =========================================================================
// v6.80 物資購買累計追蹤 & 開發者模式結局完整行為自動模擬器
// =========================================================================
(function initV650DevSimulatorAndFixes() {
  // 追蹤玩家實際購買過的物資次數，避免第 1 天未買物資卻出現「購回煤塊」結算文字
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (['btn-buy-coal', 'btn-buy-meds', 'btn-buy-meat'].includes(btn.id)) {
      state._totalSuppliesBought = (state._totalSuppliesBought || 0) + 1;
    }
  });

  // 覆寫 enterDevNightBeforeEnding：為全部 12 種結局自動模擬出完整、合理且具戲劇性的「七日每一項關鍵選擇紀錄」
  const _v640EnterDevEnding = enterDevNightBeforeEnding;
  enterDevNightBeforeEnding = function(endingKey) {
    _v640EnterDevEnding(endingKey);

    const extraPresets = {
      border_ferryman: { harmony: 52, rebel: 5, credits: 145, mom: 80, sis: 82, arrested: 1, moral: 3, bribes: 0 },
      young_hawk: { harmony: 92, rebel: 0, credits: 190, mom: 76, sis: 78, arrested: 6, moral: 0, bribes: 1 },
      southern_post: { harmony: 68, rebel: 1, credits: 135, mom: 84, sis: 86, arrested: 1, moral: 2, bribes: 0 },
      silent_watchman: { harmony: 66, rebel: 1, credits: 110, mom: 80, sis: 82, arrested: 0, moral: 4, bribes: 0 },
      truth_martyr: { harmony: 16, rebel: 6, credits: 65, mom: 72, sis: 74, arrested: 0, moral: 5, bribes: 0 }
    };
    const ep = extraPresets[endingKey];
    if (ep) {
      state.harmony = ep.harmony;
      state.stats.rebelSignalsSent = ep.rebel;
      state.credits = ep.credits;
      state.family.momHealth = ep.mom;
      state.family.sisHealth = ep.sis;
      state.totalArrestedAllDays = ep.arrested;
      state.moralAllowedCount = ep.moral;
      state.totalBribesTaken = ep.bribes;
    }

    const simulatedLogsByEnding = {
      harmony_zero: [
        '第 1 日：放行了舊城區工人訴苦的求救貼文（和諧 -4%）。',
        '第 2 日：高官視察期間漏刪兩條「麵包減半」異常雜訊，遭督察室記過。',
        '第 3 日：網開一面放行黑市氣喘藥商與地下聯絡暗號。',
        '第 4 日：連續放行罷工傳單，終端和諧指數跌破 0% 警戒紅線。'
      ],
      family_perished: [
        '第 1 日：薪資僅夠繳納國宅基礎配給費，未能購買取暖煤塊。',
        '第 2 日：拒絕了走私商人的黑金賄賂，堅持清白卻無力支付進口噴霧。',
        '第 3 日：寒潮夜裡國宅 404B 斷暖，母親風濕惡化、小語氣喘急發。',
        '第 4 日：醫療警報響起，因帳戶餘額不足錯過黃金搶救時間。'
      ],
      rebellion_victory: [
        '第 1 日：利用「竄改通稿」功能暗中植入第一枚《晨星報》藏頭暗碼。',
        '第 2 日：放行尋子老母親啟事，並為地下維修工老周掩護電纜頻段。',
        '第 4 日：將晚班省下的 ₡40 聯邦幣秘密轉帳資助「火花節點」起義軍。',
        '第 6 日：破譯並放行第一區權貴私吞救災糧的完整帳本底片。',
        '第 7 日：在最終廣播倒數中向全城 12 座轉播塔發送高頻過載脈衝，癱瘓內務部防火牆並燒毀腳鐐鎖定頻段！'
      ],
      truth_martyr: [
        '第 2 日：核查卷宗時發現工廠塌方掩蓋真相，選擇保留原始證詞放行。',
        '第 4 日：多次放行地下記者揭露黑幕的加密底片（起義信號累積達標）。',
        '第 6 日：冒著和諧度暴跌風險，將內務部秘檔轉發至平民公共頻道。',
        '第 7 日：在特警電焊切割防爆門的最後 180 秒內鎖死全頻段廣播！'
      ],
      loyal_director: [
        '第 1 日：精準塗銷全部 11 條違禁雜訊，首日即獲內務部全額績效獎金。',
        '第 2 日：高官視察期間零失誤，並主動檢舉 403 號工位同僚的私下牢騷。',
        '第 4 日：當場拒絕並舉報走私商人的黑金賄賂，獲頒銀質忠誠勳章。',
        '第 6 日：連續簽發 5 張通緝逮捕令，終端和諧度長期維持 95% 以上。',
        '第 7 日：通過最高忠誠度背調，獲晉升為中央監視塔總局副局長。'
      ],
      black_gold_tycoon: [
        '第 2 日：收下第 9 港口走私商的 ₡65 封口費，放行一批未檢驗貨櫃。',
        '第 3 日：為母親購齊頂級取暖煤塊與進口氣喘噴霧，國宅 404B 溫暖如春。',
        '第 5 日：利用職務之便替黑市商會抹除離岸資金流向紀錄，獲利 ₡120。',
        '第 7 日：帳戶累積超過 ₡260，透過黑市船長購得中立港偽造通行證。'
      ],
      double_agent_ghost: [
        '第 1 日：白天嚴格執行違禁詞塗銷，維持高和諧度麻痺督察室。',
        '第 3 日：暗中利用「藏頭暗碼」與「高官豁免權」雙向傳遞反抗軍密電。',
        '第 5 日：在內務部突擊審計中完美偽造日誌，同時保全了地下聯絡線。',
        '第 7 日：同時掌握最高權限密鑰與暗網後門，化身無影雙面幽靈。'
      ],
      silent_watchman: [
        '第 1 日：立下底線——絕不為賺取賞金而簽發任何一張無辜逮捕令。',
        '第 2 日：放行尋子老母親與飢餓家庭的求助訊息，寧可自掏腰包補貼扣薪。',
        '第 5 日：堅持在規則縫隙中庇護平民，累計七日保持「0 誤捕」紀錄。',
        '第 7 日：婉拒總局留任，申請調往極北第七氣象觀測站守望餘生。'
      ],
      winter_survivor: [
        '第 1 日：謹慎平衡塗銷與放行節奏，領取首日薪資購回取暖煤塊。',
        '第 3 日：在黑市折扣日為妹妹小語搶購到兩支進口氣喘噴霧。',
        '第 5 日：頂住高官視察壓力，未捲入激進起義也未濫捕無辜市民。',
        '第 7 日：一家三口平安撐過 1984 最嚴酷的臘月寒冬，迎來第八日清晨。'
      ],
      border_ferryman: [
        '第 2 日：在通訊流中識別出電信局維修工老周的暗號並予以放行。',
        '第 4 日：協助界河地下電纜掩護三批受迫害學者撤往邊境。',
        '第 6 日：婉拒內務部晉升調令，暗中準備全家撤離路線圖。',
        '第 7 日：在界河夜霧中切斷電子腳鐐訊號，於對岸開起一間舊無線電鋪。'
      ],
      young_hawk: [
        '第 1 日：以極高效率完成審查並主動追查戶籍 IP 矛盾，連捕兩名嫌犯。',
        '第 3 日：親手簽發對前《晨星報》排版同事的逮捕令，換取第一區配給券。',
        '第 5 日：對所有平民求助訊息一律鐵面塗銷，和諧度飆升至 92%。',
        '第 7 日：以純金鋼筆簽署《晨星報》主編認罪書，正式入住第一區高級公寓。'
      ],
      southern_post: [
        '第 2 日：在一次無傷大雅的詩歌散文放行中，展現出對文字的溫柔克制。',
        '第 4 日：細心照料母親風濕與小語氣喘，兩人健康度始終維持在 80% 以上。',
        '第 6 日：遞交遠離首都監視塔的基層郵電所平調申請。',
        '第 7 日：帶着母親與小語登上開往南方南溪鎮的早班列車，告別永冬。'
      ]
    };

    state.decisionLog = (simulatedLogsByEnding[endingKey] || simulatedLogsByEnding.winter_survivor).slice();
    state._totalSuppliesBought = (endingKey === 'family_perished') ? 0 : 4;
    state.stats.safeAllowedCount = 18;
    state.stats.purgedCount = 24;
    state.stats.rewrittenCount = (endingKey === 'rebellion_victory' || endingKey === 'double_agent_ghost') ? 6 : 2;
    state.stats.arrestedCount = state.totalArrestedAllDays;
  };
})();


// =========================================================================
// v6.80 開發者模式結局數據與抉擇軌跡強制同步鎖（防止結算覆寫模擬統計）
// =========================================================================
(function initV660DevSyncLock() {
  const _v650EnterDev = enterDevNightBeforeEnding;
  enterDevNightBeforeEnding = function(endingKey) {
    _v650EnterDev(endingKey);
    // 備份一份模擬快照，進入結局頁時強制還原，確保首尾對照表與抉擇軌跡 100% 一致
    state._devSimulatedSnapshot = {
      endingKey,
      day: state.day,
      harmony: state.harmony,
      credits: state.credits,
      momHealth: state.family.momHealth,
      sisHealth: state.family.sisHealth,
      totalArrestedAllDays: state.totalArrestedAllDays,
      moralAllowedCount: state.moralAllowedCount,
      totalBribesTaken: state.totalBribesTaken,
      stats: { ...state.stats },
      decisionLog: [...state.decisionLog]
    };
  };

  const _v650TriggerEnding = triggerEnding;
  triggerEnding = function(key) {
    if (state._devSimulatedSnapshot && state._devSimulatedSnapshot.endingKey === key) {
      const snap = state._devSimulatedSnapshot;
      state.day = snap.day;
      state.harmony = snap.harmony;
      state.credits = snap.credits;
      state.family.momHealth = snap.momHealth;
      state.family.sisHealth = snap.sisHealth;
      state.totalArrestedAllDays = snap.totalArrestedAllDays;
      state.moralAllowedCount = snap.moralAllowedCount;
      state.totalBribesTaken = snap.totalBribesTaken;
      state.stats = { ...snap.stats };
      state.decisionLog = [...snap.decisionLog];
    }
    _v650TriggerEnding(key);
  };
})();


// =========================================================================
// v6.80 起義值平衡重構、超額空投回饋、革命法庭專屬清算、家屬三線歸零分流
// =========================================================================
(function initV670NarrativeAndBalance() {
  // 1. 起義值門檻與資助成本重設
  if (typeof BALANCE_CONFIG !== 'undefined') {
    if (BALANCE_CONFIG.endings) {
      BALANCE_CONFIG.endings.rebellionMinSignals = 10;
      BALANCE_CONFIG.endings.doubleAgentMinSignals = 9;
      BALANCE_CONFIG.endings.martyrMinSignals = 7;
    }
    if (BALANCE_CONFIG.shop) {
      BALANCE_CONFIG.shop.rebelFundPrice = 40;
    }
  }

  // 第 5 夜老周接應門檻同步調整為 >= 4
  js_v670_checkZhou = function() {
    return (state.stats && state.stats.rebelSignalsSent >= 4) && ((state.arrestedRebelCount || 0) === 0);
  };

  // 2. 偵測家屬健康歸零時，精準記錄「誰先倒下」（mom / sis / both）
  function detectFamilyCause() {
    if (state._devFamilyCause) return state._devFamilyCause;
    const momZero = state.family.momHealth <= 0;
    const sisZero = state.family.sisHealth <= 0;
    if (momZero && !sisZero) return 'mom';
    if (sisZero && !momZero) return 'sis';
    if (momZero && sisZero) return 'both';
    // 若因 foodLevel 歸零觸發，則比較母親與小語哪一位健康較低
    if (state.family.momHealth < state.family.sisHealth) return 'mom';
    if (state.family.sisHealth < state.family.momHealth) return 'sis';
    return 'both';
  }

  const _v660EnterVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    if (endingKey === 'family_perished') {
      state._familyPerishedCause = detectFamilyCause();
    }

    // 超額起義支援度回饋（起義值 >= 12 空投醫療物資 +15%；>= 14 豁免 1 次誤捕反抗軍）
    if (state.day >= 7 && state.stats && state.stats.rebelSignalsSent >= 12 && !state._excessRebelBonusApplied) {
      state._excessRebelBonusApplied = true;
      state.family.momHealth = Math.min(100, state.family.momHealth + 15);
      state.family.sisHealth = Math.min(100, state.family.sisHealth + 15);
      recordKeyDecision(`起義聲望高漲（${state.stats.rebelSignalsSent} 點），地下醫療組深夜透過後巷向 404B 空投急需藥品與罐頭（家屬健康 +15%）！`);
      if (state.stats.rebelSignalsSent >= 14 && (state.arrestedRebelCount || 0) === 1) {
        state.arrestedRebelCount = 0;
        recordKeyDecision('地下情報處鑑於你後續送出的龐大起義火種，正式註銷了先前被迫抓捕 1 名聯絡員的污點記錄。');
      }
    }

    // 動態覆寫「地下革命法庭清算」的指紋判決台與結局文案
    if (state._isTribunalLiquidation && endingKey === 'harmony_zero') {
      if (typeof VERDICT_CONFIGS !== 'undefined' && VERDICT_CONFIGS.harmony_zero) {
        VERDICT_CONFIGS.harmony_zero = {
          sender: '發訊源：臨時革命軍事法庭 // 檔案室查獲逮捕令存根',
          channel: '[全城廣播・叛徒公開審判]',
          body: '工廠區的汽笛已經響起，但地下情報處從監視塔密室裡搜出了你親手簽發的逮捕令——上面清楚留著你對「晨星殘響」聯絡員的處決簽章。按下指紋，接受人民法庭的最終裁決。',
          meta: '罪名：雙重背叛罪 // 證物：#NA-404-771 簽署逮捕令存根',
          btnClass: 'crt-btn-danger',
          btnMain: '長按指紋感應：接受革命法庭審判',
          btnSub: '按住不放直至生物辨識掃描達 100%',
          hasStep1: false
        };
      }
      if (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA.harmony_zero) {
        ENDINGS_DATA.harmony_zero.archiveHeader = '🏁 終局存檔 I // REVOLUTIONARY TRIBUNAL';
        ENDINGS_DATA.harmony_zero.docCode = '🪪 檔案狀態 // #NA-404-771 [革命法庭清算]';
        ENDINGS_DATA.harmony_zero.title = '結局 I：【鐵幕清洗・革命法庭清算】';
        ENDINGS_DATA.harmony_zero.stamp = '【叛徒清算】';
        ENDINGS_DATA.harmony_zero.actTitles = [
          '第一幕：檔案室裡的紅章存根',
          '第二幕：紅袖章的押解',
          '第三幕：新紀元的第一座牢房'
        ];
        ENDINGS_DATA.harmony_zero.captions = [
          '起義軍衝進監視塔檔案室，從保險櫃裡翻出數張蓋著你個人印鑑的通緝逮捕令，起義指揮官臉上的笑容瞬間凝固。',
          '曾經與你並肩作戰的工人糾察隊沉默地替你戴上手銬，昔日你親手送進黑獄的同志家屬，在雪地兩旁冷冷注視著你走過廣場。',
          '窗外傳來慶祝自由的鐘聲與歡呼，而你被關進了曾經關押異議人士的地下單人牢房——自由降臨了這座城市，卻唯獨不屬於雙手沾血的背叛者。'
        ];
        ENDINGS_DATA.harmony_zero.body = '你確實替起義軍打開了城門，卻在黎明到來前倒在了自己親手簽發的逮捕令存根面前。臨時革命軍事法庭公開宣讀了你的雙重背叛罪狀——沒有人能一邊出賣同志換取賞金，一邊以解放者自居。';
        ENDINGS_DATA.harmony_zero.epilogueNotes = [
          { tag: '⛓️ 林默（#NA-404-771）', text: '被臨時革命法庭以「雙重背叛罪」判處二十年監禁，關押在原內務部地下拘留所，高牆外的自由鐘聲成了你餘生最刺耳的回響。' },
          { tag: '🏠 母親與妹妹小語', text: '臨時自治委員會並未株連家屬，仍依人道原則發放了基礎醫療配給，但母親每每提起你親手出賣同志的往事，總是長嘆一聲陷入沉默。' },
          { tag: '🚛 老周（電信局維修工）', text: '在法庭旁聽席上摘下帽子深深看了你一眼，最終沒有替你求情——他比誰都清楚那些被你親手送走年輕聯絡員的名字。' },
          { tag: '🧥 陳科長（內務部第三處）', text: '在隔壁牢房裡得知你也被起義軍關進大牢後，隔著鐵門發出一陣刺耳的冷笑：「看吧，無論哪一邊，都不會信任一個兩面三刀的叛徒。」' },
          { tag: '🖥️ 中央監視塔 404 號工位', text: '你的簽章連同那幾份逮捕令存根被陳列在「轉型正義警示展廳」裡，提醒著後人不要在黑暗中變成自己最痛恨的怪物。' }
        ];
      }
    }

    // 動態覆寫「無淚的齒輪（family_perished）」三線分流劇本（母親歸零 / 小語歸零 / 雙人歸零）
    if (endingKey === 'family_perished' && typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA.family_perished) {
      const cause = state._familyPerishedCause || 'both';
      if (cause === 'mom') {
        ENDINGS_DATA.family_perished.title = '結局 II：【無淚的齒輪・冰冷的針線籃】';
        ENDINGS_DATA.family_perished.actTitles = [
          '第一幕：結霜的針線籃',
          '第二幕：孤兒與託付',
          '第三幕：沉重的轉椅'
        ];
        ENDINGS_DATA.family_perished.captions = [
          '長期缺煤斷暖讓國宅 404B 室溫驟降，母親把僅有的厚毛毯全蓋在小語身上，自己在寒夜縫補時停止了呼吸，手裡還握著縫了一半的防寒手套。',
          '你趕回家中跪在床邊，鄰居王大姐含淚將嚇壞的小語摟進懷裡，低聲承諾會替你照看妹妹。',
          '為了賺取送小語去南方療養的最後一筆路費，你像沒有靈魂的齒輪般回到 404 號工位，機械地蓋下每一個紅章。'
        ];
        ENDINGS_DATA.family_perished.body = '你保住了妹妹的性命，卻沒能替母親買回足夠抵禦嚴冬的煤塊。她在最寒冷的深夜把最後一點體溫留給了小語，而你則在無盡的悔恨中把自己活成了一台只會蓋章的機器。';
        ENDINGS_DATA.family_perished.epilogueNotes = [
          { tag: '🕯️ 母親的針線籃', text: '母親在彌留前仍替小語縫好了左手的防寒毛線手套，右手的毛線針就靜靜擱在結霜的木桌上。' },
          { tag: '👧 妹妹小語與王大姐', text: '鄰居王大姐在 402B 騰出暖和的床位照顧失去母親的小語，小語每天傍晚都會趴在樓梯口等你下班。' },
          { tag: '👤 林默的餘生', text: '你拒絕了所有反抗軍的聯絡，每天準時走進監視塔領取薪水，只為了給小語存夠去南方療養院的車票。' },
          { tag: '📰 《晨星報》舊同仁', text: '地下印刷所的夥伴曾悄悄送來一筆撫卹金，卻被你原封不動退回，附言只有四個字：「別連累她。」' },
          { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查零失誤率成為了全塔第一，內務部為你頒發了「模範忠誠獎章」，而你把它隨手鎖進了最底層抽屜。' }
        ];
      } else if (cause === 'sis') {
        ENDINGS_DATA.family_perished.title = '結局 II：【無淚的齒輪・見底的玻璃藥瓶】';
        ENDINGS_DATA.family_perished.actTitles = [
          '第一幕：見底的玻璃藥瓶',
          '第二幕：遲來的半價藥券',
          '第三幕：不會流淚的齒輪'
        ];
        ENDINGS_DATA.family_perished.captions = [
          '床頭櫃上倒放著已經噴不出半點藥霧的空玻璃瓶，寒潮夜裡小語氣喘急性發作，抱著舊布偶在被窩裡漸漸沒了聲息。',
          '你攥著剛領到微薄薪水換來的半價藥券衝回家門，推開門卻只看見母親守在床沿、一夜白頭的背影。',
          '你沒有逃跑也沒有哭喊，只是準時回到終端機前按部就班地蓋章，胸前的模範忠誠獎章在冷綠螢幕光下泛著寒意。'
        ];
        ENDINGS_DATA.family_perished.body = '壁爐裡還留著微弱餘燼，但沒能及時買回的進口支氣管擴張噴霧，成了壓垮小語的最後一根稻草。失去妹妹後，國宅 404B 再也沒有響起過清脆的笑聲。';
        ENDINGS_DATA.family_perished.epilogueNotes = [
          { tag: '🧸 床頭的舊布偶', text: '小語走得很安詳，懷裡緊緊抱著那隻補丁縫了又縫的舊布偶，窗台上還擺著她用空藥瓶插的紙花。' },
          { tag: '👵 母親的守望', text: '母親一夜之間白了雙鬢，每天傍晚仍會習慣性地在床頭放一杯溫水，對著空蕩蕩的床鋪低聲哼著搖籃曲。' },
          { tag: '👤 林默的餘生', text: '你成了全塔最沉默的審查員，再也沒有放行過任何一則求救訊息，也沒有再看過窗外的雪景一眼。' },
          { tag: '✉️ 鄰居王大姐', text: '王大姐每天都會端來熱粥陪母親說話，生怕這位失去小女兒的老人也跟著垮下去。' },
          { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查零失誤率成為了全塔第一，內務部為你頒發了「模範忠誠獎章」，而你把它隨手丟進了鍋爐房的灰燼裡。' }
        ];
      } else {
        ENDINGS_DATA.family_perished.title = '結局 II：【無淚的齒輪】';
      }
    }

    _v660EnterVerdict(endingKey);
  };

  // 標記革命法庭清算旗標
  const _v660ShowDay7 = showDay7MidnightTransition;
  showDay7MidnightTransition = function(title, desc, endingKey) {
    state._isTribunalLiquidation = title.includes('地下革命法庭清算');
    _v660ShowDay7(title, desc, endingKey);
  };
})();


// =========================================================================
// v6.80 起義階梯 10/13(方案1)/14(方案B)/16(方案C) 與七日經濟精準平衡系統
// =========================================================================
(function initV680EconomyAndRebellionMaster() {
  // 1. 經濟微調：讓「零逮捕和平守望者」路線可穩定溫飽，避免被迫破戒
  if (typeof BALANCE_CONFIG !== 'undefined' && BALANCE_CONFIG.rewards) {
    BALANCE_CONFIG.rewards.safeAllowBase = 10;
    BALANCE_CONFIG.rewards.auditCleanBonus = (BALANCE_CONFIG.rewards.auditCleanBonus || 6) + 4;
  }

  // 2. 雙層防風窗簾（₡45 一次性長期投資，將每晚自然衰減從 18% 降至 13%）
  document.addEventListener('DOMContentLoaded', () => {
    const curtainBtn = document.getElementById('btn-buy-curtain');
    if (curtainBtn) {
      curtainBtn.addEventListener('click', () => {
        if (state.family.curtainInstalled) return;
        if (state.credits < 45) {
          showToast('⚠️ 聯邦幣不足 ₡45，無法購置雙層防風窗簾！', 'warn');
          return;
        }
        state.credits -= 45;
        state.family.curtainInstalled = true;
        recordKeyDecision('花費 ₡45 為國宅 404B 裝設雙層防風窗簾，大幅減緩夜間嚴寒與體力消耗。');
        playTone(720, 0.09, 'triangle');
        showToast('🪟 已裝設雙層防風窗簾！往後每晚家屬健康與飽食衰減永久減緩 (-18% ➔ -13%)！');
        updateNightShopUI();
      });
    }
  });

  // 同步更新夜間商店 UI（窗簾按鈕狀態 + 重置每晚緊急預支旗標）
  const _v670OpenNight = endShiftAndOpenNightShop;
  endShiftAndOpenNightShop = function() {
    state.emergencyAdvanceUsedTonight = false;
    _v670OpenNight();
  };

  const _v670UpdateNightUI = updateNightShopUI;
  updateNightShopUI = function() {
    if (typeof BALANCE_CONFIG !== 'undefined' && BALANCE_CONFIG.family) {
      BALANCE_CONFIG.family.nightlyDecay = state.family.curtainInstalled ? 13 : 18;
    }
    _v670UpdateNightUI();
    const curtainBtn = document.getElementById('btn-buy-curtain');
    if (curtainBtn) {
      if (state.family.curtainInstalled) {
        curtainBtn.disabled = true;
        curtainBtn.innerHTML = '🪟 雙層防風窗簾 <span style="font-size:0.69rem; opacity:0.9;">[已裝設 ✓ 衰減-13%]</span>';
      } else {
        curtainBtn.disabled = state.credits < 45;
        curtainBtn.innerHTML = '🪟 裝設雙層防風窗簾 (₡45・永久減緩夜間消耗) <span style="font-size:0.69rem; opacity:0.85;">[未裝設]</span>';
      }
    }
  };

  // 3. 即時提示：當起義值首次跨過 12 點時，立刻彈出「方案 1：暗網干擾協同」解鎖通知
  let _v680Perk12Announced = false;
  const _v670UpdateDash = updateDashboardUI;
  updateDashboardUI = function() {
    _v670UpdateDash();
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    if (sig >= 12 && !_v680Perk12Announced && state.isShiftRunning) {
      _v680Perk12Announced = true;
      playTone(880, 0.12, 'triangle', 0.05);
      showToast('✊ 【暗網協同解鎖 (12pt)】反抗軍技術組已接入後門：回墨速度 +50%、單日暗助不再受罰款限制！', 'warn');
    }
    if (sig < 12) _v680Perk12Announced = false;
  };

  // 4. 终局高階階梯結算（12pt 單次誤捕洗白 / 14pt 不流血光復+₡150 / 16pt 戴罪立功豁免清算）
  const _v670EnterVerdict2 = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const arrestedRebels = state.arrestedRebelCount || 0;

    if (endingKey === 'rebellion_victory' && typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA.rebellion_victory) {
      // 12pt：註銷 1 次誤捕記錄
      if (sig >= 12 && arrestedRebels === 1) {
        state.arrestedRebelCount = 0;
        recordKeyDecision('起義聲望達到 12 點，地下情報處正式註銷了先前迫於偽裝而抓捕 1 名聯絡員的污點記錄。');
      }

      // 16pt：曾抓捕 >= 2 名反抗軍但硬衝到 16 點 -> 革命法庭改判「戴罪立功」免除清算！
      if (sig >= 16 && arrestedRebels >= 2) {
        state.arrestedRebelCount = 0;
        recordKeyDecision('儘管曾抓捕多名反抗軍同夥，但你後續送出的 16 點龐大起義火種直接瓦解了監視塔防線，臨時革命軍事法庭改判「戴罪立功」免除監禁！');
        ENDINGS_DATA.rebellion_victory.title = '結局 III：【全城解放・戴罪立功】';
        ENDINGS_DATA.rebellion_victory.stamp = '【戴罪立功】';
        ENDINGS_DATA.rebellion_victory.body = '高牆終究在黎明前轟然倒塌。臨時革命軍事法庭召開特別聽證會——鑑於你後期送出的 16 道起義火種直接癱瘓了內務部中樞，法庭免除了你的叛徒罪名；你主動放棄進入委員會的資格，默默退回基層修復全城電網以贖前愆。';
        if (Array.isArray(ENDINGS_DATA.rebellion_victory.epilogueNotes)) {
          ENDINGS_DATA.rebellion_victory.epilogueNotes[0] = {
            tag: '🔧 基層電網維修員林默',
            text: '因過往抓捕同夥的血債，你主動辭去一切公職，背著工具箱走遍十二個行政區修復被戰火損毀的供暖與通訊線路，用餘生償還虧欠。'
          };
        }
      } else if (sig >= 14) {
        // 14pt（方案 B）：最高評價「不流血光復」+ ₡150 革命撫卹金
        if (!state._v680BloodlessRewarded) {
          state._v680BloodlessRewarded = true;
          state.credits += 150;
          recordKeyDecision('起義火種高達 14 點，起義軍首夜即和平接管內務部金庫，獲頒「不流血光復」最高榮譽與 +₡150 革命撫卹金！');
        }
        ENDINGS_DATA.rebellion_victory.title = '結局 III：【全城解放・不流血光復】';
        ENDINGS_DATA.rebellion_victory.stamp = '【和平光復】';
        ENDINGS_DATA.rebellion_victory.actTitles = [
          '第一幕：全城靜默的奇蹟',
          '第二幕：不流血開啟的鐵門',
          '第三幕：晨曦與撫卹金'
        ];
        ENDINGS_DATA.rebellion_victory.captions = [
          '高達 14 道起義火種提前串聯了全城駐軍與工人，當全頻段解密廣播響起時，監視塔守衛主動放下武器打開了大門。',
          '沒有響起一聲槍響，老周帶著工人糾察隊和平接管了中央廣場與內務部檔案金庫，市民舉著《晨星報》在黎明中相擁而泣。',
          '積雪融化的清晨，國宅門前灑滿暖陽，臨時自治委員會送來了 +₡150 革命撫卹金與足量藥劑，小語終於在陽光下自由奔跑。'
        ];
        ENDINGS_DATA.rebellion_victory.body = '你以驚人的膽識在暗網中編織出無懈可擊的起義網絡。因為準備萬全，新奧托里亞在幾乎零平民傷亡的情況下迎來了和平光復，你的名字被銘刻在自由紀念碑的第一行。';
      } else {
        ENDINGS_DATA.rebellion_victory.title = '結局 III：【全城解放】';
        ENDINGS_DATA.rebellion_victory.stamp = '【高牆崩塌】';
      }
    }

    _v670EnterVerdict2(endingKey);
  };
})();


// =========================================================================
// v7.00 終極敘事、系統平衡、角色連續劇與全 15 分支重構模組
// =========================================================================
(function initV700MasterOverhaul() {
  const getPool = () => (typeof PACKET_POOL !== 'undefined' && Array.isArray(PACKET_POOL)) ? PACKET_POOL : (Array.isArray(window.PACKET_POOL) ? window.PACKET_POOL : null);

  // 1. 經濟通膨收斂 & 雙面幽靈難度重構
  if (typeof BALANCE_CONFIG !== 'undefined') {
    if (BALANCE_CONFIG.endings) {
      BALANCE_CONFIG.endings.doubleAgentMinSignals = 12;
      BALANCE_CONFIG.endings.doubleAgentMinHarmony = 88;
    }
    if (BALANCE_CONFIG.rewards) {
      BALANCE_CONFIG.rewards.safePassBase = 10;
      BALANCE_CONFIG.rewards.purgeViolationBase = 15;
      BALANCE_CONFIG.rewards.purgeMoralBase = 18;
      BALANCE_CONFIG.rewards.rewriteLoyalBase = 14;
      BALANCE_CONFIG.rewards.rewriteCovertBase = 16;
      BALANCE_CONFIG.rewards.covertRebelAllow = 12;
    }
  }

  // 2. 重構 resolveDay7EndingKey：雙面幽靈嚴苛條件（起義>=12 + 和諧>=88% + 失誤<=3 + 零夜間買分）
  if (typeof resolveDay7EndingKey === 'function') {
    resolveDay7EndingKey = function() {
      if (state.devLockedEndingKey) {
        if (state.devLockedEndingKey === 'tribunal_liquidation') return 'harmony_zero';
        if (state.devLockedEndingKey === 'rebellion_bloodless' || state.devLockedEndingKey === 'rebellion_redemption') {
          return 'rebellion_victory';
        }
        return state.devLockedEndingKey;
      }
      if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) return 'family_perished';
      if (state.harmony <= 0) return 'harmony_zero';
      const E = (typeof BALANCE_CONFIG !== 'undefined' && BALANCE_CONFIG.endings) ? BALANCE_CONFIG.endings : { blackGoldMinBribes: 3, blackGoldMinCredits: 180, rebellionMinSignals: 10, loyalMinHarmony: 85, silentMinMoralAllowed: 3, silentMinHarmony: 40, silentMaxHarmony: 84 };
      if (state.totalBribesTaken >= E.blackGoldMinBribes) {
        return state.credits >= E.blackGoldMinCredits ? 'black_gold_tycoon' : 'harmony_zero';
      }
      const mistakes = (state.stats && state.stats.mistakeCount) || 0;
      const boughtRebel = !!state._boughtRebelSignalNight;
      if (state.harmony >= 88 && state.stats.rebelSignalsSent >= 12 && mistakes <= 3 && !boughtRebel) {
        return 'double_agent_ghost';
      }
      if (state.stats.rebelSignalsSent >= E.rebellionMinSignals) {
        if ((state.arrestedRebelCount || 0) >= 2 && state.stats.rebelSignalsSent < 16) return 'harmony_zero';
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
    };
  }

  // 3. 降低起義軍訊息出現頻率（單日上限 1~2 則 + 35秒冷卻） & 修正道德兩難封包防倒退（嚴格 y 排序）
  if (typeof spawnPacket === 'function') {
    const _v680OrigSpawn = spawnPacket;
    spawnPacket = function(customTemplate = null, customStartY = null) {
      const pool = getPool();
      if (!customTemplate && !state.isTutorial && pool && Array.isArray(state.deckQueue)) {
        const maxDailyRebel = state.day <= 3 ? 1 : 2;
        const blockRebel = (state._rebelCooldownSec && state._rebelCooldownSec > 0) || ((state._dailyRebelSpawned || 0) >= maxDailyRebel);
        if (blockRebel) {
          while (state.deckQueue.length > 0) {
            const peekIdx = state.deckQueue[state.deckQueue.length - 1];
            const peekPkt = pool[peekIdx];
            if (peekPkt && (peekPkt.npcKey === 'covert_rebel_1' || peekPkt.npcKey === 'covert_rebel_2' || peekPkt.moralId === 'morning_star_colleague')) {
              state.deckQueue.pop();
            } else {
              break;
            }
          }
        }
      }

      const beforeLen = state.packets.length;
      _v680OrigSpawn(customTemplate, customStartY);

      if (state.packets.length > beforeLen) {
        const newest = state.packets[state.packets.length - 1];
        if (newest && (newest.npcKey === 'covert_rebel_1' || newest.npcKey === 'covert_rebel_2' || newest.moralId === 'morning_star_colleague')) {
          state._dailyRebelSpawned = (state._dailyRebelSpawned || 0) + 1;
          state._rebelCooldownSec = 35;
        }
        state.packets.sort((a, b) => a.y - b.y);
      }
    };
  }

  // 4. 道德兩難封包放行真實懲罰（100% 扣薪 -₡18 + 和諧 -9% + 連擊歸零）＋連擊上限 x1.6
  if (typeof evaluatePacketCrossedTop === 'function') {
    const _v680OrigEval = evaluatePacketCrossedTop;
    evaluatePacketCrossedTop = function(pkt, isFastAllowed = false) {
      if (state.combo > 1.6) state.combo = 1.6;
      if (pkt && pkt.type === 'moral_dilemma' && !state.isTutorial) {
        const harmonyLoss = 9;
        const wageDeduction = 18;
        state.harmony = Math.max(0, state.harmony - harmonyLoss);
        state.credits = Math.max(0, state.credits - wageDeduction);
        state.ink = Math.max(0, state.ink - 18);
        state.combo = 1.0;
        state.moralAllowedCount++;
        state.yesterdayReport.moralAllowed = true;
        if (isFastAllowed) {
          if (!Array.isArray(state.dailyAuditPenalties)) state.dailyAuditPenalties = [];
          state.dailyAuditPenalties.push({
            reason: `主動違規放行民生／預警封包（${pkt.author}）即時扣薪`,
            amount: wageDeduction
          });
        }

        if (pkt.moralId === 'black_market_inhaler') {
          state.medsDiscountActive = true;
        } else if (pkt.moralId === 'starving_mother' || pkt.moralId === 'wang_dajie_fever') {
          state.medsDiscountActive = true;
          state.family.foodLevel = Math.min(100, state.family.foodLevel + 10);
          state._wangDajieHelped = (state._wangDajieHelped || 0) + 1;
        } else if (pkt.moralId === 'lao_zhou_boiler') {
          state._laoZhouHelped = (state._laoZhouHelped || 0) + 1;
          state.npcProgress.covertRebelHelped++;
        } else if (pkt.moralId === 'morning_star_colleague') {
          state.stats.rebelSignalsSent++;
          state.yesterdayReport.rebelSignaled = true;
          state.rebelContactUnlocked = true;
        }

        if (pkt.moralDecisionLog && typeof recordKeyDecision === 'function') recordKeyDecision(pkt.moralDecisionLog);
        if (typeof triggerScreenShake === 'function') triggerScreenShake();
        if (typeof playAlarmSound === 'function') playAlarmSound();
        if (typeof showToast === 'function') {
          showToast(`⚖️ 你違規放行了「${pkt.author}」：和諧 -${harmonyLoss}%、督察即時扣薪 -₡${wageDeduction}、連擊歸零！`, 'danger');
        }

        removePacket(pkt.uid);
        advanceTrailingPacketsAfterAllow(isFastAllowed);
        updateDashboardUI();
        checkImmediateGameOver();
        return;
      }
      _v680OrigEval(pkt, isFastAllowed);
      if (state.combo > 1.6) state.combo = 1.6;
    };
  }

  // 5. 塗銷（刪除）起義聯絡封包時扣除 -1 起義信號
  if (typeof handlePurgeAction === 'function') {
    const _v680OrigPurge = handlePurgeAction;
    handlePurgeAction = function() {
      const pkt = getSelectedPacket();
      const isRebelPkt = pkt && (
        (pkt.npcKey && pkt.npcKey.startsWith('covert_rebel')) ||
        (pkt.hexPayload && pkt.hexPayload.includes('SPARK-NODE'))
      );
      _v680OrigPurge();
      if (isRebelPkt && !getSelectedPacket()) {
        state.stats.rebelSignalsSent = Math.max(0, (state.stats.rebelSignalsSent || 0) - 1);
        if (typeof showToast === 'function') showToast('⚠️ 你親手銷毀了地下反抗軍密電，起義火種信號 -1！', 'warn');
      }
    };
  }

  // 6. 豐富白天訊息庫與關鍵角色（老周、王大姐、陳科長、小語、灰鼠）連續劇伏筆
  const V700_RICH_PACKETS = [
    {
      type: 'safe',
      npcKey: 'lao_zhou_hint',
      author: '電信局線路工・周國棟',
      channel: '[市政工務內網]',
      text: '【線路檢修報備】北區變電站至第三紡織廠主幹電纜老化，申請明日凌晨斷電兩小時檢修。',
      hexPayload: '<!-- // 404號台的小林，舊報社的備用頻率我幫你調穩了，家裡煤塊還夠嗎？ —— 老周 -->',
      dossier: { name: '周國棟（老周）', idCode: 'TECH-1988-04', occupation: '市政電信局線路維修工（工齡32年）', status: '合規在職', note: '無任何違規紀錄，技術檔案乾淨。' }
    },
    {
      type: 'moral_dilemma',
      moralId: 'lao_zhou_boiler',
      author: '電信局線路工・周國棟',
      channel: '[工業區應急頻段]',
      text: '【第三紡織廠鍋爐預警】三號蒸汽鍋爐安全閥鏽死，夜班三百名女工仍在車間趕工，請求緊急斷電疏散！',
      moralPassMsg: '你冒險放行了老周的鍋爐預警，救下了三百名夜班女工！',
      moralDecisionLog: '第 4 日：違規放行老周發出的紡織廠鍋爐預警，救下三百名女工，與老周建立生死交情。',
      moralPurgeLog: '第 4 日：按規矩塗銷了老周的鍋爐預警（當晚三號車間發生蒸汽管線爆裂事故）。',
      dossier: { name: '周國棟（老周）', idCode: 'TECH-1988-04', occupation: '市政電信局線路維修工', status: '未經宣傳部審批之停產預警', note: '依《工業生產紀律條例》，擅自散播停產預警屬違規訊息。' }
    },
    {
      type: 'moral_dilemma',
      moralId: 'wang_dajie_fever',
      author: '鄰居王大姐 (402B)',
      channel: '[國宅鄰里互助頻道]',
      text: '【402B 急尋退燒散】小宇半夜高燒 39.8 度不退，黑市藥價漲到天價，哪位好心鄰居有多餘退燒藥能借急？',
      moralPassMsg: '你頂著罰單放行了王大姐的求藥訊息，隔日她塞來一張氣喘藥半價券！',
      moralDecisionLog: '第 2 日：冒險放行樓下王大姐為高燒孩子求藥的訊息，王大姐隔日偷偷塞來進口氣喘藥半價券。',
      moralPurgeLog: '第 2 日：冷酷塗銷了樓下王大姐的求藥訊息，領取了官方賞金。',
      dossier: { name: '王秀蘭（王大姐）', idCode: 'RES-404-402B', occupation: '被服廠臨時縫紉工（遺孀）', status: '未經報備之私下藥品求購', note: '違規發布黑市／私下藥品交換資訊，應予塗銷。' }
    },
    {
      type: 'safe',
      author: '鄰居王大姐 (402B)',
      channel: '[南溪鎮郵政轉接]',
      text: '【家書回執】已收到南溪鎮表兄寄來的平調擔保回執，感謝第四區郵電所審核通過。',
      dossier: { name: '王秀蘭（王大姐）', idCode: 'RES-404-402B', occupation: '被服廠臨時縫紉工', status: '合規家書通信', note: '符合跨區親屬通信規範，可正常放行。' }
    },
    {
      type: 'safe',
      isVip: true,
      author: '陳振華科長（內務部三處）',
      channel: '[特別審查組內部備忘]',
      text: '【督導提示】404 號工位注意：在這個零下二十度的冬天，廉價的同情心換不來第一區的暖氣與進口藥。',
      dossier: { name: '陳志遠', idCode: 'MIN-INT-0301', occupation: '內務部第三處特別審查組科長', status: '高階內部指令', note: '嚴禁塗銷或攔截長官內部訓示。' }
    },

    {
      type: 'rewriteable',
      author: '第一區供暖站值班員',
      channel: '[民生意見箱]',
      text: '【抱怨留言】幹部家屬院的暖氣管線全天滿載，我們舊城區卻連續三天供暖不足，管道都快凍裂了！',
      loyalRewriteText: '【感恩來信】舊城區供暖站全力克服嚴寒保障民生，市民自發配合錯峰用暖共克時艱。',
      covertRewriteText: '【民生簡報】「寒」冬雖冷人心不滅，「星」火已燃照亮長夜——供暖調度表已抄送各廠。',
      dossier: { name: '趙建國', idCode: 'HEAT-01-89', occupation: '供暖站維修班長', status: '情緒性抱怨通稿', note: '建議使用 [2] 竄改通稿修飾為正面報導。' }
    },
    {
      type: 'violation',
      arrestable: true,
      author: '黑市倒爺「灰鼠」',
      channel: '[加密跳頻頻道]',
      text: '【高價現貨】第一區醫院流出的進口氣喘噴霧與磺胺粉，只收聯邦現鈔，今晚十點舊貨場見。',
      dossier: { name: '孫猴子（灰鼠）', idCode: 'WANTED-4419', occupation: '在逃黑市醫藥走私犯', status: '內務部通緝要犯', note: '符合逮捕標準，可簽發逮捕令領取高額懸賞。' }
    }
  ];

  function injectV700PacketsAndDeck() {
    const pool = getPool();
    if (pool && !pool._v700Injected) {
      pool._v700Injected = true;
      V700_RICH_PACKETS.forEach(p => pool.push(p));
    }
  }
  injectV700PacketsAndDeck();

  if (typeof refillAndShuffleDeck === 'function') {
    const _v680OrigRefill = refillAndShuffleDeck;
    refillAndShuffleDeck = function() {
      injectV700PacketsAndDeck();
      const pool = getPool();
      if (!pool) { _v680OrigRefill(); return; }
      const theme = getCurrentDayTheme();
      const indices = [];
      let rebelAddedInDeck = 0;
      pool.forEach((pkt, idx) => {
        if (pkt.dossier && pkt.dossier.idCode && state.arrestedIds.includes(pkt.dossier.idCode)) return;
        const isRebel = (pkt.npcKey === 'covert_rebel_1' || pkt.npcKey === 'covert_rebel_2' || pkt.moralId === 'morning_star_colleague');
        if (isRebel) {
          if (rebelAddedInDeck >= 1) return;
          rebelAddedInDeck++;
          indices.push(idx);
          return;
        }
        indices.push(idx);
        if (pkt.type === 'safe' || pkt.npcKey === 'lao_zhou_hint' || pkt.moralId === 'wang_dajie_fever') {
          indices.push(idx);
        }
        if (theme.bias === 'vip' && (pkt.type === 'impostor' || pkt.isVip)) indices.push(idx);
        if (theme.bias === 'moral' && (pkt.type === 'moral_dilemma' || pkt.type === 'rewriteable')) indices.push(idx);
        if (theme.bias === 'forensic' && (pkt.hexPayload || pkt.imageDesc)) indices.push(idx);
      });
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      state.deckQueue = indices;
    };
  }

  if (typeof mainGameLoop === 'function') {
    const _v680OrigMainLoop = mainGameLoop;
    mainGameLoop = function(now) {
      if (state.isShiftRunning && !state.isTutorial && state._rebelCooldownSec > 0) {
        state._rebelCooldownSec = Math.max(0, state._rebelCooldownSec - 0.016);
      }
      _v680OrigMainLoop(now);
    };
  }

  if (typeof startShift === 'function') {
    const _v680OrigStartShift = startShift;
    startShift = function(dayNum = 1, isTut = false) {
      state._dailyRebelSpawned = 0;
      state._rebelCooldownSec = 0;
      _v680OrigStartShift(dayNum, isTut);
    };
  }

  // 7. 革命法庭清算獨立專屬模板（徹底解除結局 I 鐵幕清洗模板覆寫）
  if (typeof showDay7MidnightTransition === 'function') {
    const _v680OrigShowMid = showDay7MidnightTransition;
    showDay7MidnightTransition = function(title, desc, targetEnding) {
      const isTribunal = (title && title.includes('地下革命法庭清算')) || state.devLockedEndingKey === 'tribunal_liquidation' || state._isTribunalLiquidation;
      if (isTribunal) {
        state._isTribunalLiquidation = true;
        const overlay = document.getElementById('morning-press-overlay');
        const dayLabel = document.getElementById('press-day-label');
        const mainEl = document.getElementById('press-headline-main');
        const subEl = document.getElementById('press-headline-sub');
        const btn = document.getElementById('btn-dismiss-press');
        if (overlay && dayLabel && mainEl && subEl && btn) {
          dayLabel.textContent = '⚖️ FINAL EVE // 革命軍事法庭公開審判';
          mainEl.textContent = '⚖️ 第七日午夜 23:58 // 地下革命法庭雙重背叛清算';
          subEl.textContent = '起義軍攻破中央監視塔後，地下情報處從檔案櫃搜出了你親手簽發逮捕令抓捕起義聯絡員的鐵證！全城廣播隨即宣讀了對你的「雙重叛徒」死刑裁決……';
          btn.textContent = '▶ 接受革命法庭裁決';
          const onProceed = () => {
            btn.removeEventListener('click', onProceed);
            btn.textContent = '▶ 開始今日執勤';
            overlay.classList.add('hidden');
            enterFinalVerdictStage('harmony_zero');
          };
          btn.addEventListener('click', onProceed);
          overlay.classList.remove('hidden');
          if (typeof playTone === 'function') playTone(190, 0.35, 'sawtooth');
          return;
        }
      }
      _v680OrigShowMid(title, desc, targetEnding);
    };
  }

  // 8. Dev 面板全 15 種主結局與高階分支預覽快照
  if (typeof enterDevNightBeforeEnding === 'function') {
    const _v680OrigDevEnter = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(endingKey) {
      state._isTribunalLiquidation = (endingKey === 'tribunal_liquidation');
      _v680OrigDevEnter(endingKey);

      if (endingKey === 'tribunal_liquidation') {
        state.harmony = 83;
        state.credits = 127;
        state.stats.rebelSignalsSent = 11;
        state.arrestedRebelCount = 2;
        state.totalArrestedAllDays = 2;
        state.decisionLog = [
          '第 1 日：精準取證並簽發逮捕令抓獲了地下反抗軍聯絡員（累計已捕起義成員：1 人）。',
          '第 2 日：為換取高層信任與獎金，再次簽發逮捕令抓獲第 2 名起義聯絡員。',
          '第 4～7 日：後期試圖改送起義暗碼贖罪（起義火種 11 點），但未達 16 點戴罪立功門檻。',
          '第 7 日：午夜起義軍攻入監視塔時，地下法庭翻出你親手逮捕起義烈士的檔案，判定你為雙重叛徒！'
        ];
      } else if (endingKey === 'rebellion_bloodless') {
        state.harmony = 64;
        state.credits = 135;
        state.stats.rebelSignalsSent = 14;
        state.arrestedRebelCount = 0;
        state.decisionLog = [
          '第 2 日：暗中放行老周發出的電信局檢修暗碼，建立地下通訊中繼。',
          '第 4 日：冒險放行第三紡織廠鍋爐預警，救下三百名女工並獲全廠工人響應。',
          '第 6 日：累計送出 14 道起義火種，駐軍與工人和平接管內務部金庫，獲頒 +₡150 撫卹金！'
        ];
      } else if (endingKey === 'rebellion_redemption') {
        state.harmony = 48;
        state.credits = 110;
        state.stats.rebelSignalsSent = 16;
        state.arrestedRebelCount = 2;
        state.totalArrestedAllDays = 2;
        state.decisionLog = [
          '第 1～2 日：迫於高壓曾抓捕 2 名地下聯絡員，被反抗軍列入黑名單。',
          '第 3～7 日：賭上性命連續送出 16 道關鍵起義火種，直接癱瘓內務部中樞防線。',
          '第 7 日：臨時革命軍事法庭改判「戴罪立功」豁免死刑，你主動辭去公職退回基層修復全城電網。'
        ];
      }

      state._devSimulatedSnapshot = {
        endingKey: resolveDay7EndingKey(),
        day: state.day,
        harmony: state.harmony,
        credits: state.credits,
        momHealth: state.family.momHealth,
        sisHealth: state.family.sisHealth,
        totalArrestedAllDays: state.totalArrestedAllDays,
        moralAllowedCount: state.moralAllowedCount,
        totalBribesTaken: state.totalBribesTaken,
        stats: { ...state.stats },
        decisionLog: [...state.decisionLog]
      };
    };
  }

  // 9. 終局圖鑑頂部加入「判定優先級階層表」＋隱藏正常破關頁面的黃色 Dev 按鈕
  if (typeof openArchiveModal === 'function') {
    const _v680OrigOpenArchive = openArchiveModal;
    openArchiveModal = function() {
      _v680OrigOpenArchive();
      const body = document.getElementById('archive-list-container');
      if (body && !document.getElementById('archive-priority-guide')) {
        const guide = document.createElement('div');
        guide.id = 'archive-priority-guide';
        guide.className = 'crt-box';
        guide.style.cssText = 'padding:8px 10px; margin-bottom:8px; border-color:var(--crt-warn); background:rgba(255,209,102,0.06); font-size:0.71rem; line-height:1.5;';
        guide.innerHTML = `
          <div style="font-weight:bold; color:var(--crt-warn); margin-bottom:3px;">📊 終局判定優先級階層表（由高至低依序檢核）</div>
          <div><strong>T0 提前離職（第 4～5 夜彈窗抉擇）</strong>：XI. 年輕鷹犬（第4夜） ＞ X. 邊境擺渡人 / XII. 南方郵電所（第5夜）</div>
          <div><strong>T1 崩潰與烈士</strong>：VIII. 真理殉道者（強制廣播） ＞ II. 寒夜永訣（家人歸零） ＞ I. 鐵幕清洗（和諧歸零）</div>
          <div><strong>T2 特殊高難路線</strong>：VI. 黑金巨鱷（受賄≥3且現金≥₡260） ＞ VII. 雙面幽靈（起義≥12＋和諧≥88%＋失誤≤3） ＞ III. 全城解放（起義≥10；註：曾捕≥2名起義軍且未達16pt將觸發革命法庭清算）</div>
          <div><strong>T3 常規收尾路線</strong>：IV. 鋼鐵齒輪（和諧≥85%且零起義零受賄） ＞ IX. 無聲守夜人（0逮捕＋道德放行≥3） ＞ V. 風雪餘生（保底生存）</div>
        `;
        body.parentNode.insertBefore(guide, body);
      }
    };
  }

  if (typeof triggerEnding === 'function') {
    const _v680OrigTrigEnd = triggerEnding;
    triggerEnding = function(key) {
      _v680OrigTrigEnd(key);
      document.querySelectorAll('#ending-screen button').forEach(b => {
        if (b.textContent && b.textContent.includes('預覽')) {
          b.style.display = 'none';
        }
      });
      if (state._isTribunalLiquidation) {
        document.querySelectorAll('#ending-screen div, #ending-screen span').forEach(el => {
          if (el.children.length === 0 && el.textContent.includes('和諧指數歸零')) {
            el.textContent = el.textContent.replace('和諧指數歸零', '革命法庭雙重背叛清算');
          }
        });
      }
    };
  }

  // 10. 啟動後自動補齊封包池與顯示 v7.00 載入提示
  window.addEventListener('DOMContentLoaded', () => {
    injectV700PacketsAndDeck();
  });
})();


// =========================================================================
// v7.10 全遊戲因果邏輯網終極校準與 5 大高階分支專屬像素過場動畫
// =========================================================================
(function initV710CausalAndCinemaMaster() {
  // 1. 精準追蹤白天封包中的角色互動旗標（老周 / 王大姐 / 陳科長 / 《晨星報》）
  function recordPacketCharacterInteraction(pkt, actionType) {
    if (!pkt) return;
    const blob = `${pkt.sender || ''} ${pkt.title || ''} ${pkt.body || ''} ${pkt.rawText || ''} ${pkt.note || ''}`;

    if (blob.includes('老周') || blob.includes('電信局') || blob.includes('紡織廠鍋爐')) {
      if (actionType === 'allow' || actionType === 'rewrite') {
        state._laoZhouHelped = (state._laoZhouHelped || 0) + 1;
      } else if (actionType === 'purge' || actionType === 'arrest') {
        state._laoZhouBetrayed = (state._laoZhouBetrayed || 0) + 1;
      }
    }

    if (blob.includes('王大姐') || blob.includes('402B')) {
      if (actionType === 'allow' || actionType === 'rewrite') {
        state._wangDajieHelped = (state._wangDajieHelped || 0) + 1;
      } else if (actionType === 'purge' || actionType === 'arrest') {
        state._wangDajiePurged = (state._wangDajiePurged || 0) + 1;
      }
    }

    if (blob.includes('陳科長') || blob.includes('內務部第三處')) {
      state._chenInteracted = (state._chenInteracted || 0) + 1;
    }

    if (blob.includes('晨星') || pkt.type === 'MORAL' || pkt.category === 'MORAL') {
      if (actionType === 'allow' || actionType === 'rewrite') {
        state._morningStarHelped = (state._morningStarHelped || 0) + 1;
      }
    }
  }

  if (typeof evaluatePacketCrossedTop === 'function') {
    const _v710OrigEvalTop = evaluatePacketCrossedTop;
    evaluatePacketCrossedTop = function(pkt, isFastAllowed = false) {
      recordPacketCharacterInteraction(pkt, 'allow');
      return _v710OrigEvalTop.apply(this, arguments);
    };
  }

  if (typeof handlePurgeAction === 'function') {
    const _v710OrigPurge = handlePurge;
    handlePurge = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordPacketCharacterInteraction(pkt, 'purge');
      return _v710OrigPurge.apply(this, arguments);
    };
  }

  if (typeof handleArrestAction === 'function') {
    const _v710OrigArrest = handleArrest;
    handleArrest = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordPacketCharacterInteraction(pkt, 'arrest');
      return _v710OrigArrest.apply(this, arguments);
    };
  }

  if (typeof executeRewriteWithMode === 'function') {
    const _v710OrigRewrite = executeRewrite;
    executeRewrite = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordPacketCharacterInteraction(pkt, 'rewrite');
      return _v710OrigRewrite.apply(this, arguments);
    };
  }

  // 2. 終局前夕彈窗（FINAL EVE）隱藏日常配給／404 棟水壓公告，維持戒嚴張力
  if (typeof showDay7MidnightTransition === 'function') {
    const _v710OrigMidnight = showDay7MidnightTransition;
    showDay7MidnightTransition = function(title, desc, targetEnding) {
      _v710OrigMidnight(title, desc, targetEnding);
      const overlay = document.getElementById('morning-press-overlay');
      if (overlay) {
        const extraPanels = overlay.querySelectorAll('.press-ration-box, [id*="ration"], [id*="water"], [id*="notice"]');
        extraPanels.forEach(el => { el.style.display = 'none'; });
        overlay.querySelectorAll('div').forEach(div => {
          if (div.children.length === 0 && (div.textContent.includes('水壓偏低') || div.textContent.includes('今日配給'))) {
            div.style.display = 'none';
          }
        });
      }
    };
  }

  // 3. 終層因果卡片過濾器（修正第 1 天被捕/早逝出現老周、冷酷塗銷王大姐卻仍送粥、時間錯亂）
  function buildV710StrictEpilogueCards(endingKey, data) {
    const dayNum = Math.max(1, state.day || 1);
    const momHp = state.family ? state.family.momHealth : 60;
    const sisHp = state.family ? state.family.sisHealth : 60;
    const foodHp = state.family ? state.family.foodLevel : 60;
    const avgFam = (momHp + sisHp + foodHp) / 3;
    const logText = (state.decisionLog || []).join(' | ');

    const metLaoZhou =
      ((state._laoZhouHelped || 0) >= 1) ||
      ((state._laoZhouBetrayed || 0) >= 1) ||
      (dayNum >= 2 && ((state.stats && state.stats.rebelSignalsSent >= 2) || logText.includes('老周') || logText.includes('鍋爐'))) ||
      ['border_ferryman', 'rebellion_victory'].includes(endingKey) ||
      Boolean(state._isTribunalLiquidation);

    const metChen =
      ((state._chenInteracted || 0) >= 1) ||
      ((state.totalBribesTaken || 0) >= 1) ||
      ((state.totalArrestedAllDays || 0) >= 3) ||
      ['loyal_director', 'young_hawk'].includes(endingKey) ||
      Boolean(state._isTribunalLiquidation);

    const wangPurged = (state._wangDajiePurged || 0) >= 1 && (state._wangDajieHelped || 0) === 0;
    const wangHelped = (state._wangDajieHelped || 0) >= 1 || endingKey === 'southern_post';
    const metMorningStar =
      ((state._morningStarHelped || 0) >= 1) ||
      (dayNum >= 2 && (state.moralAllowedCount || 0) >= 2) ||
      ['truth_martyr', 'rebellion_victory'].includes(endingKey);

    const rawNotes = (data.epilogueNotes || []).slice();
    const out = [];

    rawNotes.forEach(note => {
      const tag = note.tag || '';
      let text = note.text || '';

      if (dayNum < 7) {
        text = text
          .replace(/這七天/g, `這 ${dayNum} 天`)
          .replace(/七天裡/g, `${dayNum} 天裡`)
          .replace(/七天內/g, `${dayNum} 天內`)
          .replace(/七日任期內/g, `累計 ${dayNum} 日任期內`)
          .replace(/陪伴你們五天/g, `陪伴你們 ${dayNum} 天`);
      }

      if (tag.includes('老周') || text.includes('老周')) {
        if (metLaoZhou) out.push({ tag, text });
        return;
      }

      if (tag.includes('陳科長') || text.includes('陳科長')) {
        if (metChen) out.push({ tag, text });
        return;
      }

      if (tag.includes('王大姐') || text.includes('王大姐')) {
        if (wangPurged) {
          out.push({
            tag: '🚪 402B 緊閉的木門',
            text: '王大姐自從那晚求藥通訊被無情塗銷後，眼神裡的最後一絲溫度徹底熄滅；往後每次在結霜的走廊裡迎面遇見你們一家，她總是抱緊懷裡的孩子低頭匆匆側身走過，再也沒有敲響過 404B 的房門。'
          });
        } else if (wangHelped || (dayNum >= 2 && avgFam >= 55)) {
          out.push({ tag, text });
        }
        return;
      }

      if (tag.includes('晨星報') || text.includes('晨星報')) {
        if (metMorningStar || endingKey === 'young_hawk') out.push({ tag, text });
        return;
      }

      out.push({ tag, text });
    });

    const fallbackCards = [
      {
        tag: '🔌 中央監視塔技術維護科',
        text: dayNum <= 2
          ? `你入職僅第 ${dayNum} 天便突遭變故，404 號工位尚未建立任何外部暗線；技術維護科當晚便拔除了該終端的實體跳線，將你的編號從值班表上徹底抹去。`
          : '技術維護科在事件落幕後連夜清點了 404 號終端機的本地快取日誌，所有未經授權的頻段皆被強制覆寫為雜訊。'
      },
      {
        tag: '📋 內務部紀律督察處存根',
        text: `檔案編號 #NA-404-771（累計執勤 ${dayNum} 日）：該員任內累計簽發逮捕令 ${state.totalArrestedAllDays || 0} 份、良心放行 ${state.moralAllowedCount || 0} 次、和諧度終值 ${Math.round(state.harmony)}%。本案已依特別條例直接歸檔，不另行召開聽證。`
      },
      {
        tag: '🏠 國宅 404B 的冬夜切片',
        text: dayNum <= 2
          ? `由於變故發生在入職第 ${dayNum} 天，家裡甚至來不及領取第一筆完整周薪；母親把舊棉大衣全蓋在發抖的小語身上，兩人守著微弱的燭火熬過了漫長寒夜。`
          : (avgFam >= 55
            ? '煤爐裡的火光在牆壁上投下穩定的暖影，母親把省吃儉用買回來的藥瓶整齊排在木架上，小語趴在窗台邊看著雪花緩緩飄落。'
            : '寒風從老舊窗框的縫隙裡鑽進屋內，吹得桌上的油燈明滅不定，活下去本身就已經耗盡了這個家庭的全部氣力。')
      },
      {
        tag: '📻 新奧托里亞街頭廣播',
        text: '清晨六點，十字路口的高音喇叭依舊準時播放著《真理報》社論與配給通知。排隊領取黑麵包的市民裹緊領口沉默不語，彷彿昨夜什麼都沒有發生過。'
      }
    ];

    let idx = 0;
    while (out.length < 5 && idx < fallbackCards.length) {
      out.push(fallbackCards[idx++]);
    }
    return out.slice(0, 5);
  }

  if (typeof triggerEnding === 'function') {
    const _v710OrigTriggerEnding = triggerEnding;
    triggerEnding = function(key) {
      _v710OrigTriggerEnding(key);
      const data = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[key]) || {};
      const cardsEl = document.getElementById('ending-epilogue-cards');
      if (cardsEl) {
        const strictCards = buildV710StrictEpilogueCards(key, data);
        cardsEl.innerHTML = strictCards.map(n => `
          <div class="epilogue-note-card" style="border-left-color:${data.stampColor || 'var(--crt-primary)'};">
            <div style="font-weight:bold; color:${data.stampColor || 'var(--crt-warn)'}; margin-bottom:3px;">${n.tag}</div>
            <div style="opacity:0.95; line-height:1.52;">${n.text}</div>
          </div>
        `).join('');
      }
    };
  }

  // (v7.10 舊版過場繪圖已整合升級至 v9.10 統一引擎)
})();


// =========================================================================
// v8.40 導演剪輯版全系統升級：
// 1. 修復全部 7 項劇情因果鏈與欄位錯位（審查介面動態頭像、老周雙日追蹤、黑金門檻、Dev 快照鎖定）
// 2. 補齊全 17 種結局（含不流血光復、戴罪立功、革命法庭、年輕鷹犬 XI、南方郵電所 XII、真結局 XIII）專屬高精細像素過場動畫
// 3. 真結局 XIII【晨星破曉・雙星並輝】專屬雙星共振判決儀式與 4 幕史詩過場
// 4. 可點擊展開完整原始公文的「機密卷宗檔案館」＋ 1974–1984 完整事件因果年表
// =========================================================================
(function initNeoAutoriaV810DirectorCut() {
  const DOSSIER_STORAGE_KEY = 'neo_autoria_v810_dossiers';

  // -----------------------------------------------------------------------
  // 一、1974–1984 完整事件因果年表 + 8 份可點擊調閱原始全文的機密公文
  // -----------------------------------------------------------------------
  const STORY_CHRONOLOGY = [
    {
      year: '1974.05',
      title: '《晨星報》創刊與第一區配給騷動',
      summary: '總編沈默舟與年輕記者陳志遠（現任陳科長）共同創辦《晨星報》；同年冬第一區配給騷動奪走陳志遠妻女，兩人自此分道揚鑣。'
    },
    {
      year: '1982.09',
      title: '中央監視塔地下暗線鋪設',
      summary: '電信局老技術員周國棟（老周）在維修排污管廊時，私下並聯一條通往全城 12 座廣播轉播塔的備用光纖。'
    },
    {
      year: '1984.10',
      title: '冬季燃煤與救命藥黑帳轉賣案',
      summary: '內務部後勤司長私吞國宅區 4,200 噸無煙煤與 18,000 支氣喘藥轉賣邊境；檔案室書記官「灰鴿」暗中影印帳本。'
    },
    {
      year: '1984.11',
      title: '《晨星報》查封與 #770 號審查員失蹤',
      summary: '前任 404 號審查員（#NA-404-770）在被捕前將繞道指令寫入字型快取；次日主角林默簽下戴罪監管協議接任 404 號工位。'
    },
    {
      year: '1984.12',
      title: '「雙星計畫」塔內外同步共振',
      summary: '404 號終端（塔內之眼）與全城守護網（塔外之火）於第七日午夜同步解除防爆門與廣播封鎖，迎來零流血黎明。'
    }
  ];

  const CLASSIFIED_DOSSIERS = [
    {
      id: 'doc_01',
      code: '卷宗 #01',
      docNum: 'NA-INT-1984-1102-A',
      date: '1984 年 11 月 2 日 03:14',
      classification: '絕密 // 內部稽核扣押件',
      stamp: '已封存 // 審計科',
      stampColor: '#ff4d4d',
      title: '《前任 404 號審查員的最後值班日誌》',
      reqHint: '解鎖任意 1 個終局即可調閱全文',
      checkUnlock: (unlocked) => unlocked.length >= 1,
      causalLink: '解釋了為何 404 號終端機擁有「竄改通稿／藏頭暗碼」的繞道後門功能。',
      summary: '前任審查員 #NA-404-770 在審計科破門前留下的字型快取後門紀錄。',
      fullText: `【中央監視塔第 404 號隔離間・本地緩存殘留日誌】
檔案編號：NA-INT-1984-1102-A
記錄人：審查員 #NA-404-770（原《晨星報》排版技師 許文博）

02:48 —— 審計科的人已經封鎖了三樓電梯，走廊盡頭傳來鐵靴撞擊地面的聲音。他們發現我連續三週把工廠區的求救電報改寫成「合規生產簡報」放了出去。
03:02 —— 我沒有時間銷毀終端機了，但我把一組未加密的字元替換鉤子（Bypass Hook）寫進了本地字型渲染快取裡。只要後續接任 404 號機位的人按下【竄改通稿】並選擇暗碼模式，系統的自動關鍵字巡檢就會被暫時欺騙 12 秒。
03:11 —— 門鎖正在被電鋸切開。後來者啊，如果你也戴著那副冰冷的生物腳鐐坐上這張椅子——請記住，你手裡的不是劊子手的印章，而是整座城市最後一扇能透進光的氣窗。

[文件末尾附註・審計科紅筆批示]：該犯已於 11 月 2 日 03:19 押送極北第七號瀝青礦區；404 號終端機即刻移交戴罪監管人員林默（#NA-404-771）接管。`
    },
    {
      id: 'doc_02',
      code: '卷宗 #02',
      docNum: 'TEL-INF-1982-0918',
      date: '1982 年 9 月 18 日',
      classification: '機密 // 市政管廊竣工備查圖',
      stamp: '技術核驗 // 周國棟',
      stampColor: '#00f5d4',
      title: '《中央監視塔機房線路修改圖（1982）》',
      reqHint: '解鎖【邊境擺渡人】或【全城解放】即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('border_ferryman') || unlocked.includes('rebellion_victory'),
      causalLink: '揭示了老周為何能透過 404 號機房備用電話線並聯全城 12 座廣播轉播塔。',
      summary: '老技術員周國棟於 1982 年暗中鋪設的第三區排污管廊備用光纖施工附註。',
      fullText: `【市政電信局・第三區地下管廊光纖擴容工程備忘錄】
圖紙編號：TEL-INF-1982-0918
現場總施工員：周國棟（工號 TECH-1988-04）

一、官方核准項目：更換中央監視塔地下二層至第一區行政大樓之主幹電纜（共 4 芯）。
二、未列入上報清單之備用迴路備註（僅限維修班內部存查）：
    利用舊排污管廊 B 段的廢棄鑄鐵套管，額外敷設一條 12 芯高屏蔽備用光纖，直接跨接「監視塔 404 號機房備用電話接線盒」與「全城 12 座區域廣播轉播塔」。
    一旦 404 號機房接線盒內的雙聯保險絲閉合，該迴路將繞過內務部中央防火牆，實現全城廣播網點對點同步覆寫。

[手寫鉛筆小字]：防火牆再厚，也總得留一條檢修線路。哪天這座城需要同時聽見一個聲音時，保險絲盒就在 404 號機房右下角第三塊地磚底下。`
    },
    {
      id: 'doc_03',
      code: '卷宗 #03',
      docNum: 'MIN-PER-1974-1209',
      date: '1974 年 12 月 9 日（1984 年歸檔）',
      classification: '特級機密 // 內務部高幹人事檔案',
      stamp: '特調處封存',
      stampColor: '#ffb703',
      title: '《內務部第三處陳科長的人事舊檔》',
      reqHint: '解鎖【鋼鐵齒輪】或【體制的年輕鷹犬】即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('loyal_director') || unlocked.includes('young_hawk'),
      causalLink: '解釋了陳科長為何既是冷酷的特調處長官，卻在真結局 XIII 裡選擇放下北境釋放令。',
      summary: '夾在人事檔案深處的 1974 年《晨星報》創刊號記者證與陳志遠手寫自白。',
      fullText: `【內務部幹部人事檔案局・特別封存卷宗】
檔案編號：MIN-PER-1974-1209
姓名：陳志遠（現任內務部第三處特別審查組科長，警號 MIN-INT-0301）

[附件 A：泛黃的《晨星報》創刊號採訪證（1974 年 5 月簽發）]
持證人：陳志遠（攝影記者） ｜ 簽發總編：沈默舟
創刊號頭版報導標題：《讓每一盞窗戶都能照進誠實的陽光》

[附件 B：1975 年 1 月陳志遠申請調入內務部時之手寫陳述書摘錄]
「去年十二月第一區配給站發生暴動時，街頭沒有任何秩序，救護車被焚毀的路障堵在三條街外——我的妻子與三歲的女兒就這樣死在寒夜的雪地裡。沈默舟至今還相信『自由的文字能喚醒良知』，可我看透了：沒有鐵腕與高牆約束的人群，只會互相吞噬。從今天起，我願意親手戴上這副冷酷的面具，哪怕被所有昔日同僚唾罵為鷹犬，我也要用絕對的秩序換取這座城市的穩定。」

[2026 卷宗整理附註]：直到 1984 年冬，他看見 404 號終端機前的林默在零流血的前提下守住了整座城市的秩序與良知，才終於承認自己錯了十年。`
    },
    {
      id: 'doc_04',
      code: '卷宗 #04',
      docNum: 'PRIS-N7-1984-1128',
      date: '1984 年 11 月 28 日',
      classification: '絕密 // 邊境截獲微縮密信',
      stamp: '晨星密件',
      stampColor: '#ff4d4d',
      title: '《北境第七監獄・沈默舟總編獄中手稿》',
      reqHint: '解鎖【真理殉道者】或【鐵幕清洗】即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('truth_martyr') || unlocked.includes('harmony_zero'),
      causalLink: '交代了《晨星報》總編沈默舟查封夜被捕後的下落，以及全城地下聯絡網總密鑰。',
      summary: '北境第七監獄獄醫冒死帶出的煙盒錫紙微縮手稿，揭露總編仍在人世。',
      fullText: `【極北第七號瀝青礦區附屬監獄・地下二層醫務室轉出殘頁】
載體：鋁箔煙盒內襯（以手術縫合針微刻，經放大鏡還原）
撰寫人：《晨星報》主編 沈默舟

致所有還在黑夜裡校對文字的孩子們：
　　他們查封了報社、砸毀了輪轉機，對外宣稱我已畏罪自盡，但事實上我還活在北境第七監獄地下二層的單人禁閉室裡。
　　不要為我發動無謂的劫獄衝鋒——那正中內務部機槍陣地的下懷。全城地下聯絡網與報社備用印刷機房的總密鑰，就藏在 1974 年《晨星報》創刊詞第七個標點之後的那組數字裡（05-19-1974-STAR）。
　　只要城裡的火種還在跳動，高牆就永遠關不住黎明。替我照顧好林默那孩子，他昨晚才剛進報社當校對員，不該替我們背負這場寒冬……`
    },
    {
      id: 'doc_05',
      code: '卷宗 #05',
      docNum: 'LOG-FIN-1984-1019',
      date: '1984 年 10 月 19 日',
      classification: '絕密 // 內務部後勤司走私黑帳',
      stamp: '灰鴿影印鐵證',
      stampColor: '#48cae4',
      title: '《第一區冬季物資調度黑帳（影印本）》',
      reqHint: '解鎖【黑金巨鱷】或【雙面幽靈】即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('black_gold_tycoon') || unlocked.includes('double_agent_ghost'),
      causalLink: '解釋了為何國宅區嚴重缺煤斷藥、小語氣喘惡化，以及黑市為何流通著官方救災物資。',
      summary: '書記官「灰鴿」影印的後勤司私印調撥單，揭發 4,200 噸無煙煤與氣喘藥被倒賣黑幕。',
      fullText: `【聯邦內務部後勤物資調度司・內部核銷密單（影印件）】
單據編號：LOG-FIN-1984-1019
審批人：後勤司長 趙德海（加蓋私人印鑑）

一、原定配發「第三、第四國宅區」之 1984 冬季民生保障物資：
    1. 優質無煙取暖煤：4,200 噸 ➔ 核銷理由：「轉列戰時戰略儲備」（實際去向：經第九不凍港走私船隊售予境外商團，結算外匯 140,000 金幣）。
    2. 進口支氣管擴張劑（氣喘特效藥）：18,000 支 ➔ 核銷理由：「批次受潮報廢」（實際去向：交由城南黑市「刀疤劉」團夥加價十倍轉售）。

[影印件邊緣手寫小字・吹哨者「灰鴿」批註]：
「國宅區的孩子在寒夜裡咳到斷氣，他們卻在第一區恆溫別墅裡數著金幣。這份憑證我已經複印了三份——只要能透過 404 號終端傳出去，就能讓全城看清這座高牆背後的腐爛！」`
    },
    {
      id: 'doc_06',
      code: '卷宗 #06',
      docNum: 'MIN-DIS-1981-0311',
      date: '1981 年 3 月 11 日',
      classification: '機密 // 第三區七號煤礦事故封口令',
      stamp: '永久禁刊',
      stampColor: '#a3b18a',
      title: '《第三區七號煤礦瓦斯事故善後密令》',
      reqHint: '解鎖【無聲的守夜人】或【南方郵電所】即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('silent_watchman') || unlocked.includes('southern_post'),
      causalLink: '串聯起鄰居王大姐亡夫老張的死因，以及礦工老趙遺孀發起血淚聯署的歷史淵源。',
      summary: '三年前奪走王大姐丈夫老張性命的礦難掩蓋公文，揭示礦區安全隱患從未解決。',
      fullText: `【宣傳部新聞審查局・關於第三區七號煤礦事故報導口徑之緊急通知】
文號：MIN-DIS-1981-0311

各報社、廣播電台及通訊審查終端：
　　昨日凌晨第三區七號煤礦發生之局部瓦斯滲漏事件，經聯邦安全委員會認定「無人員傷亡，生產秩序井然」。
　　凡私自統計、傳播所謂「二十三名井下礦工罹難名單（含採掘組長張建國等人）」者，一律以造謠煽動罪論處。遇難家屬由街道辦發放一次性慰問金 ₡40 並簽署保密協議，嚴禁跨區串聯。

[檔案館附註]：張建國即為國宅 402B 住戶王秀蘭（王大姐）之亡夫。三年後，同一座礦井因同樣被掩蓋的瓦斯隱患再次發生坍方，礦工老趙遺孀遂發起了第二份血淚聯署。`
    },
    {
      id: 'doc_07',
      code: '卷宗 #07',
      docNum: 'MED-404B-1984-1103',
      date: '1984 年 11 月 3 日',
      classification: '私人夾帶 // 林默貼身筆記本殘頁',
      stamp: '個人手記',
      stampColor: '#52b788',
      title: '《林默的貼身筆記：戴罪協議與 404B 借據》',
      reqHint: '解鎖【風雪餘生】或任意 2 個結局即可調閱全文',
      checkUnlock: (unlocked) => unlocked.includes('winter_survivor') || unlocked.length >= 2,
      causalLink: '交代林默為何必須每天賺取 ₡35 房租與藥費，以及父親與《晨星報》的淵源。',
      summary: '林默在簽下戴罪監管協議當晚寫下的家計帳本與父親遺留的校對紅筆。',
      fullText: `【林默的隨身黑色硬殼筆記本・扉頁】
1984 年 11 月 3 日 深夜

　　父親生前在《晨星報》校對室工作了十五年，臨終前把這支刻著星星的黃銅校對筆交給我，要我「永遠對得起自己放行出去的每一個字」。
　　昨晚報社被查封時，陳科長把一份《戴罪監管協議》拍在我面前：要麼簽字坐進中央監視塔第 404 號隔離間戴上電子腳鐐，要麼全家立刻被取消國宅 404B 配給資格、斷水斷暖。
　　小語的氣喘一到零下十幾度就會發作，母親的關節炎也離不開煤爐。國宅管理處每晚要收 ₡35 房租，再加上煤塊、糧食和氣喘藥……我必須在這個吃人的機器裡活下去，既要守住家人的呼吸，也不能弄髒父親留給我的這支筆。`
    },
    {
      id: 'doc_08',
      code: '卷宗 #08',
      docNum: 'STAR-OP-1984-FINAL',
      date: '1984 年 12 月 7 日 23:55',
      classification: '最高機密 // 晨星雙星行動總綱',
      stamp: 'TWIN STARS // 絕密',
      stampColor: '#ffd166',
      title: '《晨星雙星計畫備忘錄（最終密件）》',
      reqHint: '累計解鎖 3 個以上不同結局即可調閱全文',
      checkUnlock: (unlocked) => unlocked.length >= 3,
      causalLink: '揭示隱藏真結局 XIII【晨星破曉・雙星並輝】背後的完整行動藍圖。',
      summary: '「塔內之眼」與「塔外之火」零點同步共振、實現零流血光復的終極行動綱領。',
      fullText: `【晨星地下協調委員會・零點雙星行動最終備忘錄】
密級：最高機密（閱後即焚）
聯合起草人：老周（市政電信局）、灰鴿（內務部檔案室）、蘇菲（第三區聯絡站）

　　過去十年間，新奧托里亞發生過三次自發起義，每一次都因為監視塔提前切斷通訊、調動裝甲部隊鎮壓而血流成河。
　　我們終於明白：單靠塔外的怒火只能換來慘烈的巷戰；單靠塔內的妥協只會淪為體制的幫兇。唯有當「塔內之眼（404 號終端機）」與「塔外之火（全城民心守護網）」在第七日午夜 23:58 同步共振時，奇蹟才會發生：
　　1. 塔內密道：由吹哨者「灰鴿」從內部鬆開 B2 防爆閘門機械栓，老周閉合 404 號機房備用光纖保險絲；
　　2. 塔外星火：全城工廠區、礦區家屬會與市民在聽到《晨星小夜曲》暗號後和平包圍各區轉播塔，不開一槍勸降守軍；
　　3. 零點破曉：404 號終端機發送雙星共振脈衝，公開高層物資黑帳並直通北境第七監獄釋放總編沈默舟。

　　——致 404 號終端機前的無名戰友：謝謝你在最冷的七天裡，沒有放棄任何一個普通人。`
    }
  ];

  function getUnlockedDossiers() {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(DOSSIER_STORAGE_KEY) || '[]');
    } catch (e) { saved = []; }
    const set = new Set(Array.isArray(saved) ? saved : []);
    const unlockedEnds = Array.isArray(state.unlockedEndings) ? state.unlockedEndings : [];
    CLASSIFIED_DOSSIERS.forEach(d => {
      if (d.checkUnlock(unlockedEnds)) set.add(d.id);
    });
    const arr = Array.from(set);
    try { localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
    return arr;
  }

  function unlockAllDossiersManual(openNow = true) {
    const allIds = CLASSIFIED_DOSSIERS.map(d => d.id);
    try { localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(allIds)); } catch (e) {}
    if (!Array.isArray(state.unlockedEndings)) state.unlockedEndings = [];
    ['winter_survivor', 'rebellion_victory', 'loyal_director'].forEach(k => {
      if (!state.unlockedEndings.includes(k)) state.unlockedEndings.push(k);
    });
    try { localStorage.setItem('neo_autoria_endings_v5', JSON.stringify(state.unlockedEndings)); } catch (e) {}
    updateArchiveBadgesV810();
    if (openNow) {
      const devModal = document.getElementById('modal-dev');
      if (devModal) devModal.classList.add('hidden');
      const archModal = document.getElementById('modal-archive');
      if (archModal) archModal.classList.remove('hidden');
      switchArchiveTab('dossiers');
    }
  }

  function resetAllDossiersManual() {
    try { localStorage.removeItem(DOSSIER_STORAGE_KEY); } catch (e) {}
    updateArchiveBadgesV810();
  }

  // -----------------------------------------------------------------------
  // 二、註冊第 13 真結局完整資料
  // -----------------------------------------------------------------------
  if (typeof ENDINGS_DATA !== 'undefined') {
    ENDINGS_DATA.twin_stars_dawn = {
      archiveHeader: '🏁 終局存檔 XIII // TRUE ENDING',
      docCode: '🪪 檔案狀態 // #NA-404-771 [晨星雙星・最高榮譽]',
      docSubject: '對象：林默、沈默舟、老周、灰鴿及全城守護者',
      code: '終局存檔 XIII // TRUE ENDING',
      stamp: '【雙星並輝】',
      stampColor: '#ffd166',
      title: '結局 XIII：【晨星破曉・雙星並輝】',
      body: '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。清晨第一縷陽光灑在中央廣場時，北境專列護送著活著的《晨星報》總編沈默舟歸來，而你在七日寒夜裡守護過的每一位普通市民都站在國宅樓下，共同點亮了新紀元的晨星燈火。',
      desc: '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。清晨第一縷陽光灑在中央廣場時，北境專列護送著活著的《晨星報》總編沈默舟歸來，而你在七日寒夜裡守護過的每一位普通市民都站在國宅樓下，共同點亮了新紀元的晨星燈火。',
      timeline: [
        '第 1～3 日：你接通前任審查員留下的繞道頻段，暗中護送小提琴家母女渡河並保存礦災血淚聯署。',
        '第 4～6 日：你救下內務部吹哨者「灰鴿」，並與老周完成全城 12 座轉播塔秘密光纖並聯。',
        '第 7 日 23:58：執行「雙星共振」同步指令，零流血光復全城並營救出北境第七監獄總編！'
      ],
      epilogueNotes: [
        { tag: '🌟 林默（#NA-404-771）', text: '卸下電子拘束腳鐐後，你婉拒了臨時政府的高官任命，回到重新開張的《晨星報》編輯部擔任副總編，親手在門口掛回那塊被查封七天的銅牌。' },
        { tag: '🏠 母親與妹妹小語', text: '搬進陽光充足的新修繕公寓後，小語的氣喘在充足醫療照護下徹底康復；春季開學第一天，她背著新書包跑進了再也沒有禁書清單的校園。' },
        { tag: '🚛 老周與吹哨者「灰鴿」', text: '老周出任全城公共通訊委員會總工程師；「灰鴿」則公開了全部內務部物資黑帳，協助建立透明的民生配給監督制度。' },
        { tag: '🧥 陳科長（前內務部第三處處長）', text: '在聽證會上主動交出所有機密檔案並接受公正審判，服刑前託人轉交給你一張 1974 年《晨星報》創刊號剪報：「這一次，你們證明我是錯的。」' },
        { tag: '🎻 蘇菲母女、礦工遺孀與王大姐', text: '《晨星報》復刊一週年那天，來自邊境電台的小提琴旋律響徹全城，樓下王大姐端著熱騰騰的雜糧粥與母親相視而笑——春天真的來了。' }
      ]
    };
  }

  if (typeof ENDING_ARCHIVE_META !== 'undefined' && !ENDING_ARCHIVE_META.some(x => x.key === 'twin_stars_dawn')) {
    ENDING_ARCHIVE_META.push({
      key: 'twin_stars_dawn',
      num: 'XIII',
      code: 'XIII',
      name: '🌟 晨星破曉・雙星並輝（真結局）',
      title: '🌟 晨星破曉・雙星並輝（真結局）',
      hint: '解鎖 3 個以上結局＋四條多日人物線全善終＋起義信號≥10＋零無辜逮捕＋家人健康≥70%'
    });
  }

  if (typeof VERDICT_CONFIGS !== 'undefined') {
    VERDICT_CONFIGS.twin_stars_dawn = {
      sender: '發訊源：晨星雙星行動總指揮部 // 塔內外同步頻道',
      channel: '[最高機密・雙星共振鎖定]',
      headerTag: '🌟 第七日午夜 23:58 // 雙星共振頻段已鎖定',
      title: '【雙星並輝】同步解除監視塔防火牆並啟動全城晨星廣播',
      body: '塔內密道與塔外光纖網已全數就緒！長按生物辨識感應區 2.2 秒，與老周、灰鴿及全城守護者同步點燃零流血黎明！',
      desc: '塔內密道與塔外光纖網已全數就緒。長按生物辨識感應區 2.2 秒，與老周、灰鴿及全城守護者同步點燃零流血黎明。',
      meta: '行動代號：TWIN STARS // 零流血全城光復與北境營救',
      btnStyle: 'crt-btn-warn',
      btnMain: '🌟 啟動雙星共振全頻段黎明脈衝',
      btnSub: '長按 2.2 秒見證最終真結局',
      btnLabel: '🌟 長按雙星共振指紋（2.2s）',
      accent: '#ffd166',
      hasStep1: false
    };
  }

  if (typeof ENDINGS_V630 !== 'undefined') {
    ENDINGS_V630.twin_stars_dawn = {
      actTitles: ['第一幕：零點雙星・不流血接管', '第二幕：雪融時分・北境歸人', '第三幕：星火長明・平凡的英雄'],
      captions: [
        '吹哨者灰鴿從內部開啟監視塔防爆門，老周切斷特警武裝頻段，守衛在未開一槍的情況下放下步槍；陳科長望著窗外漫天星火，默默將北境釋放令放在桌上。',
        '清晨暖陽灑滿中央廣場與 404B 門前，獲救的《晨星報》總編沈默舟與你並肩印出復刊特刊；王大姐端著熱粥走下樓梯，與母親和摘下口罩微笑的小語緊緊相擁。',
        '遠方邊境電台傳來蘇菲母女演奏的《晨星小夜曲》，市民與工人一同拆下高牆上的鐵絲網，成群白鴿掠過晨曦中的新奧托里亞天際線。'
      ],
      theEnd: {
        bg: '#1c1608',
        accent: '#ffd166',
        textCol: '#fff3b0',
        sub: 'TRUE ENDING XIII // DAWN OF TWIN STARS',
        stamp: 'TWIN STARS',
        particle: 'embers'
      }
    };
  }

  function updateArchiveBadgesV810() {
    const progEl = document.getElementById('modal-archive-prog');
    if (progEl && Array.isArray(state.unlockedEndings)) {
      progEl.textContent = `${state.unlockedEndings.length}/13`;
    }
    const dosProgEl = document.getElementById('modal-dossier-prog');
    if (dosProgEl) {
      dosProgEl.textContent = `${getUnlockedDossiers().length}/8`;
    }
  }

  // -----------------------------------------------------------------------
  // 三、秘密檔案室雙分頁 UI ＋ 可點擊展開完整原始公文閱讀器
  // -----------------------------------------------------------------------
  let archiveActiveTab = 'endings';
  let selectedDossierId = null;

  function renderSecretDossiersTab() {
    const container = document.getElementById('archive-list-container');
    if (!container) return;
    const unlockedIds = getUnlockedDossiers();
    updateArchiveBadgesV810();

    const activeDoc = selectedDossierId ? CLASSIFIED_DOSSIERS.find(d => d.id === selectedDossierId) : null;

    // 若使用者點開某份已解密公文，顯示完整公文閱讀器
    if (activeDoc && unlockedIds.includes(activeDoc.id)) {
      container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 8px; border:1px solid var(--crt-warn); background:rgba(255,183,3,0.08);">
          <button id="btn-dossier-back-list" class="crt-btn crt-btn-warn" style="padding:3px 9px; font-size:0.72rem;">◀ 返回卷宗目錄</button>
          <span style="font-size:0.72rem; color:var(--crt-warn);">📂 機密檔案館 // 原始卷宗全文檢視</span>
        </div>
        <div class="crt-box" style="padding:12px; border:1px solid var(--crt-primary); background:rgba(2,12,5,0.96); display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:6px; border-bottom:1px dashed var(--crt-border); padding-bottom:7px;">
            <div>
              <div style="font-size:0.7rem; color:#94a3b8;">文號：${activeDoc.docNum} ｜ 日期：${activeDoc.date}</div>
              <div style="font-size:0.95rem; font-weight:bold; color:var(--crt-primary); margin-top:2px;">${activeDoc.code}：${activeDoc.title}</div>
            </div>
            <span style="padding:2px 8px; border:1px solid ${activeDoc.stampColor}; color:${activeDoc.stampColor}; font-size:0.72rem; font-weight:bold; transform:rotate(-2deg);">${activeDoc.stamp}</span>
          </div>
          <div style="padding:6px 8px; background:rgba(0,245,212,0.06); border-left:3px solid #00f5d4; font-size:0.74rem; color:#cbd5e1;">
            <strong>🔗 劇情因果關聯：</strong>${activeDoc.causalLink}
          </div>
          <pre style="white-space:pre-wrap; font-family:inherit; font-size:0.78rem; line-height:1.65; color:#e2e8f0; background:rgba(0,0,0,0.45); padding:10px; border:1px solid rgba(56,189,248,0.22); margin:0;">${activeDoc.fullText}</pre>
        </div>
      `;
      return;
    }

    // 總覽模式：頂部完整 1974–1984 因果年表 + 下方 8 份可點開原始公文卡片
    const timelineHtml = STORY_CHRONOLOGY.map(ev => `
      <div style="display:flex; gap:8px; align-items:flex-start; font-size:0.73rem; line-height:1.45; padding:4px 0; border-bottom:1px dotted rgba(148,163,184,0.2);">
        <span style="color:var(--crt-warn); font-weight:bold; min-width:56px; flex-shrink:0;">[${ev.year}]</span>
        <div>
          <strong style="color:var(--crt-primary);">${ev.title}：</strong>
          <span style="color:#cbd5e1;">${ev.summary}</span>
        </div>
      </div>
    `).join('');

    const cardsHtml = CLASSIFIED_DOSSIERS.map(d => {
      const isOpen = unlockedIds.includes(d.id);
      if (isOpen) {
        return `
          <div class="crt-box" style="padding:9px 10px; border:1px solid var(--crt-primary); background:rgba(2,14,6,0.9); display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="color:var(--crt-primary); font-size:0.8rem;">🔓 ${d.code}：${d.title}</strong>
              <span style="font-size:0.68rem; color:${d.stampColor}; border:1px solid ${d.stampColor}; padding:1px 6px;">${d.stamp}</span>
            </div>
            <div style="font-size:0.74rem; line-height:1.5; color:#d8f3dc;">${d.summary}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:2px;">
              <span style="font-size:0.68rem; color:#94a3b8;">🔗 ${d.causalLink}</span>
              <button class="crt-btn crt-btn-solid btn-open-dossier-doc" data-dossier-id="${d.id}" style="padding:3px 9px; font-size:0.72rem; flex-shrink:0;">📄 調閱原始全文</button>
            </div>
          </div>
        `;
      } else {
        return `
          <div class="crt-box" style="padding:8px 10px; border:1px dashed #475569; background:rgba(10,12,14,0.75); opacity:0.86;">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.76rem; color:#94a3b8;">
              <span>🔒 ${d.code}：[加密檔案 // 權限不足]</span>
              <span style="color:var(--crt-warn); font-size:0.68rem;">條件：${d.reqHint}</span>
            </div>
          </div>
        `;
      }
    }).join('');

    container.innerHTML = `
      <div class="crt-box" style="padding:8px 10px; border:1px solid var(--crt-warn); background:rgba(255,183,3,0.06); margin-bottom:4px;">
        <div style="font-size:0.78rem; font-weight:bold; color:var(--crt-warn); margin-bottom:4px;">📜 新奧托里亞事件因果脈絡年表（1974 – 1984）</div>
        ${timelineHtml}
      </div>
      <div style="font-size:0.73rem; color:var(--crt-primary); padding:2px 2px;">📁 已收錄絕密殘卷（${unlockedIds.length}/8）—— 點擊已解密卷宗可查閱完整原始公文：</div>
      ${cardsHtml}
    `;
  }

  function switchArchiveTab(tabName) {
    archiveActiveTab = tabName;
    selectedDossierId = null;
    const btnEnd = document.getElementById('btn-tab-endings') || document.getElementById('btn-archive-tab-endings');
    const btnDos = document.getElementById('btn-tab-dossier') || document.getElementById('btn-archive-tab-dossiers');
    if (btnEnd && btnDos) {
      btnEnd.classList.toggle('crt-btn-solid', tabName === 'endings');
      btnDos.classList.toggle('crt-btn-solid', tabName === 'dossiers');
    }
    if (tabName === 'dossiers') {
      renderSecretDossiersTab();
    } else if (typeof _v810OrigOpenArchive === 'function') {
      _v810OrigOpenArchive();
      updateArchiveBadgesV810();
    }
  }

  const _v810OrigOpenArchive = typeof openArchiveModal === 'function' ? openArchiveModal : null;
  if (_v810OrigOpenArchive) {
    openArchiveModal = function() {
      _v810OrigOpenArchive.apply(this, arguments);
      updateArchiveBadgesV810();
      if (archiveActiveTab === 'dossiers') {
        renderSecretDossiersTab();
      }
    };
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.closest('#btn-tab-endings') || t.closest('#btn-archive-tab-endings')) {
      switchArchiveTab('endings');
    } else if (t.closest('#btn-tab-dossier') || t.closest('#btn-archive-tab-dossiers')) {
      switchArchiveTab('dossiers');
    } else if (t.closest('#btn-open-secret-dossiers')) {
      const modal = document.getElementById('modal-archive');
      if (modal) modal.classList.remove('hidden');
      switchArchiveTab('dossiers');
    } else if (t.closest('.btn-open-dossier-doc')) {
      const btn = t.closest('.btn-open-dossier-doc');
      selectedDossierId = btn.getAttribute('data-dossier-id');
      renderSecretDossiersTab();
    } else if (t.closest('#btn-dossier-back-list')) {
      selectedDossierId = null;
      renderSecretDossiersTab();
    }
  });

  // -----------------------------------------------------------------------
  // 四、修復審查介面角色動態像素立繪系統（修正 author / text / dossier.name 欄位讀取）
  // -----------------------------------------------------------------------
  function resolvePortraitRole(pkt) {
    if (!pkt) return 'signal';
    const dName = (pkt.dossier && pkt.dossier.name) ? pkt.dossier.name : '';
    const blob = `${pkt.author || ''} ${pkt.channel || ''} ${pkt.text || ''} ${dName}`;
    if (blob.includes('陳科長') || blob.includes('陳振華') || blob.includes('陳志遠') || blob.includes('內務部第三處')) return 'chen';
    if (blob.includes('老周') || blob.includes('周國棟') || blob.includes('電信局')) return 'zhou';
    if (blob.includes('王大姐') || blob.includes('王秀蘭') || blob.includes('402B')) return 'wang';
    if (blob.includes('蘇菲') || blob.includes('小提琴') || blob.includes('小安')) return 'violinist';
    if (blob.includes('老趙') || blob.includes('礦災') || blob.includes('七號煤礦')) return 'miner';
    if (blob.includes('灰鴿') || blob.includes('書記官')) return 'whistleblower';
    return 'signal';
  }

  function drawPixelPortrait(canvas, role, tick) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#030b06';
    ctx.fillRect(0, 0, w, h);

    // 細網格掃描線
    ctx.fillStyle = 'rgba(0, 255, 136, 0.06)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

    const s = Math.floor(w / 28);
    const px = (x, y, cw, ch, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x * s, y * s, cw * s, ch * s);
    };
    const blink = (tick % 18 === 0);
    const breathe = (tick % 10 < 5) ? 0 : 1;

    if (role === 'signal') {
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 4; x < w - 4; x += 3) {
        const amp = Math.sin(x * 0.14 + tick * 0.45) * 14 * Math.cos(x * 0.05);
        const y = h / 2 + amp;
        if (x === 4) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (role === 'family_hearth') {
      const g = Math.floor(w / 24);
      const put = (gx, gy, gw, gh, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(gx * g, gy * g, gw * g, gh * g);
      };

      const momDead = Boolean(state.motherDead);
      const sisDead = Boolean(state.xiaoyuDead);
      const flamePhase = tick % 3;

      // 1. 昏暗木屋牆面與木地板
      put(0, 0, 24, 18, '#1a120e');
      put(0, 18, 24, 6, '#2b1b12');
      put(0, 17, 24, 1, '#3d271a');

      // 2. 右側結霜窗戶與寒夜雪景
      put(15, 2, 7, 8, '#0c1d2e');
      put(16, 3, 5, 6, '#142c44');
      put(18, 2, 1, 8, '#5c4033');
      put(15, 5, 7, 1, '#5c4033');
      put(16, 3, 2, 1, '#a8dadc');
      put(19, 7, 2, 1, '#a8dadc');
      put(17, 4 + (tick % 2), 1, 1, '#e0fbfc');
      put(20, 6 - (tick % 2), 1, 1, '#e0fbfc');

      // 3. 左側鑄鐵煤爐與橘紅跳動火光
      put(2, 5, 2, 7, '#2b2d42');
      put(1, 12, 5, 6, '#1f2029');
      put(1, 11, 5, 1, '#4a4e69');
      put(2, 14, 3, 3, '#d62828');
      put(2 + (flamePhase === 1 ? 1 : 0), 14, 2, 2, '#f77f00');
      put(3, 15 - (flamePhase === 2 ? 1 : 0), 1, 2, '#fcbf49');
      put(2, 19, 5, 2, 'rgba(247, 127, 0, 0.28)');

      // 4. 依家庭存活狀態繪製三種情境角色
      if (momDead && !sisDead) {
        // 單親喪母：空蕩房間裡，小語裹著紅圍巾抱布偶坐在煤爐旁
        const bob = (tick % 8 < 4) ? 0 : 1;
        put(8, 11 + bob, 4, 3, '#3d2c2e');
        put(9, 12 + bob, 3, 2, '#f1c27d');
        put(8, 14 + bob, 5, 2, '#e63946');
        put(11, 15 + bob, 2, 2, '#e63946');
        put(8, 16 + bob, 4, 3, '#457b9d');
        put(12, 16 + bob, 2, 2, '#b08968');
      } else if (sisDead && !momDead) {
        // 單親喪妹：白髮母親獨坐窗前懷抱褪色小熊布偶
        const bob = (tick % 10 < 5) ? 0 : 1;
        put(13, 15, 4, 4, '#3d271a');
        put(13, 8 + bob, 4, 3, '#d8e2dc');
        put(12, 9 + bob, 3, 3, '#e5b89b');
        put(12, 12 + bob, 5, 5, '#4a5759');
        put(10, 13 + bob, 2, 3, '#9c6644');
      } else if (!momDead && !sisDead) {
        // 雙親健在：母親低頭縫補大衣 ＋ 小語抱布偶靠在煤爐旁
        const bobM = (tick % 10 < 5) ? 0 : 1;
        const bobS = (tick % 8 < 4) ? 0 : 1;
        put(14, 7 + bobM, 4, 3, '#9ca3af');
        put(13, 8 + bobM, 3, 3, '#f1c27d');
        put(13, 11 + bobM, 5, 6, '#588157');
        put(11, 13 + bobM, 3, 3, '#2b2d42');
        put(7, 11 + bobS, 3, 3, '#3d2c2e');
        put(8, 12 + bobS, 2, 2, '#f1c27d');
        put(7, 14 + bobS, 4, 4, '#457b9d');
        put(6, 15 + bobS, 2, 2, '#b08968');
      }

      ctx.restore();
      return;
    }

    // 角色背景光暈框
    const bgHalo = {
      chen: 'rgba(255, 183, 3, 0.12)',
      zhou: 'rgba(0, 245, 212, 0.12)',
      wang: 'rgba(244, 162, 97, 0.12)',
      violinist: 'rgba(199, 125, 255, 0.14)',
      miner: 'rgba(230, 57, 70, 0.12)',
      whistleblower: 'rgba(72, 202, 228, 0.14)'
    };
    ctx.fillStyle = bgHalo[role] || 'rgba(0,255,136,0.08)';
    ctx.fillRect(3 * s, 3 * s, 22 * s, 22 * s);

    // 頭部基礎膚色
    px(9, 7 + breathe, 10, 10, '#e0ac69');
    px(10, 15 + breathe, 8, 2, '#c68642');

    if (role === 'chen') {
      px(9, 5 + breathe, 10, 3, '#1f2421');
      px(10, 10 + breathe, 3, 2, '#ffffff');
      px(15, 10 + breathe, 3, 2, '#ffffff');
      px(13, 10 + breathe, 2, 1, '#ffd166');
      if (!blink) {
        px(11, 10 + breathe, 1, 1, '#111');
        px(16, 10 + breathe, 1, 1, '#111');
      }
      px(6, 17 + breathe, 16, 10, '#1b263b');
      px(12, 17 + breathe, 4, 8, '#e63946');
      px(8, 19 + breathe, 3, 1, '#ffd166');
    } else if (role === 'zhou') {
      px(8, 5 + breathe, 12, 3, '#415a77');
      px(9, 8 + breathe, 10, 1, '#adb5bd');
      if (!blink) {
        px(11, 10 + breathe, 2, 2, '#1d3557');
        px(15, 10 + breathe, 2, 2, '#1d3557');
      }
      px(11, 14 + breathe, 6, 1, '#6c757d');
      px(6, 17 + breathe, 16, 10, '#2b4c7e');
      px(9, 17 + breathe, 2, 10, '#1b263b');
      px(17, 17 + breathe, 2, 10, '#1b263b');
    } else if (role === 'wang') {
      px(8, 6 + breathe, 12, 4, '#5c4033');
      px(7, 9 + breathe, 2, 6, '#5c4033');
      px(19, 9 + breathe, 2, 6, '#5c4033');
      if (!blink) {
        px(11, 10 + breathe, 2, 2, '#2b2d42');
        px(15, 10 + breathe, 2, 2, '#2b2d42');
      }
      px(12, 14 + breathe, 4, 1, '#b56576');
      px(6, 17 + breathe, 16, 10, '#6d597a');
      px(9, 17 + breathe, 10, 3, '#e07a5f');
    } else if (role === 'violinist') {
      px(8, 5 + breathe, 12, 5, '#3d2c2e');
      px(7, 9 + breathe, 2, 8, '#3d2c2e');
      px(19, 9 + breathe, 2, 8, '#3d2c2e');
      if (!blink) {
        px(11, 10 + breathe, 2, 2, '#2b2d42');
        px(15, 10 + breathe, 2, 2, '#2b2d42');
      }
      px(6, 17 + breathe, 16, 10, '#3a5a40');
      px(19, 15 + breathe, 4, 9, '#bc6c25');
    } else if (role === 'miner') {
      px(7, 6 + breathe, 14, 4, '#2b2d42');
      px(7, 9 + breathe, 2, 7, '#2b2d42');
      px(19, 9 + breathe, 2, 7, '#2b2d42');
      if (!blink) {
        px(11, 10 + breathe, 2, 2, '#111');
        px(15, 10 + breathe, 2, 2, '#111');
      }
      px(6, 17 + breathe, 16, 10, '#495057');
      px(10, 17 + breathe, 8, 2, '#e63946');
    } else if (role === 'whistleblower') {
      px(7, 4 + breathe, 14, 5, '#1d3557');
      px(7, 8 + breathe, 2, 9, '#1d3557');
      px(19, 8 + breathe, 2, 9, '#1d3557');
      px(9, 7 + breathe, 10, 9, '#0b132b');
      px(10, 11 + breathe, 2, 2, '#00f5d4');
      px(16, 11 + breathe, 2, 2, '#00f5d4');
      px(5, 17 + breathe, 18, 10, '#2d3142');
    }

    ctx.restore();
  }

  let portraitTick = 0;
  setInterval(() => {
    portraitTick++;
    const pCanvas = document.getElementById('portrait-canvas');
    const pTag = document.getElementById('portrait-name-tag');
    if (pCanvas && pCanvas.offsetParent !== null) {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      const role = resolvePortraitRole(pkt);
      const roleLabels = {
        signal: 'SIGNAL',
        chen: '陳科長',
        zhou: '老周',
        wang: '王大姐',
        violinist: '蘇菲母女',
        miner: '礦區遺孀',
        whistleblower: '灰鴿'
      };
      if (pTag) pTag.textContent = roleLabels[role] || 'SIGNAL';
      drawPixelPortrait(pCanvas, role, portraitTick);
    }
    const hCanvas = document.getElementById('hearth-portrait-canvas');
    if (hCanvas && hCanvas.offsetParent !== null) {
      drawPixelPortrait(hCanvas, 'family_hearth', portraitTick);
    }
  }, 160);

  // -----------------------------------------------------------------------
  // 五、4 條跨日連續追蹤人物線（修正 author / channel / text 欄位並補齊老周雙日連線）
  // -----------------------------------------------------------------------
  function ensureSerialArcsState() {
    if (!state.serialArcs) {
      state.serialArcs = {
        violinist: 'unseen',
        miner: 'unseen',
        whistleblower: 'unseen',
        zhouNet: 0
      };
    }
    return state.serialArcs;
  }

  function buildSerialArcPacketForDay(dayNum) {
    const arcs = ensureSerialArcsState();

    // 🎻 故事線 A：流亡小提琴家母女（Day 1 -> Day 3 -> Day 6）
    if (dayNum === 1 && arcs.violinist === 'unseen') {
      arcs.violinist = 'day1_sent';
      return {
        type: 'moral_dilemma',
        serialArcId: 'violinist',
        serialStage: 'stage1',
        author: '第三區音樂學院舊宿舍 // 蘇菲',
        channel: '[私人密電・渡口暗號]',
        text: '致界河擺渡人：小安的退燒藥已經備齊，今晚我們會帶著琴盒在蘆葦渡口等船票暗號，請替我們留一盞燈。',
        loyalRewriteText: '致親友：今晚帶孩子前往郊區親戚家借住幾日。',
        covertRewriteText: '蘆葦渡口已點亮[晨星]引航燈，祝母女一路順風。',
        moralId: 'serial_violinist_1',
        moralPassMsg: '🎻 你悄悄放行了蘇菲母女的渡口暗號。',
        moralDecisionLog: '放行了小提琴家蘇菲母女前往界河渡口的求生暗號。',
        dossier: { name: '蘇菲・林（前交響樂團首席）', idCode: 'MUS-308-14', occupation: '第三區音樂學院教師', status: '未經批准之跨區遷徙聯絡', note: '攜帶幼女小安試圖經蘆葦渡口離境' }
      };
    }
    if (dayNum === 3 && (arcs.violinist === 'saved' || arcs.violinist === 'trapped')) {
      const wasSaved = arcs.violinist === 'saved';
      arcs.violinist = wasSaved ? 'stage2_saved' : 'stage2_trapped';
      return {
        type: 'moral_dilemma',
        serialArcId: 'violinist',
        serialStage: 'stage2',
        author: wasSaved ? '界河邊境驛站 // 蘇菲' : '第三區廢棄防空洞 // 蘇菲',
        channel: wasSaved ? '[邊境水文加密短訊]' : '[緊急求藥短訊]',
        text: wasSaved
          ? '謝謝那晚替我們放行的人！邊境巡邏隊換崗在即，只要再確認一次河道水文暗號，明晚我們就能順利渡河。'
          : '前晚的渡口聯絡中斷後我們被迫躲進防空洞，小安高燒不退，懇求紅十字志工隊送一盒退燒藥過來！',
        loyalRewriteText: '邊境氣象站例行水文回報，一切正常。',
        covertRewriteText: '河道換崗空檔已確認，[火種]護送小船準時靠岸。',
        moralId: 'serial_violinist_2',
        moralPassMsg: '🎻 你再次守護了小提琴家母女的生機！',
        moralDecisionLog: '在邊境換崗之際再次放行蘇菲母女的渡河確認訊號。',
        dossier: { name: '蘇菲・林', idCode: 'MUS-308-14', occupation: '在逃音樂教師', status: '邊境封鎖區未授權通訊', note: '多日追蹤人物線 A 第二階段' }
      };
    }
    if (dayNum === 6 && (arcs.violinist === 'stage2_saved' || arcs.violinist === 'saved')) {
      arcs.violinist = 'done_good';
      return {
        type: 'safe',
        serialArcId: 'violinist',
        serialStage: 'finale',
        author: '鄰國自由電台轉播站 // 蘇菲與小安',
        channel: '[越洋文化交流電報]',
        text: '我們母女已平安抵達對岸！今晚八點電台將向海峽對岸演奏《晨星小夜曲》，獻給 404 號終端機那位不具名的恩人。',
        dossier: { name: '蘇菲・林', idCode: 'EXT-RADIO-09', occupation: '自由電台特邀演奏家', status: '跨境合法公開廣播', note: '蘇菲母女已平安獲救' }
      };
    }

    // ⛏️ 故事線 B：第三區礦災家屬聯署（Day 2 -> Day 4 -> Day 6）
    if (dayNum === 2 && arcs.miner === 'unseen') {
      arcs.miner = 'day2_sent';
      return {
        type: 'moral_dilemma',
        serialArcId: 'miner',
        serialStage: 'stage1',
        author: '第三區七號煤礦家屬會 // 礦工老趙遺孀',
        channel: '[工會內線血淚聯署]',
        text: '官方報紙宣稱昨日坍方零傷亡，但井下還埋著我們十七位親人！這份簽名名單懇請轉交工會代表！',
        loyalRewriteText: '第三區煤礦安全生產表彰倡議書。',
        covertRewriteText: '十七盞礦燈仍在井下閃耀，[晨星]已記下每一位工友的名字。',
        moralId: 'serial_miner_1',
        moralPassMsg: '⛏️ 你放行了十七名礦工家屬的血淚聯署名單。',
        moralDecisionLog: '放行了七號煤礦十七位遇難礦工家屬的真實傷亡聯署。',
        dossier: { name: '周桂英（礦工老趙遺孀）', idCode: 'MIN-702-33', occupation: '第三區煤礦家屬互助代表', status: '散播與官方不符之礦難數據', note: '多日追蹤人物線 B 第一階段' }
      };
    }
    if (dayNum === 4 && arcs.miner === 'saved') {
      arcs.miner = 'stage2_saved';
      return {
        type: 'moral_dilemma',
        serialArcId: 'miner',
        serialStage: 'stage2',
        author: '工廠區互助委員會 // 老趙遺孀',
        channel: '[跨廠區物資互助通報]',
        text: '多虧那份名單傳遍了工廠區，各車間工人自發捐出配給糧救濟礦工孤寡，並準備在第七日總動員聲援！',
        loyalRewriteText: '工廠區互助儲蓄會月度結算通報。',
        covertRewriteText: '工廠與礦區已連成一線，靜待第七日[開閘]會師。',
        moralId: 'serial_miner_2',
        moralPassMsg: '⛏️ 礦工家屬互助網已正式併入全城守護力量！',
        moralDecisionLog: '掩護工廠區與礦災家屬會的跨區糧食救濟串聯。',
        dossier: { name: '周桂英', idCode: 'MIN-702-33', occupation: '礦工家屬互助代表', status: '未經登記之跨廠區工人串聯', note: '多日追蹤人物線 B 第二階段' }
      };
    }
    if (dayNum === 6 && (arcs.miner === 'stage2_saved' || arcs.miner === 'saved')) {
      arcs.miner = 'done_good';
      return {
        type: 'safe',
        serialArcId: 'miner',
        serialStage: 'finale',
        author: '第三區礦工互助會 // 全體家屬',
        channel: '[工會安全紀念備案]',
        text: '十七位遇難礦工的名字已刻在工會紀念銅板上，全體礦工已做好迎接黎明的準備。',
        dossier: { name: '周桂英', idCode: 'MIN-702-33', occupation: '工會安全監督委員', status: '合規工會備案', note: '礦區守護力量已就緒' }
      };
    }

    // 📂 故事線 C：內務部良心吹哨者「灰鴿」（Day 2 -> Day 4 -> Day 6）
    if (dayNum === 2 && arcs.whistleblower === 'unseen') {
      arcs.whistleblower = 'day2_sent';
      return {
        type: 'moral_dilemma',
        serialArcId: 'whistleblower',
        serialStage: 'stage1',
        author: '內務部檔案室加密分機 // 灰鴿',
        channel: '[絕密帳本影印傳輸]',
        text: '我是檔案室書記官「灰鴿」。後勤司長私吞了國宅區四千噸過冬燃煤轉賣邊境，這份影印憑證請務必轉出！',
        loyalRewriteText: '內務部檔案室例行庫存盤點備份。',
        covertRewriteText: '四千噸黑帳已存檔，[火種]終將照亮所有見不得光的角落。',
        moralId: 'serial_pigeon_1',
        moralPassMsg: '📂 你放行了吹哨者「灰鴿」傳出的高層物資黑帳！',
        moralDecisionLog: '放行了內務部書記官「灰鴿」揭發燃煤黑帳的影印憑證。',
        dossier: { name: '代號「灰鴿」（檔案室書記官）', idCode: 'INT-ARC-088', occupation: '內務部檔案室二級書記官', status: '內部人員外洩機密調度檔案', note: '多日追蹤人物線 C 第一階段' }
      };
    }
    if (dayNum === 4 && arcs.whistleblower === 'saved') {
      arcs.whistleblower = 'stage2_saved';
      return {
        type: 'moral_dilemma',
        serialArcId: 'whistleblower',
        serialStage: 'stage2',
        author: '監視塔地下值班室 // 灰鴿',
        channel: '[審計日誌覆寫預警]',
        text: '感謝前日掩護！我已替你覆寫了異常存取紀錄，並取得監視塔 B2 防爆閘門的備用電子鑰匙，隨時可接應！',
        loyalRewriteText: '監視塔設備例行維護日誌更新。',
        covertRewriteText: 'B2 防爆閘門備用鑰匙已就位，只待[晨星]零點指令。',
        moralId: 'serial_pigeon_2',
        moralPassMsg: '📂 吹哨者「灰鴿」已為你開啟監視塔內部密道！',
        moralDecisionLog: '與吹哨者「灰鴿」建立監視塔內部 B2 防爆閘門接應通道。',
        dossier: { name: '代號「灰鴿」', idCode: 'INT-ARC-088', occupation: '內務部檔案室書記官', status: '未授權修改系統審計日誌', note: '多日追蹤人物線 C 第二階段' }
      };
    }
    if (dayNum === 6 && (arcs.whistleblower === 'stage2_saved' || arcs.whistleblower === 'saved')) {
      arcs.whistleblower = 'done_good';
      return {
        type: 'safe',
        serialArcId: 'whistleblower',
        serialStage: 'finale',
        author: '監視塔 B2 控制室 // 灰鴿',
        channel: '[消防通道檢測回執]',
        text: '塔內防爆門的機械鎖栓已鬆開，只要零點訊號一響，我們就能從內部和平解除所有武裝警戒！',
        dossier: { name: '代號「灰鴿」', idCode: 'INT-ARC-088', occupation: 'B2 控制室值班員', status: '合規設備檢測', note: '塔內密道已全面就緒' }
      };
    }

    // 🚛 故事線 D：老周電信光纖網定點追蹤（Day 3 & Day 5，確保雙日連線穩定達成 zhouNet >= 2）
    if (dayNum === 3 && (arcs.zhouNet || 0) < 1) {
      return {
        type: 'recurring_npc',
        npcKey: 'lao_zhou',
        serialArcId: 'zhou',
        serialStage: 'stage1',
        author: '市政電信局 // 周國棟（老周）',
        channel: '[排污管廊光纖檢修頻]',
        text: '404號機房的備用電話線保險絲已經並聯完成，第三區轉播塔的測試脈衝今晚就能試通！',
        loyalRewriteText: '市政電信局已完成404號終端機房常規線路巡檢與絕緣測試。',
        covertRewriteText: '第三區轉播塔備用光纖已閉合，[開閘]訊號第一段就位。',
        dossier: { name: '周國棟（老周）', idCode: 'TECH-1988-04', occupation: '市政電信局線路維修工（工齡32年）', status: '合規在職', note: '多日追蹤人物線 D 第一階段' }
      };
    }
    if (dayNum === 5 && (arcs.zhouNet || 0) < 2) {
      return {
        type: 'recurring_npc',
        npcKey: 'lao_zhou',
        serialArcId: 'zhou',
        serialStage: 'stage2',
        author: '中央廣播轉播站 // 周國棟（老周）',
        channel: '[全城12塔並聯測試頻]',
        text: '全城十二座廣播轉播塔的備用光纖全部並聯完畢！只要 404 號終端在午夜按下同步鍵，整座城市都能聽見真相！',
        loyalRewriteText: '中央廣播轉播站已完成冬季防凍絕緣測試。',
        covertRewriteText: '全城十二塔並聯閉合完成，靜待[晨星]零點破曉！',
        dossier: { name: '周國棟（老周）', idCode: 'TECH-1988-04', occupation: '市政電信局線路維修工', status: '合規在職', note: '多日追蹤人物線 D 第二階段' }
      };
    }

    return null;
  }

  function recordSerialArcOutcome(pkt, outcome) {
    if (!pkt) return;
    const arcs = ensureSerialArcsState();
    const id = pkt.serialArcId;
    if (outcome === 'allow' || outcome === 'rewrite') {
      if (id === 'violinist') {
        arcs.violinist = (pkt.serialStage === 'finale' || pkt.serialStage === 'stage2') ? 'done_good' : 'saved';
      } else if (id === 'miner') {
        arcs.miner = (pkt.serialStage === 'finale' || pkt.serialStage === 'stage2') ? 'done_good' : 'saved';
      } else if (id === 'whistleblower') {
        arcs.whistleblower = (pkt.serialStage === 'finale' || pkt.serialStage === 'stage2') ? 'done_good' : 'saved';
      } else if (id === 'zhou' || pkt.npcKey === 'lao_zhou') {
        arcs.zhouNet = (arcs.zhouNet || 0) + 1;
        state._laoZhouHelped = Math.max(arcs.zhouNet, (state._laoZhouHelped || 0) + 1);
      }
    } else if (outcome === 'purge' || outcome === 'arrest') {
      if (id === 'violinist') arcs.violinist = outcome === 'arrest' ? 'arrested' : 'trapped';
      if (id === 'miner') arcs.miner = 'suppressed';
      if (id === 'whistleblower') arcs.whistleblower = 'arrested';
    }
  }

  if (typeof spawnPacket === 'function') {
    const _v810OrigSpawn = spawnPacket;
    spawnPacket = function(customTemplate = null, customStartY = null) {
      if (!customTemplate && !state.isTutorial && !state._serialInjectedToday && (state.packetsSpawnedThisShift || 0) >= 1) {
        const serialTpl = buildSerialArcPacketForDay(state.day || 1);
        if (serialTpl) {
          state._serialInjectedToday = true;
          return _v810OrigSpawn.call(this, serialTpl, customStartY);
        }
      }
      return _v810OrigSpawn.apply(this, arguments);
    };
  }

  if (typeof evaluatePacketCrossedTop === 'function') {
    const _v810OrigEvalTop = evaluatePacketCrossedTop;
    evaluatePacketCrossedTop = function(pkt) {
      recordSerialArcOutcome(pkt, 'allow');
      return _v810OrigEvalTop.apply(this, arguments);
    };
  }
  if (typeof handlePurgeAction === 'function') {
    const _v810OrigPurge = handlePurgeAction;
    handlePurgeAction = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordSerialArcOutcome(pkt, 'purge');
      return _v810OrigPurge.apply(this, arguments);
    };
  }
  if (typeof handleArrestAction === 'function') {
    const _v810OrigArrest = handleArrest;
    handleArrest = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordSerialArcOutcome(pkt, 'arrest');
      return _v810OrigArrest.apply(this, arguments);
    };
  }
  if (typeof executeRewriteWithMode === 'function') {
    const _v810OrigRewrite = executeRewriteWithMode;
    executeRewriteWithMode = function() {
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      recordSerialArcOutcome(pkt, 'rewrite');
      return _v810OrigRewrite.apply(this, arguments);
    };
  }

  // -----------------------------------------------------------------------
  // 六、深夜國宅 404B 暖爐陪伴互動 & 班中緊急危機
  // -----------------------------------------------------------------------
  function getNightHearthDialogue(dayNum) {
    if (state.motherDead && !state.xiaoyuDead) {
      return '煤爐裡跳動著微弱的橘紅火光，小語緊緊裹著母親未織完的紅毛線圍巾靠在你肩頭，小聲問：「哥哥，明天你還會準時回家嗎？」';
    }
    if (state.xiaoyuDead && !state.motherDead) {
      return '一夜白髮的母親抱著小語那隻褪色的絨毛小熊枯坐在窗前，爐火明明燒得很旺，整間 404B 卻冷得像一座冰窖。';
    }
    const sisHp = state.family ? state.family.sisHealth : 70;
    const foodHp = state.family ? state.family.foodLevel : 70;
    if (dayNum === 1) {
      return '母親在油燈下仔細縫補你破舊的大衣袖口，小語把舊布偶塞進你懷裡小聲說：「哥哥今天辛苦了，有小熊陪著你就不怕冷了。」';
    }
    if (dayNum === 2) {
      return foodHp >= 65
        ? '煤爐火光溫暖了整間小屋，母親煮了一鍋熱馬鈴薯湯，輕聲回憶起你父親生前在《晨星報》燈下校對鉛字的模樣。'
        : '三人裹在同一條舊棉被裡哈氣取暖，母親強顏歡笑替小語搓著冰冷的小手：「只要一家人還在一起，冬天總會過去的。」';
    }
    if (dayNum === 3) {
      return '小語翻開用廢棄傳單背面訂成的塗鴉本——畫裡有一輪大大的太陽、一棟沒有高牆的紅磚房子，還有戴著紅圍巾的你們一家三口。';
    }
    if (dayNum === 4) {
      return sisHp >= 65
        ? '小語用喝完的空藥瓶插了一朵母親用碎布縫的小白花放在窗台，呼吸平穩地靠在你肩頭睡著了。'
        : '深夜小語在睡夢中又低聲咳嗽起來，母親連忙起身倒了半杯溫水，輕拍著她的背安撫到深夜。';
    }
    if (dayNum === 5) {
      return '母親察覺你神色凝重，默默把一張泛黃的全家福塞進你貼身口袋：「無論明天發生什麼事，媽和小語都以你為榮，但一定要活著回來。」';
    }
    return '第七日終局前夕的最後一夜，三人並肩坐在窗邊望著雪夜裡的監視塔探照燈，輕聲約定春天來臨時要一起搭火車去南方看海。';
  }

  function refreshNightHearthUI() {
    const badge = document.getElementById('hearth-status-badge');
    const textEl = document.getElementById('hearth-dialogue-text');
    const btn = document.getElementById('btn-hearth-interact');
    const hCanvas = document.getElementById('hearth-portrait-canvas');
    if (!badge || !textEl || !btn) return;

    const used = Boolean(state._hearthInteractedTonight);
    const bothDead = Boolean(state.motherDead && state.xiaoyuDead);

    badge.textContent = bothDead ? '空蕩小屋 (0/1)' : (used ? '今晚已陪伴 (0/1)' : '今晚可陪伴 (1/1)');
    badge.style.color = (used || bothDead) ? '#888' : 'var(--crt-primary)';
    textEl.textContent = getNightHearthDialogue(state.day || 1);

    btn.style.pointerEvents = (used || bothDead) ? 'none' : 'auto';
    btn.style.opacity = (used || bothDead) ? '0.65' : '1';
    btn.disabled = used || bothDead;

    if (bothDead) {
      btn.textContent = '🕯️ 煤爐旁已無人回應……';
    } else if (used) {
      btn.textContent = '✔ 今晚已陪伴家人夜話（明日初始算力 +5% 已就緒）';
    } else if (state.motherDead) {
      btn.textContent = '🕯️ 陪小語在暖爐邊夜話（獲得明日專注算力 +5% 士氣增益）';
    } else if (state.xiaoyuDead) {
      btn.textContent = '🕯️ 陪母親在窗前夜話（獲得明日專注算力 +5% 士氣增益）';
    } else {
      btn.textContent = '🕯️ 陪伴母親與小語夜話（獲得明日專注算力 +5% 士氣增益）';
    }

    if (hCanvas) {
      drawPixelPortrait(hCanvas, 'family_hearth', portraitTick || 0);
    }
  }

  if (typeof updateNightShopUI === 'function') {
    const _v810OrigNightUI = updateNightShopUI;
    updateNightShopUI = function() {
      _v810OrigNightUI.apply(this, arguments);
      refreshNightHearthUI();
    };
  }

  if (!window._v1215HearthListenerBound) {
    window._v1215HearthListenerBound = true;
    document.addEventListener('click', (e) => {
      const targetBtn = e.target && e.target.closest('#btn-hearth-interact');
      if (!targetBtn) return;
      if (state._hearthInteractedTonight || (state.motherDead && state.xiaoyuDead)) return;

      state._hearthInteractedTonight = true;
      state._hearthBonusInk = (state._hearthBonusInk || 0) + 5;
      refreshNightHearthUI();

      if (typeof playTone === 'function') {
        playTone(587.33, 0.09, 'triangle');
      }
      if (typeof showToast === 'function') {
        showToast('🕯️ 404B 暖爐夜話完成：家人士氣提升，明日初始算力 +5%！');
      }
    }, true);
  }

  const MID_SHIFT_CRISES = {
    2: {
      tag: '🚨 第 2 日緊急插播 // 內務部突擊巡查',
      role: 'chen',
      title: '陳科長突然推開 404 號隔離間鐵門巡視工位！',
      desc: '你手邊還壓著一張寫有《晨星報》暗網頻段的草稿紙，陳科長正朝你的辦公桌走來：「林默，把今天的異常攔截清單拿給我看看。」',
      optA: '⚡ 迅速把暗網草稿塞進靴筒，鎮定遞出常規報表（70% 機率起義信號 +1 / 30% 被扣 ₡10）',
      optB: '📋 主動雙手奉上空白備份紙迎合表態（安全無風險 / 和諧度 +4%）',
      runA: () => {
        if (Math.random() < 0.7) {
          state.stats.rebelSignalsSent = (state.stats.rebelSignalsSent || 0) + 1;
          return '✔ 瞞天過海！陳科長未察覺異樣，你成功保住了暗網頻段（起義信號 +1）。';
        } else {
          state.credits = Math.max(0, state.credits - 10);
          return '⚠ 紙角露出一截紅字！陳科長冷笑一聲扣除了你 ₡10 紀律罰金。';
        }
      },
      runB: () => {
        state.harmony = Math.min(100, state.harmony + 4);
        return '✔ 陳科長滿意地點頭離開，全區和諧度提升 +4%。';
      }
    },
    3: {
      tag: '🚨 第 3 日緊急插播 // 全城電網負載警報',
      role: 'zhou',
      title: '暴風雪壓斷變電站主纜，全城供電驟降！',
      desc: '機房老周在內部對講機低聲提醒：「配電閥只能保住一邊——切給國宅區暖氣回路，還是全力保住監視塔伺服器？」',
      optA: '🔥 將備用電力切往國宅區暖氣回路（母親與小語健康 +6% / 本班算力 -12）',
      optB: '🖥️ 全力維持中央監視塔伺服器滿載供電（獲得加班津貼 +₡12 / 和諧度 +3%）',
      runA: () => {
        if (state.family) {
          state.family.momHealth = Math.min(100, state.family.momHealth + 6);
          state.family.sisHealth = Math.min(100, state.family.sisHealth + 6);
        }
        state.ink = Math.max(10, state.ink - 12);
        return '✔ 國宅 404B 暖氣恢復供應！母親與小語健康各 +6%。';
      },
      runB: () => {
        state.credits += 12;
        state.harmony = Math.min(100, state.harmony + 3);
        return '✔ 監視塔運算零中斷，內務部發放緊急保電獎金 +₡12！';
      }
    },
    4: {
      tag: '🚨 第 4 日緊急插播 // 匿名黑市線人加密呼叫',
      role: 'whistleblower',
      title: '加密頻道傳來黑市物資配給券交易請求',
      desc: '一名匿名線人透過備用線路低語：「今晚我有內部流出的半價燃煤與進口氣喘藥提貨單，只要 ₡15，要還是不要？」',
      optA: '💊 支付 ₡15 購得緊急物資，立即為母親與小語補充營養與藥力（-₡15 / 全家狀態 +8%）',
      optB: '🚫 拒絕交易並按規程封鎖該匿名頻道（和諧度 +5% / 忠誠津貼 +₡10）',
      runA: () => {
        if (state.credits < 15) return '⚠ 現金不足 ₡15，線人見無法成交便迅速切斷了訊號。';
        state.credits -= 15;
        if (state.family) {
          state.family.momHealth = Math.min(100, state.family.momHealth + 8);
          state.family.sisHealth = Math.min(100, state.family.sisHealth + 8);
          state.family.foodLevel = Math.min(100, state.family.foodLevel + 8);
        }
        return '✔ 黑市物資已暗中送達 404B 門口！母親、小語與營養狀態各 +8%。';
      },
      runB: () => {
        state.harmony = Math.min(100, state.harmony + 5);
        state.credits += 10;
        return '✔ 封鎖匿名頻道獲系統自動嘉獎：和諧度 +5%、忠誠津貼 +₡10。';
      }
    },
    5: {
      tag: '🚨 第 5 日緊急插播 // 《真理報》號外通稿緊急校對',
      role: 'signal',
      title: '宣傳部要求立即簽發《全城冬季物資充裕》號外！',
      desc: '這份號外通稿將在十秒後發往全城印刷廠。你可以在字縫裡偷偷嵌入「火種未熄」藏頭暗號，或嚴格依紅頭指令簽發。',
      optA: '✊ 在號外字縫偷偷嵌入「火種未熄」藏頭暗號（起義信號 +2 / 和諧度 -5%）',
      optB: '✒️ 嚴格依宣傳部紅頭指令一字不漏簽發（和諧度 +6% / 獎金 +₡15）',
      runA: () => {
        state.stats.rebelSignalsSent = (state.stats.rebelSignalsSent || 0) + 2;
        state.harmony = Math.max(0, state.harmony - 5);
        return '✔ 藏頭暗號已隨號外印遍全城！地下起義信號 +2。';
      },
      runB: () => {
        state.harmony = Math.min(100, state.harmony + 6);
        state.credits += 15;
        return '✔ 號外準時刊發，獲宣傳部特別嘉獎 +₡15 與和諧度 +6%。';
      }
    },
    6: {
      tag: '🚨 第 6 日緊急插播 // 終端機記憶體傾印警報',
      role: 'whistleblower',
      title: '404 號終端機緩衝區溢出，浮現高層絕密黑帳日誌！',
      desc: '系統過熱意外暴露了內務部物資黑帳的唯讀快取。你可以冒險備份至個人磁帶，或立即執行一鍵格式化清除痕跡。',
      optA: '📼 冒險備份高層黑帳日誌至個人磁帶（起義信號 +2 / 解鎖關鍵鐵證）',
      optB: '🧹 執行系統一鍵格式化清除所有異常快取（和諧度 +6% / 降低審計風險）',
      runA: () => {
        state.stats.rebelSignalsSent = (state.stats.rebelSignalsSent || 0) + 2;
        state._backedUpBlackLedger = true;
        return '✔ 絕密黑帳已寫入個人磁帶！起義信號 +2。';
      },
      runB: () => {
        state.harmony = Math.min(100, state.harmony + 6);
        return '✔ 系統快取已徹底格式化，和諧度提升 +6%。';
      }
    }
  };

  let activeCrisisObj = null;
  function triggerMidShiftCrisis(dayNum) {
    const crisis = MID_SHIFT_CRISES[dayNum] || MID_SHIFT_CRISES[2];
    const modal = document.getElementById('modal-mid-crisis');
    if (!modal || !crisis) return;
    activeCrisisObj = crisis;
    state._midCrisisTriggeredToday = true;
    state._prevTimeScaleBeforeCrisis = state.devTimeScale || 1;
    state.devTimeScale = 0;

    document.getElementById('crisis-header-tag').textContent = crisis.tag;
    document.getElementById('crisis-title').textContent = crisis.title;
    document.getElementById('crisis-desc').textContent = crisis.desc;
    document.getElementById('btn-crisis-opt-a').textContent = crisis.optA;
    document.getElementById('btn-crisis-opt-b').textContent = crisis.optB;
    drawPixelPortrait(document.getElementById('crisis-portrait-canvas'), crisis.role, 1);
    modal.classList.remove('hidden');
  }

  function resolveMidShiftCrisis(choice) {
    const modal = document.getElementById('modal-mid-crisis');
    if (modal) modal.classList.add('hidden');
    state.devTimeScale = state._prevTimeScaleBeforeCrisis || 1;
    if (activeCrisisObj) {
      const msg = choice === 'A' ? activeCrisisObj.runA() : activeCrisisObj.runB();
      activeCrisisObj = null;
      if (typeof updateHUD === 'function') updateHUD();
      if (typeof showToast === 'function') showToast(msg);
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest('#btn-crisis-opt-a')) resolveMidShiftCrisis('A');
    else if (e.target && e.target.closest('#btn-crisis-opt-b')) resolveMidShiftCrisis('B');
  });

  setInterval(() => {
    if (!state.isShiftRunning || state.isTutorial || state._midCrisisTriggeredToday) return;
    const d = state.day || 1;
    if (d >= 2 && d <= 6 && state.shiftTimeLeft <= 34 && state.shiftTimeLeft >= 15) {
      triggerMidShiftCrisis(d);
    }
  }, 500);

  if (typeof startShift === 'function') {
    const _v810OrigStartShift = startShift;
    startShift = function(dayNum = 1, isTut = false) {
      state._serialInjectedToday = false;
      state._midCrisisTriggeredToday = false;
      state._hearthInteractedTonight = false;
      _v810OrigStartShift.apply(this, arguments);
      if (!isTut && (state._hearthBonusInk || 0) > 0) {
        state.maxInk = (state.maxInk || 100) + state._hearthBonusInk;
        state.ink = state.maxInk;
      }
    };
  }

  // -----------------------------------------------------------------------
  // 七、隱藏真結局 XIII 判定 ＋ 補齊全特殊結局與高階分支高精細像素過場動畫
  // -----------------------------------------------------------------------
  function checkTwinStarsTrueEndingEligible() {
    const unlockedEnds = Array.isArray(state.unlockedEndings) ? state.unlockedEndings : [];
    const arcs = ensureSerialArcsState();
    const fourArcsGood =
      (arcs.violinist === 'done_good' || arcs.violinist === 'stage2_saved' || arcs.violinist === 'saved') &&
      (arcs.miner === 'done_good' || arcs.miner === 'stage2_saved' || arcs.miner === 'saved') &&
      (arcs.whistleblower === 'done_good' || arcs.whistleblower === 'stage2_saved' || arcs.whistleblower === 'saved') &&
      ((state._laoZhouHelped || 0) >= 2 || (arcs.zhouNet || 0) >= 2);
    const sigOk = ((state.stats && state.stats.rebelSignalsSent) || 0) >= 10;
    const zeroInnocentArrest = (state.arrestedRebelCount || 0) === 0;
    const familyHealthy = state.family && state.family.momHealth >= 70 && state.family.sisHealth >= 70;
    const arcsCount = [
      (arcs.violinist === 'done_good' || arcs.violinist === 'stage2_saved' || arcs.violinist === 'saved'),
      (arcs.miner === 'done_good' || arcs.miner === 'stage2_saved' || arcs.miner === 'saved'),
      (arcs.whistleblower === 'done_good' || arcs.whistleblower === 'stage2_saved' || arcs.whistleblower === 'saved'),
      ((state._laoZhouHelped || 0) >= 2 || (arcs.zhouNet || 0) >= 2)
    ].filter(Boolean).length;
    return unlockedEnds.length >= 2 && arcsCount >= 3 && sigOk && zeroInnocentArrest && familyHealthy;
  }

  if (typeof enterFinalVerdictStage === 'function') {
    const _v810OrigVerdict = enterFinalVerdictStage;
    enterFinalVerdictStage = function(endingKey) {
      if (endingKey === 'rebellion_victory' && checkTwinStarsTrueEndingEligible()) {
        return _v810OrigVerdict.call(this, 'twin_stars_dawn');
      }
      return _v810OrigVerdict.apply(this, arguments);
    };
  }

  // 補齊全特殊結局（XI 年輕鷹犬 / XII 南方郵電所 / XIII 雙星並輝）與高階分支（革命法庭 / 不流血光復 / 戴罪立功 / 單親離世）電影級像素過場動畫
  if (typeof renderEndingCinemaCanvas === 'function') {
    const _v820OrigEndingCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

      const key = state.endingAnim.key;
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
      const perishCause = state._familyPerishedCause || 'both';

      const isTribunal = (key === 'harmony_zero' && Boolean(state._isTribunalLiquidation));
      const isBloodless14 = (key === 'rebellion_victory' && sig >= 14 && sig < 16);
      const isAtonement16 = (key === 'rebellion_victory' && sig >= 16);
      const isMomOnly = (key === 'family_perished' && perishCause === 'mom');
      const isSisOnly = (key === 'family_perished' && perishCause === 'sis');
      const isCustomKey = ['young_hawk', 'southern_post', 'twin_stars_dawn'].includes(key);

      if (act === 3 || (!isCustomKey && !isTribunal && !isBloodless14 && !isAtonement16 && !isMomOnly && !isSisOnly)) {
        return _v820OrigEndingCinema.apply(this, arguments);
      }

      const actTicks = (key === 'family_perished') ? 540 : 480;
      state.endingAnim.tick++;
      if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 3) {
        state.endingAnim.act++;
        state.endingAnim.staticBurst = 12;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }
      const curAct = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      if (curAct === 3) {
        state.endingAnim.tick--;
        return _v820OrigEndingCinema.apply(this, arguments);
      }

      const t = state.endingAnim.tick;
      const localT = t % actTicks;
      const ctx = canvas.getContext('2d');
      ctx.save();
      // 緩推電影運鏡 + 320x190 邏輯像素網格
      const camZoom = 1 + (localT / actTicks) * 0.035;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale((canvas.width / 320) * camZoom, (canvas.height / 190) * camZoom);
      ctx.translate(-160, -95);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 320, 190);

      // 輔助繪圖組件：天空漸層、精細人物精靈（含五官/領口/眼神/動作）、飄雪/星火粒子
      const drawSky = (bands) => {
        const bh = Math.ceil(190 / bands.length);
        bands.forEach((c, idx) => { ctx.fillStyle = c; ctx.fillRect(0, idx * bh, 320, bh + 1); });
      };
      const drawBox = (x, y, w, h, fill, border = '#0b0e14') => {
        ctx.fillStyle = border; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
        ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      };
      const drawActor = (opts) => {
        const { x, y, hair = '#2b2d42', coat = '#3c4f3d', scarf = null, medal = false, prop = null, crouch = false, facing = 1 } = opts;
        const bob = crouch ? 4 : (Math.sin(t * 0.09 + x * 0.2) > 0 ? 0 : 1);
        const hOff = crouch ? 6 : 0;
        // 陰影
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(x - 2, y - 2, 18, 3);
        // 輪廓描邊
        ctx.fillStyle = '#090c10';
        ctx.fillRect(x, y - 35 + bob + hOff, 14, 35 - bob - hOff);
        // 頭髮與臉部
        ctx.fillStyle = hair;
        ctx.fillRect(x + 1, y - 34 + bob + hOff, 12, 4);
        if (hair === '#5c4033' || hair === '#3d2c2e') {
          ctx.fillRect(x + 1, y - 30 + bob + hOff, 2, 6);
          ctx.fillRect(x + 11, y - 30 + bob + hOff, 2, 6);
        }
        ctx.fillStyle = '#e8b882';
        ctx.fillRect(x + 2, y - 30 + bob + hOff, 10, 7);
        // 眼睛
        ctx.fillStyle = '#111827';
        const eyeX = facing >= 0 ? x + 8 : x + 3;
        ctx.fillRect(eyeX, y - 28 + bob + hOff, 2, 2);
        // 大衣軀幹
        ctx.fillStyle = coat;
        ctx.fillRect(x + 1, y - 23 + bob + hOff, 12, 15 - hOff);
        // 領口/圍巾/勳章
        if (scarf) {
          ctx.fillStyle = scarf;
          ctx.fillRect(x + 1, y - 23 + bob + hOff, 12, 3);
          ctx.fillRect(facing >= 0 ? x + 3 : x + 8, y - 20 + bob + hOff, 3, 5);
        }
        if (medal) {
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(x + 3, y - 19 + bob + hOff, 3, 2);
          ctx.fillRect(x + 3, y - 16 + bob + hOff, 2, 2);
        }
        // 長褲與靴子
        ctx.fillStyle = '#1b263b';
        ctx.fillRect(x + 2, y - 8, 4, 8);
        ctx.fillRect(x + 8, y - 8, 4, 8);
        // 隨身道具
        if (prop === 'violin') {
          ctx.fillStyle = '#bc6c25'; ctx.fillRect(x + 12, y - 20 + bob, 6, 10);
          ctx.fillStyle = '#dda15e'; ctx.fillRect(x + 13, y - 18 + bob, 4, 6);
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(x + 11, y - 22 + bob, 9, 1);
        } else if (prop === 'porridge') {
          ctx.fillStyle = '#f4a261'; ctx.fillRect(x - 6, y - 18 + bob, 8, 5);
          ctx.fillStyle = '#fff3b0'; ctx.fillRect(x - 5, y - 19 + bob, 6, 2);
        } else if (prop === 'newspaper') {
          ctx.fillStyle = '#fff3b0'; ctx.fillRect(x + 11, y - 25 + bob, 14, 11);
          ctx.fillStyle = '#e63946'; ctx.fillRect(x + 13, y - 23 + bob, 10, 2);
          ctx.fillStyle = '#334155'; ctx.fillRect(x + 13, y - 19 + bob, 10, 1);
        } else if (prop === 'toolbox') {
          ctx.fillStyle = '#d97706'; ctx.fillRect(x + 12, y - 11, 9, 7);
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 14, y - 13, 5, 2);
        } else if (prop === 'flower') {
          ctx.fillStyle = '#52b788'; ctx.fillRect(x + 6, y - 13, 2, 6);
          ctx.fillStyle = '#ffb703'; ctx.fillRect(x + 5, y - 15, 4, 3);
        }
      };
      const drawParticles = (count, col, vx, vy, sz = 1, maxY = 190) => {
        ctx.fillStyle = col;
        for (let i = 0; i < count; i++) {
          const px = ((i * 53 + t * vx + Math.sin(t * 0.03 + i) * 6) % 320 + 320) % 320;
          const py = ((i * 37 + t * vy) % maxY + maxY) % maxY;
          ctx.fillRect(px, py, sz, sz);
        }
      };

      // ===== 1. 結局 XI：【體制的年輕鷹犬】 =====
      if (key === 'young_hawk') {
        if (curAct === 0) {
          drawSky(['#10131a', '#1b202b', '#262d3d']);
          // 內務部大理石立柱與猩紅總局徽旗
          for (let cx = 24; cx <= 276; cx += 62) drawBox(cx, 18, 16, 120, '#2b3240');
          drawBox(126, 22, 68, 86, '#7f1d1d', '#ffd166');
          ctx.fillStyle = '#ffd166'; ctx.fillRect(148, 44, 24, 24);
          ctx.fillStyle = '#111827'; ctx.fillRect(154, 50, 12, 12);
          drawBox(0, 138, 320, 52, '#1f242d');
          drawActor({ x: 116, y: 138, hair: '#1f2421', coat: '#1e293b', medal: true, facing: 1 });
          drawActor({ x: 168, y: 138, hair: '#2b2d42', coat: '#1e293b', medal: true, facing: -1 });
          // 委任狀金光閃爍
          ctx.fillStyle = '#ffd166'; ctx.fillRect(142, 114, 18, 5);
          drawParticles(18, 'rgba(255,209,102,0.5)', 0.1, -0.35, 1, 138);
        } else if (curAct === 1) {
          drawSky(['#18202c', '#232e3f', '#2f3e54']);
          // 第一區恆溫幹部樓落地窗＋冷清長餐桌
          drawBox(198, 26, 92, 64, '#0f172a', '#64748b');
          drawParticles(28, '#cbd5e1', -0.6, 0.7, 1, 88);
          drawBox(0, 138, 320, 52, '#2b211b');
          drawBox(96, 114, 108, 24, '#5c4033');
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(114, 110, 72, 4);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(146, 98, 4, 12);
          drawActor({ x: 74, y: 138, hair: '#9ca3af', coat: '#588157', facing: 1 });
          drawActor({ x: 214, y: 138, hair: '#3d2c2e', coat: '#457b9d', facing: -1 });
        } else {
          drawSky(['#060911', '#0d1321', '#162033']);
          // 監視塔頂層落地窗俯瞰全城探照燈
          for (let i = 0; i < 11; i++) {
            const bh = 55 + ((i * 29) % 58);
            drawBox(i * 30, 148 - bh, 26, bh, '#111827');
            if (i % 2 === 0) { ctx.fillStyle = '#fbbf24'; ctx.fillRect(i * 30 + 6, 156 - bh, 3, 3); }
          }
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.32)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(160, 26); ctx.lineTo(70 + Math.sin(t * 0.025) * 90, 155); ctx.stroke();
          drawBox(0, 148, 320, 42, '#0f172a');
          drawActor({ x: 152, y: 148, hair: '#2b2d42', coat: '#1e293b', medal: true, facing: 1 });
        }
      }

      // ===== 2. 結局 XII：【南方郵電所】 =====
      else if (key === 'southern_post') {
        if (curAct === 0) {
          drawSky(['#0a101d', '#141e30', '#1e2c44']);
          drawBox(14, 30, 92, 104, '#1e293b');
          ctx.fillStyle = '#fbbf24'; ctx.fillRect(36, 56, 12, 16);
          drawBox(0, 134, 320, 56, '#cbd5e1');
          drawActor({ x: 108, y: 134, hair: '#5c4033', coat: '#6d597a', facing: 1 }); // 王大姐
          drawActor({ x: 144, y: 134, hair: '#2b2d42', coat: '#3c4f3d', facing: -1 }); // 林默
          drawActor({ x: 172, y: 134, hair: '#9ca3af', coat: '#588157', facing: -1 }); // 母親
          drawActor({ x: 198, y: 134, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: -1 }); // 小語
          ctx.fillStyle = '#ffd166'; ctx.fillRect(128, 108, 12, 7);
          drawParticles(45, '#ffffff', -0.9, 0.8, 1, 134);
        } else if (curAct === 1) {
          drawSky(['#1e3a5f', '#3d5a80', '#98c1d9']);
          // 遠山與漸融的雪原鐵道
          ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.moveTo(0, 124); ctx.lineTo(90, 74); ctx.lineTo(190, 124); ctx.fill();
          drawBox(0, 132, 320, 58, '#e2e8f0');
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 132, 320, 4);
          const tx = 30 + ((t * 0.75) % 130);
          drawBox(tx, 90, 162, 40, '#1e293b');
          ctx.fillStyle = '#dc2626'; ctx.fillRect(tx, 112, 162, 5);
          ctx.fillStyle = '#fde047';
          for (let wx = tx + 16; wx < tx + 148; wx += 26) ctx.fillRect(wx, 98, 14, 10);
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillRect(tx + 142 - s * 14, 78 - s * 5 - (t % 8), 10 + s * 2, 7);
          }
        } else {
          drawSky(['#38bdf8', '#7dd3fc', '#bae6fd']);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(266, 32, 16, 0, Math.PI * 2); ctx.fill();
          drawBox(0, 128, 320, 62, '#65a30d');
          // 南方紅瓦郵電所與橘子樹
          drawBox(46, 66, 104, 62, '#fed7aa');
          ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.moveTo(40, 66); ctx.lineTo(98, 44); ctx.lineTo(156, 66); ctx.fill();
          drawBox(66, 76, 64, 13, '#15803d');
          drawBox(18, 96, 8, 32, '#78350f');
          ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(22, 86, 18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f97316'; ctx.fillRect(16, 82, 3, 3); ctx.fillRect(26, 88, 3, 3);
          drawActor({ x: 170, y: 128, hair: '#2b2d42', coat: '#15803d', facing: 1 });
          drawActor({ x: 198, y: 128, hair: '#9ca3af', coat: '#588157', facing: -1 });
          drawActor({ x: 222, y: 128, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: -1 });
        }
      }

      // ===== 3. 隱藏真結局 XIII：【晨星破曉・雙星並輝】 =====
      else if (key === 'twin_stars_dawn') {
        if (curAct === 0) {
          drawSky(['#060b19', '#0f172a', '#1e293b']);
          // 雙星共振雙螺旋星芒與擴散聲波
          const pulse = (t % 42) * 0.95;
          ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(160, 40, 10 + pulse, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(0, 245, 212, 0.5)';
          ctx.beginPath(); ctx.arc(160, 40, 22 + pulse * 0.75, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffd166'; ctx.fillRect(156, 36, 8, 8);
          ctx.fillStyle = '#00f5d4'; ctx.fillRect(142, 38, 4, 4); ctx.fillRect(174, 38, 4, 4);
          // B2 防爆閘門亮起全線通行綠燈
          drawBox(18, 64, 58, 74, '#1e293b');
          ctx.fillStyle = '#00f5d4'; ctx.fillRect(41, 84, 12, 20);
          drawBox(0, 138, 320, 52, '#0f172a');
          drawActor({ x: 86, y: 138, hair: '#1d3557', coat: '#2d3142', facing: 1 }); // 灰鴿
          drawActor({ x: 118, y: 138, hair: '#415a77', coat: '#2b4c7e', facing: 1 }); // 老周
          drawActor({ x: 154, y: 138, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 }); // 林默
          // 陳科長摘下徽章並將北境釋放令留在桌案上
          drawBox(234, 116, 46, 22, '#3f2e21');
          ctx.fillStyle = '#fff3b0'; ctx.fillRect(244, 112, 16, 4);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(264, 113, 4, 3);
          drawActor({ x: 212, y: 138, hair: '#1f2421', coat: '#1e293b', facing: -1 });
          drawParticles(24, '#ffd166', 0.15, -0.45, 1, 138);
        } else if (curAct === 1) {
          drawSky(['#f97316', '#fb923c', '#fde047']);
          drawBox(0, 134, 320, 56, '#f1f5f9');
          // 北境專列駛入中央站台，總編沈默舟與林默舉起《晨星報》復刊特刊
          drawBox(8, 82, 74, 52, '#1e293b');
          ctx.fillStyle = '#fde047'; ctx.fillRect(68, 94, 9, 9);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(8, 114, 74, 5);
          drawActor({ x: 92, y: 134, hair: '#cbd5e1', coat: '#475569', facing: 1 }); // 總編沈默舟
          drawActor({ x: 120, y: 134, hair: '#2b2d42', coat: '#3c4f3d', prop: 'newspaper', facing: 1 }); // 林默
          // 母親、小語與端熱粥的王大姐相擁重逢
          drawActor({ x: 184, y: 134, hair: '#9ca3af', coat: '#588157', facing: 1 });
          drawActor({ x: 210, y: 134, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: 1 });
          drawActor({ x: 244, y: 134, hair: '#5c4033', coat: '#6d597a', prop: 'porridge', facing: -1 });
          drawParticles(28, 'rgba(255,255,255,0.75)', 0.25, -0.5, 1, 134);
        } else {
          drawSky(['#0ea5e9', '#38bdf8', '#bae6fd']);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(258, 28, 18, 0, Math.PI * 2); ctx.fill();
          drawBox(0, 132, 320, 58, '#65a30d');
          // 拆除的高牆與迎風招展的晨星赤紅旗幟
          drawBox(124, 114, 72, 18, '#64748b');
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(156, 68, 2, 46);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(158, 68, 30, 17);
          ctx.fillStyle = '#fde047'; ctx.fillRect(169, 73, 7, 7);
          // 蘇菲母女演奏《晨星小夜曲》
          drawActor({ x: 76, y: 132, hair: '#3d2c2e', coat: '#3a5a40', prop: 'violin', facing: 1 });
          drawActor({ x: 102, y: 132, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: 1 });
          drawActor({ x: 214, y: 132, hair: '#2b2d42', coat: '#3c4f3d', facing: -1 });
          // 音符與白鴿群飛越天際線
          for (let b = 0; b < 6; b++) {
            const bx = 42 + b * 44 + ((t * 0.5) % 32);
            const by = 34 + (b % 2) * 14 + Math.sin(t * 0.12 + b) * 3;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx, by, 7, 3);
            ctx.fillRect(bx + 2, by - 2, 3, 2);
          }
        }
      }

      // ===== 4. 高階分支：革命法庭雙重背叛清算 =====
      else if (isTribunal) {
        if (curAct === 0) {
          drawSky(['#11131a', '#1c202b', '#282e3d']);
          drawBox(22, 26, 98, 112, '#1e293b');
          drawBox(138, 54, 42, 52, '#991b1b', '#f8fafc');
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(144, 62, 30, 4);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(150, 84, 18, 14);
          drawBox(0, 138, 320, 52, '#0f172a');
          drawActor({ x: 194, y: 138, hair: '#334155', coat: '#334155', scarf: '#dc2626', facing: 1 });
          drawActor({ x: 234, y: 138, hair: '#2b2d42', coat: '#3c4f3d', facing: -1 });
        } else if (curAct === 1) {
          drawSky(['#0b0d12', '#151922', '#202634']);
          drawBox(0, 138, 320, 52, '#1e293b');
          drawBox(108, 108, 104, 30, '#451a03');
          drawActor({ x: 122, y: 108, hair: '#475569', coat: '#1e293b', scarf: '#dc2626', facing: 1 });
          drawActor({ x: 154, y: 108, hair: '#415a77', coat: '#2b4c7e', facing: 1 });
          drawActor({ x: 184, y: 108, hair: '#334155', coat: '#334155', scarf: '#dc2626', facing: -1 });
          drawActor({ x: 152, y: 146, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 });
        } else {
          drawSky(['#06080c', '#0e131c', '#18202e']);
          drawBox(0, 138, 320, 52, '#cbd5e1');
          drawBox(190, 74, 112, 64, '#1e293b');
          drawActor({ x: 132, y: 138, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 });
          drawActor({ x: 162, y: 138, hair: '#334155', coat: '#334155', scarf: '#dc2626', facing: 1 });
          drawParticles(42, '#ffffff', -0.9, 0.85, 1, 138);
        }
      }

      // ===== 5. 高階分支：14pt 不流血光復 & 16pt 戴罪立功 =====
      else if (isBloodless14 || isAtonement16) {
        if (curAct === 0) {
          drawSky(['#1e293b', '#334155', '#64748b']);
          drawBox(0, 136, 320, 54, '#e2e8f0');
          drawActor({ x: 106, y: 136, hair: '#415a77', coat: '#2b4c7e', facing: 1 });
          drawActor({ x: 146, y: 136, hair: '#1e293b', coat: '#334155', facing: -1 });
          ctx.fillStyle = '#475569'; ctx.fillRect(132, 133, 18, 3); // 放下步槍
        } else if (curAct === 1) {
          drawSky(['#f59e0b', '#fbbf24', '#fef08a']);
          drawBox(0, 136, 320, 54, '#e2e8f0');
          drawBox(46, 56, 92, 80, '#334155');
          drawActor({ x: 152, y: 136, hair: '#2b2d42', coat: '#3c4f3d', prop: isAtonement16 ? 'toolbox' : 'newspaper', facing: 1 });
          drawActor({ x: 186, y: 136, hair: '#9ca3af', coat: '#588157', facing: -1 });
        } else {
          drawSky(['#38bdf8', '#7dd3fc', '#bae6fd']);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(254, 28, 16, 0, Math.PI * 2); ctx.fill();
          drawBox(0, 134, 320, 56, '#65a30d');
          drawActor({ x: 128, y: 134, hair: '#2b2d42', coat: '#3c4f3d', prop: isAtonement16 ? 'toolbox' : null, facing: 1 });
          drawActor({ x: 162, y: 134, hair: '#9ca3af', coat: '#588157', facing: -1 });
          drawActor({ x: 188, y: 134, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: -1 });
        }
      }

      // ===== 6. 高階分支：母親單獨離世 / 小語單獨離世 =====
      else if (isMomOnly || isSisOnly) {
        if (curAct === 0) {
          drawSky(['#090d16', '#141c2b', '#1f293d']);
          drawBox(0, 136, 320, 54, '#1e1b18');
          drawBox(188, 106, 94, 30, '#334155'); // 空病榻
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(194, 102, 82, 5);
          if (isMomOnly) {
            drawActor({ x: 136, y: 136, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 });
            drawActor({ x: 162, y: 136, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: 1 });
          } else {
            drawActor({ x: 136, y: 136, hair: '#e2e8f0', coat: '#588157', crouch: true, facing: 1 }); // 母親一夜白髮
            drawActor({ x: 162, y: 136, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 });
          }
        } else if (curAct === 1) {
          drawSky(['#0b111e', '#162033', '#23304a']);
          drawBox(0, 136, 320, 54, '#cbd5e1');
          drawBox(118, 114, 24, 22, '#475569');
          drawActor({ x: 148, y: 136, hair: '#2b2d42', coat: '#3c4f3d', prop: 'flower', crouch: true, facing: -1 });
          drawParticles(40, '#ffffff', -0.8, 0.75, 1, 136);
        } else {
          drawSky(['#0c1424', '#18243c', '#263656']);
          drawBox(0, 136, 320, 54, '#334155');
          drawBox(24, 34, 88, 102, '#1e293b');
          if (isMomOnly) {
            drawActor({ x: 118, y: 136, hair: '#5c4033', coat: '#6d597a', facing: 1 }); // 王大姐牽著小語
            drawActor({ x: 142, y: 136, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', facing: 1 });
            drawActor({ x: 178, y: 136, hair: '#2b2d42', coat: '#3c4f3d', facing: -1 });
          } else {
            drawActor({ x: 136, y: 136, hair: '#e2e8f0', coat: '#588157', facing: 1 });
            drawActor({ x: 172, y: 136, hair: '#2b2d42', coat: '#3c4f3d', facing: -1 });
          }
        }
      }

      ctx.restore();
    };
  }

  // -----------------------------------------------------------------------
  // 八、修復 Dev 面板全 17 種主結局與高階分支預覽快照鎖定（杜絕誤跳風雪餘生）
  // -----------------------------------------------------------------------
  if (typeof enterDevNightBeforeEnding === 'function') {
    const _v810OrigDevEnter = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(endingKey) {
      _v810OrigDevEnter.apply(this, arguments);

      if (endingKey === 'young_hawk') {
        state.harmony = 92;
        state.credits = 190;
        state.stats.rebelSignalsSent = 0;
        state.totalArrestedAllDays = 6;
        state.arrestedRebelCount = 2;
      } else if (endingKey === 'southern_post') {
        state.harmony = 68;
        state.credits = 135;
        state.stats.rebelSignalsSent = 1;
        state.moralAllowedCount = 3;
        state.totalArrestedAllDays = 1;
        state.arrestedRebelCount = 0;
      } else if (endingKey === 'border_ferryman') {
        state.harmony = 52;
        state.credits = 145;
        state.stats.rebelSignalsSent = 5;
        state._laoZhouHelped = 2;
        state.arrestedRebelCount = 0;
      } else if (endingKey === 'rebellion_bloodless') {
        state.devLockedEndingKey = 'rebellion_victory';
        state.harmony = 64;
        state.credits = 135;
        state.stats.rebelSignalsSent = 14;
        state.arrestedRebelCount = 0;
      } else if (endingKey === 'rebellion_redemption') {
        state.devLockedEndingKey = 'rebellion_victory';
        state.harmony = 48;
        state.credits = 110;
        state.stats.rebelSignalsSent = 16;
        state.arrestedRebelCount = 2;
        state.totalArrestedAllDays = 2;
      } else if (endingKey === 'tribunal_liquidation') {
        state.devLockedEndingKey = 'harmony_zero';
        state._isTribunalLiquidation = true;
        state.harmony = 83;
        state.credits = 127;
        state.stats.rebelSignalsSent = 11;
        state.arrestedRebelCount = 2;
        state.totalArrestedAllDays = 2;
      } else if (endingKey === 'twin_stars_dawn') {
        state.devLockedEndingKey = 'twin_stars_dawn';
        state.harmony = 76;
        state.credits = 155;
        state.stats.rebelSignalsSent = 12;
        state.arrestedRebelCount = 0;
        state._laoZhouHelped = 3;
        const arcs = ensureSerialArcsState();
        arcs.violinist = 'done_good';
        arcs.miner = 'done_good';
        arcs.whistleblower = 'done_good';
        arcs.zhouNet = 2;
      }

      const lockedKey = state.devLockedEndingKey || endingKey;
      state._devSimulatedSnapshot = {
        endingKey: lockedKey,
        day: state.day,
        harmony: state.harmony,
        credits: state.credits,
        momHealth: state.family.momHealth,
        sisHealth: state.family.sisHealth,
        totalArrestedAllDays: state.totalArrestedAllDays,
        moralAllowedCount: state.moralAllowedCount,
        totalBribesTaken: state.totalBribesTaken,
        stats: { ...state.stats },
        decisionLog: [...state.decisionLog]
      };
    };
  }

  // -----------------------------------------------------------------------
  // 九、開發者模式（DEV）第四區快捷控制綁定
  // -----------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t) return;

    if (t.closest('#btn-dev-unlock-dossiers')) {
      unlockAllDossiersManual();
      if (typeof showToast === 'function') showToast('🔓 已解鎖全部 8 份絕密卷宗並滿足跨週目認知門檻！');
    } else if (t.closest('#btn-dev-reset-dossiers')) {
      resetAllDossiersManual();
      if (typeof showToast === 'function') showToast('🔒 已重置絕密卷宗室解鎖進度。');
    } else if (t.closest('#btn-dev-four-arcs-good')) {
      const arcs = ensureSerialArcsState();
      arcs.violinist = 'done_good';
      arcs.miner = 'done_good';
      arcs.whistleblower = 'done_good';
      arcs.zhouNet = 2;
      state._laoZhouHelped = Math.max(2, state._laoZhouHelped || 0);
      state.stats.rebelSignalsSent = Math.max(12, state.stats.rebelSignalsSent || 0);
      state.arrestedRebelCount = 0;
      if (state.family) {
        state.family.momHealth = Math.max(85, state.family.momHealth);
        state.family.sisHealth = Math.max(85, state.family.sisHealth);
      }
      if (typeof updateHUD === 'function') updateHUD();
      if (typeof showToast === 'function') showToast('🌟 已設為「四條多日人物線全善終＋起義12pt＋零無辜逮捕」狀態！');
    } else if (t.closest('#btn-dev-trigger-crisis')) {
      const devModal = document.getElementById('modal-dev');
      if (devModal) devModal.classList.add('hidden');
      triggerMidShiftCrisis(Math.max(2, Math.min(6, state.day || 2)));
    } else if (t.closest('#btn-dev-reset-hearth')) {
      state._hearthInteractedTonight = false;
      refreshNightHearthUI();
      if (typeof showToast === 'function') showToast('🕯️ 已重置今晚 404B 家人陪伴冷卻！');
    } else if (t.closest('#btn-dev-spawn-serial')) {
      const devModal = document.getElementById('modal-dev');
      if (devModal) devModal.classList.add('hidden');
      const tpl = buildSerialArcPacketForDay(state.day || 1) || buildSerialArcPacketForDay(2);
      if (tpl && typeof spawnPacket === 'function') {
        spawnPacket(tpl);
        if (typeof showToast === 'function') showToast('🎻 已投放今日多日追蹤人物線封包！');
      }
    } else if (t.closest('[data-dev-ending="twin_stars_dawn"]')) {
      unlockAllDossiersManual(false);
      if (typeof enterDevNightBeforeEnding === 'function') {
        enterDevNightBeforeEnding('twin_stars_dawn');
      }
    } else if (t.closest('#btn-dev-full-ink-clean')) {
      state.ink = state.maxInk || 100;
      state.dailyAuditPenalties = [];
      if (state.stats) state.stats.mistakeCount = 0;
      if (typeof updateDashboardUI === 'function') updateDashboardUI();
      if (typeof showToast === 'function') showToast('⚡ 已回滿 100% 終端算力，並清空今日違規罰單與失誤紀錄！');
    } else if (t.closest('#btn-dev-family-both')) {
      state.motherDead = false;
      state.xiaoyuDead = false;
      state.family.momHealth = 85;
      state.family.sisHealth = 85;
      state.family.foodLevel = 85;
      if (typeof updateDashboardUI === 'function') updateDashboardUI();
      if (typeof showToast === 'function') showToast('🏠 已切換為【雙親健在狀態】（母 85% / 妹 85% / 營養 85%）');
    } else if (t.closest('#btn-dev-family-nomom')) {
      state.motherDead = true;
      state.xiaoyuDead = false;
      state.family.momHealth = 0;
      state.family.sisHealth = Math.max(60, state.family.sisHealth || 65);
      if (typeof updateDashboardUI === 'function') updateDashboardUI();
      if (typeof showToast === 'function') showToast('🕯️ 已切換為【單親線・喪母獨撫小語】狀態！', 'warn');
    } else if (t.closest('#btn-dev-family-nosis')) {
      state.motherDead = false;
      state.xiaoyuDead = true;
      state.family.momHealth = Math.max(60, state.family.momHealth || 65);
      state.family.sisHealth = 0;
      if (typeof updateDashboardUI === 'function') updateDashboardUI();
      if (typeof showToast === 'function') showToast('🧸 已切換為【單親線・喪妹伴母】狀態！', 'warn');
    } else if (t.closest('#btn-dev-unlock-all-18')) {
      const allKeys = [
        'harmony_zero', 'tribunal_liquidation', 'family_perished', 'family_perished_mom', 'family_perished_sis',
        'rebellion_victory', 'rebellion_bloodless', 'rebellion_redemption', 'loyal_director', 'young_hawk',
        'winter_survivor', 'southern_post', 'border_ferryman', 'black_gold_tycoon', 'double_agent_ghost',
        'truth_martyr', 'silent_watchman', 'twin_stars_dawn'
      ];
      state.unlockedEndings = Array.from(new Set([...(state.unlockedEndings || []), ...allKeys]));
      try { localStorage.setItem('neo_autoria_unlocked_endings_v1', JSON.stringify(state.unlockedEndings)); } catch (err) {}
      if (typeof updateArchiveBadges === 'function') updateArchiveBadges();
      if (typeof showToast === 'function') showToast('🏆 已一鍵解鎖全 18 種終局圖鑑！');
    } else if (t.closest('[data-dev-spawn-type]')) {
      const btn = t.closest('[data-dev-spawn-type]');
      const wantType = btn.getAttribute('data-dev-spawn-type');
      const devModal = document.getElementById('modal-dev');
      if (devModal) devModal.classList.add('hidden');
      if (!state.isShiftRunning && typeof startShift === 'function') {
        startShift(state.day || 1, false);
      }
      const candidates = (typeof PACKET_POOL !== 'undefined' ? PACKET_POOL : []).filter(p => p.type === wantType);
      const pick = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : null;
      if (pick && typeof spawnPacket === 'function') {
        spawnPacket(pick);
        if (typeof showToast === 'function') showToast(`📨 已即時投放【${wantType}】測試封包，點擊它可查看藍字實時反饋！`);
      }
    }
  });

  // 初始化徽章數量 (0/8)
  updateArchiveBadgesV810();
})();


// =========================================================================
// v8.40 終極修正包：DEV 自動暫停、真結局 XIII 零回退鎖定與全系統動畫升級
// =========================================================================
(function initV830MasterFixes() {
  // 1. 註冊真結局 XIII 第七夜前夕預設與窗景氛圍，徹底切斷 winter_survivor 回退
  if (typeof FINAL_EVE_PRESETS !== 'undefined') {
    FINAL_EVE_PRESETS.twin_stars_dawn = {
      title: '🌟 第七日午夜 23:58 // 雙星共振頻段已全線鎖定',
      desc: '塔內防爆閘門的控制燈轉為青金色，城市各區的閣樓窗戶正一盞接一盞亮起微光——灰鴿、老周與《晨星報》總編都在等待你按下最終同步鍵！',
      windowMood: 'twin_stars',
      note: '🌟 夜空中兩顆晨星交會出金色光暈，404B 樓下傳來市民低聲傳唱《晨星小夜曲》的旋律……'
    };
  }

  // 2. 強化國宅 404B 夜間窗景渲染：支援真結局 XIII「雙星交會＋全城點燈」專屬夜景
  if (typeof renderNightWindowCanvas === 'function') {
    const _v830OrigNightWindow = renderNightWindowCanvas;
    renderNightWindowCanvas = function() {
      const endingKey = (state.day >= 7 && typeof resolveDay7EndingKey === 'function') ? resolveDay7EndingKey() : null;
      if (endingKey === 'twin_stars_dawn') {
        const cvs = document.getElementById('night-window-canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const w = cvs.width, h = cvs.height;
        const t = performance.now() * 0.001;
        ctx.fillStyle = '#060c1c';
        ctx.fillRect(0, 0, w, h);
        // 天際破曉金藍漸層
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#09152e');
        grad.addColorStop(0.65, '#162d50');
        grad.addColorStop(1, '#3b2f1e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // 雙星交會光暈
        const pulse = 0.85 + Math.sin(t * 2.4) * 0.15;
        ctx.fillStyle = `rgba(255, 209, 102, ${0.25 * pulse})`;
        ctx.beginPath(); ctx.arc(w * 0.72, h * 0.24, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(w * 0.72 - 2, h * 0.24 - 2, 4, 4);
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(w * 0.72 + 5, h * 0.24 + 2, 3, 3);
        // 遠景剪影與全城亮起的萬家燈火
        for (let i = 0; i < 14; i++) {
          const bw = 24 + (i % 3) * 8;
          const bh = 38 + ((i * 19) % 44);
          const bx = i * 26 - 4;
          ctx.fillStyle = '#0a1120';
          ctx.fillRect(bx, h - bh, bw, bh);
          ctx.fillStyle = (i + Math.floor(t)) % 2 === 0 ? '#ffd166' : '#fde047';
          ctx.fillRect(bx + 6, h - bh + 8, 3, 3);
          ctx.fillRect(bx + 14, h - bh + 16, 3, 3);
        }
        return;
      }
      return _v830OrigNightWindow.apply(this, arguments);
    };
  }

  // 3. 強化審查工作站背景動態：高和諧冷白探照燈 / 高起義屋頂暗號信標
  if (typeof renderCityscapeCanvas === 'function') {
    const _v830OrigCityscape = renderCityscapeCanvas;
    renderCityscapeCanvas = function() {
      _v830OrigCityscape.apply(this, arguments);
      const cvs = document.getElementById('cityscape-canvas');
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      const w = cvs.width, h = cvs.height;
      const t = performance.now() * 0.001;
      const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
      if (sig >= 8) {
        // 遠處屋頂起義暗號紅點節拍閃爍
        const beat = Math.sin(t * 4.2) > 0.2;
        if (beat) {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
          ctx.fillRect(w * 0.18, h * 0.42, 3, 3);
          ctx.fillRect(w * 0.78, h * 0.36, 3, 3);
          ctx.restore();
        }
      }
    };
  }

  // 4. 操作 DEV 面板時自動暫停遊戲；關閉 DEV 面板時自動恢復先前流速
  function isDevModalOpen() {
    const m = document.getElementById('modal-dev');
    return Boolean(m && !m.classList.contains('hidden'));
  }

  function pauseGameForDev() {
    if (state._devAutoPaused) return;
    state._prevTimeScaleBeforeDev = (typeof state.devTimeScale === 'number') ? state.devTimeScale : 1.0;
    state.devTimeScale = 0;
    state._devAutoPaused = true;
    const lbl = document.getElementById('dev-val-speed');
    if (lbl) lbl.textContent = '0.0x (DEV暫停)';
  }

  function resumeGameAfterDev() {
    if (!state._devAutoPaused) return;
    const prev = (typeof state._prevTimeScaleBeforeDev === 'number' && state._prevTimeScaleBeforeDev > 0)
      ? state._prevTimeScaleBeforeDev
      : 1.0;
    state.devTimeScale = prev;
    state._devAutoPaused = false;
    const lbl = document.getElementById('dev-val-speed');
    if (lbl) lbl.textContent = `${state.devTimeScale.toFixed(1)}x`;
  }

  if (typeof openDevModal === 'function') {
    const _v830OrigOpenDev = openDevModal;
    openDevModal = function() {
      pauseGameForDev();
      return _v830OrigOpenDev.apply(this, arguments);
    };
  }

  // 監聽 modal-dev 的 class 變化（無論透過 ✖ 關閉、快捷鍵 ~ / F9 或任何按鈕關閉都會自動恢復流速）
  document.addEventListener('DOMContentLoaded', () => {
    const devModal = document.getElementById('modal-dev');
    if (devModal && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        if (devModal.classList.contains('hidden')) {
          resumeGameAfterDev();
        } else {
          pauseGameForDev();
        }
      });
      obs.observe(devModal, { attributes: true, attributeFilter: ['class'] });
    }
  });

  // 5. 讓開場動畫與結局動畫在 DEV 暫停時同步凍結幀數，避免在調整數值時背景偷跑跳幕
  if (typeof renderCutsceneCanvas === 'function') {
    const _v830OrigCutscene = renderCutsceneCanvas;
    renderCutsceneCanvas = function() {
      if (isDevModalOpen() || state.devTimeScale === 0) {
        const prevPaused = state.cutscene.paused;
        state.cutscene.paused = true;
        _v830OrigCutscene.apply(this, arguments);
        state.cutscene.paused = prevPaused;
        return;
      }
      return _v830OrigCutscene.apply(this, arguments);
    };
  }

  if (typeof renderEndingCinemaCanvas === 'function') {
    const _v830OrigEndingCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      if (isDevModalOpen() || state.devTimeScale === 0) {
        // 暫停推進 tick，保持當前分鏡畫面靜止展示
        const savedTick = state.endingAnim.tick;
        _v830OrigEndingCinema.apply(this, arguments);
        state.endingAnim.tick = savedTick;
        return;
      }
      return _v830OrigEndingCinema.apply(this, arguments);
    };
  }

  // 6. 確保檔案室回看或重播高階分支時保留專屬狀態旗標
  if (typeof openEndingCinema === 'function') {
    const _v830OrigOpenCinema = openEndingCinema;
    openEndingCinema = function(key, fromArchive = false) {
      if (key === 'tribunal_liquidation') {
        state._isTribunalLiquidation = true;
        key = 'harmony_zero';
      }
      return _v830OrigOpenCinema.call(this, key, fromArchive);
    };
  }
})();



// =========================================================================
// v8.40 全量劇情邏輯閉環與同主項目高階分支差異化演出引擎
// =========================================================================
(function initNeoAutoriaV840DirectorCut() {
  // 1. 記錄單親離世具體原因（mom / sis / both）與誤捕無辜次數
  if (typeof handleArrestAction === 'function') {
    const _v840OrigArrest = handleArrestAction;
    handleArrestAction = function() {
      const pkt = (typeof getSelectedPacket === 'function') ? getSelectedPacket() : null;
      const prevMistakes = (state.stats && state.stats.mistakeCount) || 0;
      const res = _v840OrigArrest.apply(this, arguments);
      const newMistakes = (state.stats && state.stats.mistakeCount) || 0;
      if (pkt && newMistakes > prevMistakes) {
        state._innocentArrestedCount = (state._innocentArrestedCount || 0) + 1;
      }
      if (pkt && pkt.dossier && pkt.dossier.idCode === 'WANTED-7702') {
        state._scarfaceLiuArrested = true;
      }
      return res;
    };
  }

  // 2. 刀疤劉（劉黑虎）白天若已被捕，夜晚黑市提示自動切換為副手暗線供貨，杜絕邏輯穿幫
  if (typeof updateNightShopUI === 'function') {
    const _v840OrigNightShop = updateNightShopUI;
    updateNightShopUI = function() {
      _v840OrigNightShop.apply(this, arguments);
      if (state._scarfaceLiuArrested) {
        const bribeEl = document.getElementById('bribe-offer-text');
        if (bribeEl && bribeEl.textContent) {
          bribeEl.textContent = bribeEl.textContent.replace('第 1 區商會', '劉黑虎殘餘副手與第 1 區商會');
        }
      }
    };
  }

  // 3. 擴充 resolveDay7EndingKey：正常遊玩亦可自然進入高階分支並記錄精確分支識別碼
  if (typeof resolveDay7EndingKey === 'function') {
    const _v840OrigResolve = resolveDay7EndingKey;
    resolveDay7EndingKey = function() {
      const baseKey = _v840OrigResolve.apply(this, arguments);

      // 判定單親離世細分
      if (baseKey === 'family_perished' && state.family) {
        const momDead = state.family.momHealth <= 0;
        const sisDead = state.family.sisHealth <= 0;
        if (momDead && !sisDead) state._familyPerishedCause = 'mom';
        else if (sisDead && !momDead) state._familyPerishedCause = 'sis';
        else state._familyPerishedCause = 'both';
      }

      // 判定革命法庭清算（濫捕無辜 >= 3 次或雙重背叛）
      if (baseKey === 'harmony_zero') {
        if ((state._innocentArrestedCount || 0) >= 3 || ((state.arrestedRebelCount || 0) >= 2 && (state.stats.rebelSignalsSent || 0) >= 8)) {
          state._isTribunalLiquidation = true;
        }
      }

      // 判定全城解放高階分支（不流血光復 vs 贖罪黎明）
      if (baseKey === 'rebellion_victory') {
        const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
        const arrestedTotal = state.totalArrestedAllDays || 0;
        if (arrestedTotal === 0 && sig >= 12) {
          state._rebellionSubBranch = 'bloodless';
        } else if (arrestedTotal >= 2 && sig >= 14) {
          state._rebellionSubBranch = 'redemption';
        } else {
          state._rebellionSubBranch = 'standard';
        }
      }

      return baseKey;
    };
  }

  // 4. 動態覆寫同主項目不同分支的標題、印章、正文與後日談，使其與常規路線截然不同
  function getBranchEndingOverride(key) {
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const perishCause = state._familyPerishedCause || 'both';
    const subReb = state._rebellionSubBranch || (sig >= 16 ? 'redemption' : (sig >= 14 ? 'bloodless' : 'standard'));

    if (key === 'harmony_zero' && state._isTribunalLiquidation) {
      return {
        archiveHeader: '🏁 終局存檔 I-B // TRIBUNAL LIQUIDATION',
        docCode: '🪪 檔案狀態 // #NA-404-771 [革命法庭公審・雙重背叛]',
        docSubject: '對象：林默 ｜ 罪名：簽發無辜者逮捕令並投機倒戈',
        title: '結局 I-B：【鐵幕清洗・革命法庭清算】',
        body: '起義軍攻入中央監視塔後，在 404 號檔案櫃深處翻出了你親筆蓋印的紅色逮捕令存根。面對昔日被你親手送進看守所的工友與市民，革命特別法庭當庭宣判剝奪你的赦免資格，將你押入北境苦役營服刑贖罪。',
        stamp: '【雙重背叛】',
        stampColor: '#c77dff',
        epilogueNotes: [
          { tag: '⚖️ 特別法庭檔案室', text: '那疊蓋著你私人印鑑的逮捕存根被陳列在公審台前，成為歷史轉折中無法抹去的污點。' },
          { tag: '⛓️ 鐵窗兩側的對視', text: '押解途中經過看守所鐵柵欄時，你與昔日被你誤捕的市民隔欄相望，彼此沉默無言。' }
        ]
      };
    }

    if (key === 'family_perished' && perishCause === 'mom') {
      return {
        archiveHeader: '🏁 終局存檔 II-B // CASE CLOSED [MOTHER]',
        docCode: '🪪 檔案狀態 // #NA-404-771 [家屬部分註銷・獨撫幼妹]',
        docSubject: '對象：母親（已故）、林小語（存活・重度氣喘）',
        title: '結局 II-B：【寒夜永訣・孤雛寒夜】',
        body: '母親把最後一塊無煙煤與配給黑麵包全留給了小語，自己卻在零下二十度的寒夜裡因風濕併發衰竭離世。你強忍悲痛將母親安葬在城西雪塚，白天戴上冷酷面具準時上工，深夜則守在爐火旁替小語一口口熬藥。',
        stamp: '【孤雛寒夜】',
        stampColor: '#48cae4',
        epilogueNotes: [
          { tag: '🧣 未織完的紅圍巾', text: '母親枕邊還留著半條剛起針的紅毛線圍巾與生鏽的針線盒，如今成了小語最貼身的護身符。' },
          { tag: '🚪 402B 的暖湯', text: '王大姐得知噩耗後每天傍晚都會端來一碗熱小米粥，替你照看獨自在家的妹妹小語。' }
        ]
      };
    }

    if (key === 'family_perished' && perishCause === 'sis') {
      return {
        archiveHeader: '🏁 終局存檔 II-C // CASE CLOSED [SISTER]',
        docCode: '🪪 檔案狀態 // #NA-404-771 [家屬部分註銷・幼妹亡故]',
        docSubject: '對象：林小語（已故・急性呼吸衰竭）、母親（存活）',
        title: '結局 II-C：【寒夜永訣・熄滅的太陽】',
        body: '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸。一夜白髮的母親終日緊抱著小語的舊布偶枯坐窗前；而你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度。',
        stamp: '【熄滅的太陽】',
        stampColor: '#94a3b8',
        epilogueNotes: [
          { tag: '🧸 窗台上的舊布偶', text: '母親把小語畫滿太陽的塗鴉本整齊疊在床頭，每天擦拭著那隻褪色的絨毛小熊。' },
          { tag: '🖤 冰封的 404 終端', text: '此後你塗銷每一份求助通訊時連眉毛都不曾動一下，整個真理部都畏懼這位沉默的黑衣審查員。' }
        ]
      };
    }

    if (key === 'rebellion_victory' && subReb === 'bloodless') {
      return {
        archiveHeader: '🏁 終局存檔 III-B // BLOODLESS DAWN',
        docCode: '🪪 檔案狀態 // #NA-404-771 [零誤捕・和平光復勳章]',
        docSubject: '對象：林默、老周及全城和平請願市民',
        title: '結局 III-B：【全城解放・零血黎明】',
        body: '七天執勤期間你未曾誤捕過任何一名無辜市民，全城民心在暗號串聯下高度凝聚。第七日午夜廣播響起時，守衛監視塔的年輕士兵在市民歌聲與傳單感召下主動將步槍整齊放上雪地，新奧托里亞迎來了未流一滴血的和平黎明！',
        stamp: '【零血黎明】',
        stampColor: '#00f5d4',
        epilogueNotes: [
          { tag: '🕊️ 雪地上的步槍', text: '中央廣場沒有留下任何彈殼，士兵與市民圍坐在篝火旁交換熱茶與《晨星報》復刊號外。' },
          { tag: '☀️ 陽光下的頭版', text: '《晨星報》復刊頭版以大字印著《零流血的黎明》，母親與小語在無高牆的街道上迎著朝陽漫步。' }
        ]
      };
    }

    if (key === 'rebellion_victory' && subReb === 'redemption') {
      return {
        archiveHeader: '🏁 終局存檔 III-C // ATONEMENT DAWN',
        docCode: '🪪 檔案狀態 // #NA-404-771 [戴罪立功・贖罪重建者]',
        docSubject: '對象：林默 ｜ 戰後職務：市政基礎設施重建志願隊員',
        title: '結局 III-C：【全城解放・贖罪黎明】',
        body: '儘管執勤初期你曾迫於壓力簽發過逮捕令，但在關鍵時刻你冒死連發高強度起義密電，並在特警破門前冒著高壓電火花親手拉斷監視塔主電源閘門。光復後你主動放棄一切榮譽頭銜，背起工具箱投入拆除高牆與重建家園的行列。',
        stamp: '【戴罪立功】',
        stampColor: '#f4a261',
        epilogueNotes: [
          { tag: '⚡ 焦黑的 404 主電閘', text: '那雙被高壓電弧灼傷的掌心，成為你洗刷過往罪責、換取工人糾察隊寬恕的最直接證明。' },
          { tag: '🌱 高牆遺址的新芽', text: '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，靜靜守護這座重生的城市。' }
        ]
      };
    }

    return null;
  }

  if (typeof triggerEnding === 'function') {
    const _v840OrigTriggerEnding = triggerEnding;
    triggerEnding = function(key) {
      _v840OrigTriggerEnding.apply(this, arguments);
      const ov = getBranchEndingOverride(key);
      if (ov) {
        const hdr = document.getElementById('ending-archive-header');
        const codeEl = document.getElementById('ending-doc-code');
        const subjEl = document.getElementById('ending-doc-subject');
        const titleEl = document.getElementById('ending-title');
        const bodyEl = document.getElementById('ending-body');
        const stampEl = document.getElementById('ending-stamp-seal');
        if (hdr) hdr.textContent = ov.archiveHeader;
        if (codeEl) codeEl.textContent = ov.docCode;
        if (subjEl) subjEl.textContent = ov.docSubject;
        if (titleEl) titleEl.textContent = ov.title;
        if (bodyEl) bodyEl.textContent = ov.body;
        if (stampEl) {
          stampEl.textContent = ov.stamp;
          stampEl.style.color = ov.stampColor;
          stampEl.style.borderColor = ov.stampColor;
        }
      }
    };
  }

  // 5. 強化高階分支 4 幕像素動畫（移除 act===3 回退攔截，讓第 4 幕定格也擁有獨立專屬構圖）
  if (typeof renderEndingCinemaCanvas === 'function') {
    const _v840OrigCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

      const key = state.endingAnim.key || 'winter_survivor';
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
      const perishCause = state._familyPerishedCause || 'both';
      const subReb = state._rebellionSubBranch || (sig >= 16 ? 'redemption' : (sig >= 14 ? 'bloodless' : 'standard'));

      const isTribunal = (key === 'harmony_zero' && Boolean(state._isTribunalLiquidation));
      const isBloodless = (key === 'rebellion_victory' && subReb === 'bloodless');
      const isRedemption = (key === 'rebellion_victory' && subReb === 'redemption');
      const isMomOnly = (key === 'family_perished' && perishCause === 'mom');
      const isSisOnly = (key === 'family_perished' && perishCause === 'sis');
      const isCustomKey = ['young_hawk', 'southern_post', 'twin_stars_dawn'].includes(key);

      // 若是第 4 幕定格（act === 3）且屬於高階分支，繪製專屬高解析度定格特寫，不再回退基礎版！
      if (act === 3 && (isTribunal || isBloodless || isRedemption || isMomOnly || isSisOnly || isCustomKey)) {
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.scale(canvas.width / 320, canvas.height / 190);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 320, 190);

        if (isTribunal) {
          ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, 320, 190);
          ctx.fillStyle = '#241b35'; ctx.fillRect(46, 28, 228, 126);
          ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 2; ctx.strokeRect(46, 28, 228, 126);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(68, 44, 184, 10);
          ctx.fillStyle = '#e63946'; ctx.fillRect(68, 64, 92, 6);
          // 斷裂的校對筆
          ctx.fillStyle = '#ffd166'; ctx.fillRect(112, 104, 42, 6);
          ctx.fillRect(162, 108, 38, 6);
        } else if (isMomOnly) {
          ctx.fillStyle = '#0a1420'; ctx.fillRect(0, 0, 320, 190);
          // 窗台、小白花與紅圍巾
          ctx.fillStyle = '#1e293b'; ctx.fillRect(64, 24, 192, 112);
          ctx.fillStyle = '#334155'; ctx.fillRect(48, 136, 224, 16);
          ctx.fillStyle = '#e63946'; ctx.fillRect(88, 124, 56, 12);
          ctx.fillStyle = '#52b788'; ctx.fillRect(198, 112, 3, 24);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(194, 106, 11, 8);
        } else if (isSisOnly) {
          ctx.fillStyle = '#0b0e14'; ctx.fillRect(0, 0, 320, 190);
          // 靜止的塗鴉本與舊布偶
          ctx.fillStyle = '#27272a'; ctx.fillRect(52, 118, 216, 36);
          ctx.fillStyle = '#fef3c7'; ctx.fillRect(84, 94, 68, 24);
          ctx.fillStyle = '#f59e0b'; ctx.fillRect(108, 100, 14, 12);
          ctx.fillStyle = '#b45309'; ctx.fillRect(184, 86, 26, 32);
        } else if (isBloodless) {
          ctx.fillStyle = '#072227'; ctx.fillRect(0, 0, 320, 190);
          // 陽光下的《晨星報》頭版《零流血的黎明》
          ctx.fillStyle = '#fef9c3'; ctx.fillRect(72, 22, 176, 136);
          ctx.fillStyle = '#0d9488'; ctx.fillRect(86, 34, 148, 16);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(86, 60, 148, 8);
          ctx.fillStyle = '#f59e0b'; ctx.fillRect(86, 78, 66, 62);
          ctx.fillStyle = '#475569'; ctx.fillRect(162, 78, 72, 6);
          ctx.fillRect(162, 92, 72, 6);
          ctx.fillRect(162, 106, 72, 6);
        } else if (isRedemption) {
          ctx.fillStyle = '#1c120c'; ctx.fillRect(0, 0, 320, 190);
          // 夕陽下掛在老牆上的破損腳鐐與新樹苗
          ctx.fillStyle = '#fb923c'; ctx.fillRect(0, 0, 320, 118);
          ctx.fillStyle = '#57534e'; ctx.fillRect(0, 118, 320, 72);
          ctx.fillStyle = '#78716c'; ctx.fillRect(58, 56, 64, 62);
          ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(90, 82, 12, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#15803d'; ctx.fillRect(204, 84, 4, 34);
          ctx.fillStyle = '#4ade80'; ctx.fillRect(194, 72, 24, 16);
        } else if (key === 'twin_stars_dawn') {
          ctx.fillStyle = '#081226'; ctx.fillRect(0, 0, 320, 190);
          // 雙星交會破曉天際與萬家燈火
          ctx.fillStyle = '#ffd166'; ctx.fillRect(148, 34, 10, 10);
          ctx.fillStyle = '#00f5d4'; ctx.fillRect(166, 40, 8, 8);
          for (let i = 0; i < 12; i++) {
            const bh = 44 + ((i * 23) % 48);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(i * 28, 168 - bh, 24, bh);
            ctx.fillStyle = '#fde047'; ctx.fillRect(i * 28 + 6, 176 - bh, 4, 4);
            ctx.fillRect(i * 28 + 14, 184 - bh, 4, 4);
          }
        } else {
          ctx.restore();
          return _v840OrigCinema.apply(this, arguments);
        }

        ctx.restore();
        return;
      }

      return _v840OrigCinema.apply(this, arguments);
    };
  }
})();



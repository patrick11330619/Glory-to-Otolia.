// [MODULE 05/05] js/05-master-director.js — v9.10 總控中樞（開頭8幕HD・18路線零回退・桌面HiDPI・DEV鎖）
// =========================================================================
// v9.10 統一精簡引擎（開頭8幕HD導讀・18路線零回退過場總控・狀態淨化・桌面HiDPI）
// =========================================================================
(function initNeoAutoriaV910UnifiedEngine() {
  // 1. 電腦 HiDPI 畫布自適應
  function syncHighResCanvas(canvas, baseW = 1920, baseH = 1080) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(baseW * (dpr > 1 ? 1.25 : 1));
    const h = Math.round(baseH * (dpr > 1 ? 1.25 : 1));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return canvas.getContext('2d');
  }

  // 2. 跨局與 DEV 狀態淨化
  function resetAllTransientBranchFlags() {
    state.devLockedEndingKey = null;
    state._devSimulatedSnapshot = null;
    state._lockedVerdictExactKey = null;
    state._isTribunalLiquidation = false;
    state._familyPerishedCause = 'both';
    state._rebellionSubBranch = 'standard';
    state._boughtRebelSignalNight = false;
    state._excessRebelBonusApplied = false;
    state._v680BloodlessRewarded = false;
  }

  if (typeof resetGameStateAndReturnLobby === 'function') {
    const _origResetLobby = resetGameStateAndReturnLobby;
    resetGameStateAndReturnLobby = function() {
      resetAllTransientBranchFlags();
      return _origResetLobby.apply(this, arguments);
    };
  }

  // 3. 18 條路線唯一路由映射（精確鍵名 <-> 基礎字典鍵名）
  function getExact18RouteKey(rawKey) {
    const k = rawKey
      || (state.endingAnim && state.endingAnim.exactRouteKey)
      || (state.verdict && state.verdict.exactRouteKey)
      || state.devLockedEndingKey
      || (state.endingAnim && state.endingAnim.key)
      || 'winter_survivor';

    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const cause = state._familyPerishedCause || 'both';

    if (k === 'tribunal_liquidation' || (k === 'harmony_zero' && state._isTribunalLiquidation)) return 'tribunal_liquidation';
    if (k === 'family_perished_mom' || (k === 'family_perished' && cause === 'mom')) return 'family_perished_mom';
    if (k === 'family_perished_sis' || (k === 'family_perished' && cause === 'sis')) return 'family_perished_sis';
    if (k === 'rebellion_bloodless' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'bloodless')) return 'rebellion_bloodless';
    if (k === 'rebellion_redemption' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'redemption')) return 'rebellion_redemption';
    if (k === 'rebellion_victory') {
      if ((state.totalArrestedAllDays || 0) === 0 && sig >= 12) return 'rebellion_bloodless';
      if (((state.arrestedRebelCount || 0) >= 1 || (state.totalArrestedAllDays || 0) >= 2) && sig >= 14) return 'rebellion_redemption';
    }
    return k;
  }

  function toBaseDictKey(exactKey) {
    if (exactKey === 'tribunal_liquidation') return 'harmony_zero';
    if (exactKey === 'family_perished_mom' || exactKey === 'family_perished_sis') return 'family_perished';
    if (exactKey === 'rebellion_bloodless' || exactKey === 'rebellion_redemption') return 'rebellion_victory';
    return exactKey;
  }

  // 4. 開頭 8 幕完整世界觀導讀
  const INTRO_ACTS_8 = [
    {
      title: '第一幕：1984 寒冬・高牆之下的新奧托里亞',
      subtitle: '1984 年寒冬，極權國家新奧托里亞實施全面言論封鎖與「和諧評分」配給制；沒有通過審查的文字，連同寫字的人都會在深夜消失。'
    },
    {
      title: '第二幕：《晨星報》查封夜・燃燒的鉛字',
      subtitle: '三天前深夜，你任職的獨立報社《晨星報》在印刷揭露配給黑幕的特刊前夕遭真理部查封；輪轉機被貼上封條，特警衝進排字間焚毀鉛版。'
    },
    {
      title: '第三幕：密室託付・總編的銅鑰與暗碼表',
      subtitle: '被特警押走前的一瞬，總編沈默舟趁濃煙掩護將一枚刻著晨星徽記的黃銅鑰匙與《修水管暗碼對照頁》塞進你的大衣內袋：「活下去，替黑夜留一扇窗。」'
    },
    {
      title: '第四幕：國宅 404B・斷暖與見底的藥瓶',
      subtitle: '家裡的無煙煤已經見底，母親靠深夜縫補勉強撐著，患有重度氣喘的妹妹小語在寒夜裡抱著舊布偶低聲咳嗽；沒有薪水與配給券，你們撐不過這個冬天。'
    },
    {
      title: '第五幕：寒夜敲門聲・鄰里暗線的微光',
      subtitle: '凌晨兩點，隔壁 402B 的王大姐悄悄從門縫遞來半碗熱小米粥，樓下電信局老維修工老周也留下紙條：「若在機房聽見三短一長電流聲，那是自己人。」'
    },
    {
      title: '第六幕：#NA-404-771・戴罪監管協議',
      subtitle: '內務部陳科長以母親與小語的配給資格為籌碼，強迫你簽下戴罪監管協議；右腳踝上的電子腳鐐內建生物定位與高壓脈衝模組，一旦越界便會立即電擊鎖死。'
    },
    {
      title: '第七幕：404 號終端機・紅章與暗網低語',
      subtitle: '你的任務是審查全城通訊封包——攔截違禁言論換取微薄薪資買煤買藥；但字裡行間也藏著地下反抗軍「晨星殘響」的加密求救訊號。'
    },
    {
      title: '第八幕：雪夜跨河橋・七日審判開始',
      subtitle: '為了讓家人活過寒冬，還是冒死替黑夜留下一絲火種？你踏進 404 號隔離間坐上轉椅——高解析度磷光螢幕亮起，七日審查正式開始。'
    }
  ];

  updateCutsceneUI = function() {
    const totalActs = INTRO_ACTS_8.length;
    const act = Math.max(0, Math.min(totalActs - 1, state.cutscene.act || 0));
    state.cutscene.act = act;
    const roman = ['ACT I / VIII', 'ACT II / VIII', 'ACT III / VIII', 'ACT IV / VIII', 'ACT V / VIII', 'ACT VI / VIII', 'ACT VII / VIII', 'ACT VIII / VIII'];
    const indEl = document.getElementById('cutscene-act-indicator');
    const titleEl = document.getElementById('cutscene-title');
    const subEl = document.getElementById('cutscene-subtitle');
    const pauseBtn = document.getElementById('btn-cutscene-pause');
    const nextBtn = document.getElementById('btn-cutscene-next');

    if (indEl) indEl.textContent = roman[act];
    if (titleEl) titleEl.textContent = INTRO_ACTS_8[act].title;
    if (subEl && typeof runTypewriter === 'function') runTypewriter(subEl, INTRO_ACTS_8[act].subtitle, 'cutscene');
    if (pauseBtn) pauseBtn.textContent = state.cutscene.paused ? '▶ 繼續' : '⏸ 暫停';
    if (nextBtn) nextBtn.textContent = act === totalActs - 1 ? '進入檔案 ▶' : '下一幕 ▶';

    for (let i = 0; i < totalActs; i++) {
      const bar = document.getElementById(`act-prog-${i}`);
      if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const rebind = (id, fn) => {
      const el = document.getElementById(id);
      if (!el || !el.parentNode) return;
      const clone = el.cloneNode(true);
      el.parentNode.replaceChild(clone, el);
      clone.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    };
    rebind('btn-cutscene-prev', () => {
      state.cutscene.act = Math.max(0, (state.cutscene.act || 0) - 1);
      state.cutscene.tick = state.cutscene.act * 540 + 1;
      updateCutsceneUI();
    });
    rebind('btn-cutscene-next', () => {
      if ((state.cutscene.act || 0) < INTRO_ACTS_8.length - 1) {
        state.cutscene.act += 1;
        state.cutscene.tick = state.cutscene.act * 540 + 1;
        updateCutsceneUI();
      } else if (typeof switchIntroStage === 'function') {
        switchIntroStage('intro-stage-dossier');
      }
    });
  });

  const _prevCutsceneRender = renderCutsceneCanvas;
  renderCutsceneCanvas = function() {
    const canvas = document.getElementById('cutscene-canvas');
    const stageEl = document.getElementById('intro-stage-cutscene');
    if (!canvas || !stageEl || stageEl.classList.contains('hidden')) return;

    const ctx = syncHighResCanvas(canvas, 1920, 1080);
    if (!ctx) return;

    if (!state.cutscene.paused) {
      state.cutscene.tick++;
      if (state.cutscene.tick % 540 === 0 && state.cutscene.act < INTRO_ACTS_8.length - 1) {
        state.cutscene.act++;
        updateCutsceneUI();
      }
    }

    const act = Math.max(0, Math.min(INTRO_ACTS_8.length - 1, state.cutscene.act || 0));
    const t = state.cutscene.tick;
    const w = canvas.width;
    const h = canvas.height;
    const legacyActMap = { 0: 0, 1: 1, 3: 2, 5: 3, 6: 4, 7: 5 };

    if (act in legacyActMap) {
      const realAct = state.cutscene.act;
      const wasPaused = state.cutscene.paused;
      state.cutscene.act = legacyActMap[act];
      state.cutscene.paused = true;
      _prevCutsceneRender.apply(this, arguments);
      state.cutscene.act = realAct;
      state.cutscene.paused = wasPaused;
    } else {
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.scale(w / 320, h / 190);
      if (act === 2) {
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#0a0e17'); g.addColorStop(1, '#1e293b');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 134, 320, 56);
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.08);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + pulse * 0.14})`;
        ctx.beginPath(); ctx.arc(54, 72, 46, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.fillRect(118, 92, 16, 42);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(164, 96, 16, 38);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(142, 108, 14, 9);
      } else if (act === 4) {
        ctx.fillStyle = '#0d131a'; ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(36, 24, 248, 122);
        const cone = ctx.createRadialGradient(160, 34, 6, 160, 96, 110);
        cone.addColorStop(0, 'rgba(253, 224, 71, 0.26)'); cone.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = cone; ctx.fillRect(36, 24, 248, 122);
        ctx.fillStyle = '#451a03'; ctx.fillRect(126, 46, 68, 100);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(146, 56, 28, 10);
        ctx.fillStyle = '#6d597a'; ctx.fillRect(92, 102, 16, 44);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(112, 118, 10, 6);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(150, 143, 18, 3);
      }
      ctx.restore();
    }

    ctx.save();
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, w, h);

    const barH = Math.round(h * 0.085);
    ctx.fillStyle = '#040805';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    const roman = ['ACT I / VIII', 'ACT II / VIII', 'ACT III / VIII', 'ACT IV / VIII', 'ACT V / VIII', 'ACT VI / VIII', 'ACT VII / VIII', 'ACT VIII / VIII'][act];
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${Math.round(h * 0.032)}px "Courier New", monospace`;
    ctx.fillText(`${roman} // 1984 HD ARCHIVE REEL — #NA-404-771`, Math.round(w * 0.025), Math.round(barH * 0.66));
    ctx.fillStyle = '#a8dadc';
    ctx.fillText(INTRO_ACTS_8[act].title, Math.round(w * 0.025), Math.round(h - barH * 0.34));
    ctx.restore();
  };

  // 5. 統一結局判定、DEV 預覽、判決台與 18 路線過場播放鏈（零回退鎖定）
  resolveDay7EndingKey = function() {
    if (state.devLockedEndingKey) return toBaseDictKey(getExact18RouteKey(state.devLockedEndingKey));
    if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) {
      const m0 = state.family.momHealth <= 0, s0 = state.family.sisHealth <= 0;
      state._familyPerishedCause = (m0 && !s0) ? 'mom' : ((s0 && !m0) ? 'sis' : 'both');
      return 'family_perished';
    }
    if (state.harmony <= 0) {
      if ((state._innocentArrestedCount || 0) >= 3) state._isTribunalLiquidation = true;
      return 'harmony_zero';
    }
    const E = BALANCE_CONFIG.endings;
    if (state.totalBribesTaken >= E.blackGoldMinBribes) {
      return state.credits >= E.blackGoldMinCredits ? 'black_gold_tycoon' : 'harmony_zero';
    }
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const mistakes = (state.stats && state.stats.mistakeCount) || 0;
    if (state.harmony >= 88 && sig >= 12 && mistakes <= 3 && !state._boughtRebelSignalNight && (state.arrestedRebelCount || 0) === 0) {
      return 'double_agent_ghost';
    }
    if (sig >= E.rebellionMinSignals) {
      if ((state.arrestedRebelCount || 0) >= 2 && sig < 14) {
        state._isTribunalLiquidation = true;
        return 'harmony_zero';
      }
      if ((state.totalArrestedAllDays || 0) === 0 && (state.arrestedRebelCount || 0) === 0 && sig >= 12) {
        state._rebellionSubBranch = 'bloodless';
      } else if (((state.arrestedRebelCount || 0) >= 1 || (state.totalArrestedAllDays || 0) >= 2) && sig >= 14) {
        state._rebellionSubBranch = 'redemption';
      } else {
        state._rebellionSubBranch = 'standard';
      }
      if (typeof checkTwinStarsTrueEndingEligible === 'function' && checkTwinStarsTrueEndingEligible()) {
        return 'twin_stars_dawn';
      }
      return 'rebellion_victory';
    }
    if (state.harmony >= E.loyalMinHarmony && state.totalBribesTaken === 0 && sig === 0) {
      return (state.totalArrestedAllDays || 0) >= 5 ? 'young_hawk' : 'loyal_director';
    }
    if ((state.totalArrestedAllDays || 0) === 0 && state.moralAllowedCount >= E.silentMinMoralAllowed &&
        state.harmony >= E.silentMinHarmony && state.harmony <= E.silentMaxHarmony) {
      return 'silent_watchman';
    }
    if ((state._laoZhouHelped || 0) >= 2 && sig >= 4 && (state.arrestedRebelCount || 0) === 0) return 'border_ferryman';
    if (state.moralAllowedCount >= 3 && (state.arrestedRebelCount || 0) === 0 && state.harmony >= 55) return 'southern_post';
    return 'winter_survivor';
  };

  if (typeof enterDevNightBeforeEnding === 'function') {
    const _prevDevEnter = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(rawKey) {
      resetAllTransientBranchFlags();
      const exactKey = getExact18RouteKey(rawKey);
      const baseKey = toBaseDictKey(exactKey);

      if (exactKey === 'tribunal_liquidation') state._isTribunalLiquidation = true;
      if (exactKey === 'family_perished_mom') state._familyPerishedCause = 'mom';
      if (exactKey === 'family_perished_sis') state._familyPerishedCause = 'sis';
      if (exactKey === 'rebellion_bloodless') state._rebellionSubBranch = 'bloodless';
      if (exactKey === 'rebellion_redemption') state._rebellionSubBranch = 'redemption';

      _prevDevEnter.call(this, baseKey);
      state.devLockedEndingKey = exactKey;

      if (exactKey === 'rebellion_bloodless') {
        state.harmony = 68; state.credits = 140; state.stats.rebelSignalsSent = 14; state.totalArrestedAllDays = 0; state.arrestedRebelCount = 0;
      } else if (exactKey === 'rebellion_redemption') {
        state.harmony = 48; state.credits = 115; state.stats.rebelSignalsSent = 16; state.totalArrestedAllDays = 2; state.arrestedRebelCount = 2;
      } else if (exactKey === 'tribunal_liquidation') {
        state.harmony = 83; state.credits = 127; state.stats.rebelSignalsSent = 11; state.totalArrestedAllDays = 2; state.arrestedRebelCount = 2;
      } else if (exactKey === 'family_perished_mom') {
        state.family.momHealth = 0; state.family.sisHealth = 46;
      } else if (exactKey === 'family_perished_sis') {
        state.family.momHealth = 54; state.family.sisHealth = 0;
      }

      if (state._devSimulatedSnapshot) {
        state._devSimulatedSnapshot.endingKey = exactKey;
        state._devSimulatedSnapshot.momHealth = state.family.momHealth;
        state._devSimulatedSnapshot.sisHealth = state.family.sisHealth;
        state._devSimulatedSnapshot.totalArrestedAllDays = state.totalArrestedAllDays;
        state._devSimulatedSnapshot.stats = { ...state.stats };
      }
    };
  }

  const _prevProceed = proceedToNextDay;
  proceedToNextDay = function() {
    if (state.devLockedEndingKey) {
      const exactKey = getExact18RouteKey(state.devLockedEndingKey);
      const nightScreen = document.getElementById('night-shop-screen');
      if (nightScreen) nightScreen.classList.remove('preview-locked-mode');
      const banner = document.getElementById('dev-night-lock-banner');
      if (banner) banner.remove();
      showDay7MidnightTransition(
        '⏳ 第七日午夜 23:58 // 終局命運已鎖定',
        '所有參數與因果軌跡已封存完畢。長按生物辨識指紋後，將完整播放對應結局的電影過場與終局檔案。',
        exactKey
      );
      return;
    }
    return _prevProceed.apply(this, arguments);
  };

  const _prevMidnight = showDay7MidnightTransition;
  showDay7MidnightTransition = function(title, desc, targetEnding) {
    const exactKey = getExact18RouteKey(targetEnding);
    _prevMidnight.call(this, title, desc, toBaseDictKey(exactKey));
    state._lockedVerdictExactKey = exactKey;
  };

  const _prevVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    const exactKey = getExact18RouteKey(state._lockedVerdictExactKey || endingKey);
    const baseKey = toBaseDictKey(exactKey);
    _prevVerdict.call(this, baseKey);
    state.verdict.endingKey = baseKey;
    state.verdict.exactRouteKey = exactKey;
  };

  const _prevOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    const exactKey = getExact18RouteKey(fromArchive ? rawKey : (state.verdict?.exactRouteKey || rawKey));
    const baseKey = toBaseDictKey(exactKey);
    _prevOpenCinema.call(this, baseKey, fromArchive);
    if (state.endingAnim) {
      state.endingAnim.key = baseKey;
      state.endingAnim.exactRouteKey = exactKey;
    }
    state._lockedVerdictExactKey = null;
  };

  const _prevRenderCinema = renderEndingCinemaCanvas;
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

    const ctx = syncHighResCanvas(canvas, 1920, 1080);
    const exactKey = getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key);
    state.endingAnim.exactRouteKey = exactKey;

    if (exactKey === 'twin_stars_dawn') {
      const devModal = document.getElementById('modal-dev');
      if ((!devModal || devModal.classList.contains('hidden')) && state.devTimeScale !== 0) {
        state.endingAnim.tick++;
        if (state.endingAnim.tick % 480 === 0 && state.endingAnim.act < 3) {
          state.endingAnim.act++;
          state.endingAnim.staticBurst = 12;
          if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
        }
      }
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const t = state.endingAnim.tick;
      const w = canvas.width, h = canvas.height;
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.scale(w / 320, h / 190);
      if (act === 0) {
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#050a18'); g.addColorStop(1, '#132238');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
        const pulse = (t % 48) * 1.1;
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(160, 44, 10 + pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.55)';
        ctx.beginPath(); ctx.arc(160, 44, 24 + pulse * 0.8, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(154, 44, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(166, 44, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.fillRect(22, 68, 56, 72);
        ctx.fillStyle = '#00f5d4'; ctx.fillRect(44, 86, 12, 22);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 140, 320, 50);
        ctx.fillStyle = '#2d3142'; ctx.fillRect(88, 104, 14, 36);
        ctx.fillStyle = '#2b4c7e'; ctx.fillRect(116, 104, 14, 36);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(146, 104, 14, 36);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(224, 118, 48, 22);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(236, 113, 18, 5);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(258, 114, 5, 4);
      } else if (act === 1) {
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#ea580c'); g.addColorStop(0.55, '#fb923c'); g.addColorStop(1, '#fde047');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 136, 320, 54);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(10, 82, 76, 54);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(10, 114, 76, 5);
        ctx.fillStyle = '#fde047'; ctx.fillRect(72, 94, 9, 9);
        ctx.fillStyle = '#475569'; ctx.fillRect(98, 100, 14, 36);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(124, 100, 14, 36);
        ctx.fillStyle = '#fffbeb'; ctx.fillRect(136, 104, 12, 10);
        ctx.fillStyle = '#588157'; ctx.fillRect(188, 100, 14, 36);
        ctx.fillStyle = '#457b9d'; ctx.fillRect(212, 104, 13, 32);
        ctx.fillStyle = '#6d597a'; ctx.fillRect(244, 100, 14, 36);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(236, 114, 8, 5);
      } else if (act === 2) {
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#0284c7'); g.addColorStop(1, '#bae6fd');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(262, 30, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 134, 320, 56);
        ctx.fillStyle = '#64748b'; ctx.fillRect(132, 118, 56, 16);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(158, 66, 2, 52);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(160, 66, 32, 18);
        ctx.fillStyle = '#fde047'; ctx.fillRect(171, 72, 7, 7);
        ctx.fillStyle = '#3a5a40'; ctx.fillRect(78, 98, 14, 36);
        ctx.fillStyle = '#92400e'; ctx.fillRect(92, 106, 9, 4);
        ctx.fillStyle = '#457b9d'; ctx.fillRect(106, 102, 13, 32);
        for (let b = 0; b < 6; b++) {
          const bx = 36 + b * 46 + ((t * 0.45) % 36);
          const by = 32 + (b % 2) * 14 + Math.sin(t * 0.12 + b) * 3;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, 8, 3);
        }
      } else {
        ctx.fillStyle = '#071124'; ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(152, 38, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(168, 42, 5, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 12; i++) {
          const bh = 42 + ((i * 23) % 46);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(i * 28, 172 - bh, 24, bh);
          ctx.fillStyle = '#fde047'; ctx.fillRect(i * 28 + 6, 180 - bh, 4, 4);
          ctx.fillRect(i * 28 + 14, 186 - bh, 4, 4);
        }
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE END — TRUE ENDING XIII', 160, 84);
        ctx.fillStyle = '#e0fbfc'; ctx.font = 'bold 10px "Courier New", monospace';
        ctx.fillText('THE MORNING STAR // TWIN STARS DAWN', 160, 102);
        ctx.textAlign = 'left';
      }
      ctx.restore();
      return;
    }

    const savedKey = state.endingAnim.key;
    state.endingAnim.key = exactKey;
    _prevRenderCinema.apply(this, arguments);
    state.endingAnim.key = savedKey;
  };

  if (typeof triggerEnding === 'function') {
    const _prevTriggerEnding = triggerEnding;
    triggerEnding = function(rawKey) {
      const exactKey = getExact18RouteKey(rawKey);
      _prevTriggerEnding.call(this, toBaseDictKey(exactKey));
      state.devLockedEndingKey = null;

      const sealEl = document.getElementById('ending-stamp-seal');
      if (sealEl) {
        const branchStampMap = {
          tribunal_liquidation: ['【雙重背叛】', '#c77dff'],
          family_perished_mom: ['【孤雛寒夜】', '#48cae4'],
          family_perished_sis: ['【白髮送黑】', '#94a3b8'],
          rebellion_bloodless: ['【零血黎明】', '#00f5d4'],
          rebellion_redemption: ['【戴罪立功】', '#f4a261']
        };
        const st = branchStampMap[exactKey];
        if (st) {
          sealEl.textContent = st[0];
          sealEl.style.color = st[1];
          sealEl.style.borderColor = st[1];
        }
      }
    };
  }
})();

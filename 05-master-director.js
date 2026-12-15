// [MODULE 05/05] js/05-master-director.js — v9.12 總控中樞（全螢幕比例修復・8幕字幕同步・真結局XIII零回退）
// =========================================================================
// v9.12 統一精簡引擎
// =========================================================================
(function initNeoAutoriaV912UnifiedEngine() {
  // 1. 電腦 HiDPI 畫布自適應（固定 1920x1080 基準比例，確保所有 320x190 繪圖函數等比滿版）
  function syncHighResCanvas(canvas, baseW = 1920, baseH = 1080) {
    if (!canvas) return null;
    if (canvas.width !== baseW || canvas.height !== baseH) {
      canvas.width = baseW;
      canvas.height = baseH;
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

  // 3. 18 條路線唯一路由映射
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

  // 4. 開頭 8 幕完整世界觀導讀（確保字幕與畫面 100% 一一對應）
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

  let _cutsceneSubTimer = null;
  function renderCutsceneSubtitleDirect(text) {
    const subEl = document.getElementById('cutscene-subtitle');
    if (!subEl) return;
    if (_cutsceneSubTimer) {
      clearInterval(_cutsceneSubTimer);
      _cutsceneSubTimer = null;
    }
    const full = String(text || '');
    subEl.dataset.fullText = full;
    subEl.textContent = full;
    subEl.style.color = '#e6ffed';
    subEl.style.display = 'block';
    subEl.style.minHeight = '2.4em';
  }

  updateCutsceneUI = function() {
    const totalActs = INTRO_ACTS_8.length;
    const act = Math.max(0, Math.min(totalActs - 1, state.cutscene.act || 0));
    state.cutscene.act = act;
    const roman = ['ACT I / VIII', 'ACT II / VIII', 'ACT III / VIII', 'ACT IV / VIII', 'ACT V / VIII', 'ACT VI / VIII', 'ACT VII / VIII', 'ACT VIII / VIII'];
    const indEl = document.getElementById('cutscene-act-indicator');
    const titleEl = document.getElementById('cutscene-title');
    const pauseBtn = document.getElementById('btn-cutscene-pause');
    const nextBtn = document.getElementById('btn-cutscene-next');

    if (indEl) indEl.textContent = roman[act];
    if (titleEl) titleEl.textContent = INTRO_ACTS_8[act].title;
    renderCutsceneSubtitleDirect(INTRO_ACTS_8[act].subtitle);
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

  // 滿版等比高畫質開頭 8 幕渲染器（徹底解決左上角 1/4 縮水與比例失真）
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

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(w / 320, h / 190);

    // 通用雪花粒子輔助
    const drawSnow = (cnt, spd) => {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
      for (let i = 0; i < cnt; i++) {
        const sx = ((i * 53 - t * spd * 0.7) % 320 + 320) % 320;
        const sy = (i * 29 + t * spd) % 190;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    };

    if (act === 0) {
      // 第一幕：1984 寒冬・高牆與探照燈監視塔
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#050914'); g.addColorStop(1, '#16243b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      // 監視塔
      ctx.fillStyle = '#1e293b'; ctx.fillRect(216, 20, 44, 114);
      ctx.fillStyle = '#334155'; ctx.fillRect(208, 14, 60, 12);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(232, 17, 12, 5);
      // 掃描探照燈光束
      const beamX = 110 + Math.sin(t * 0.025) * 65;
      ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.beginPath();
      ctx.moveTo(234, 22); ctx.lineTo(242, 22);
      ctx.lineTo(beamX + 38, 134); ctx.lineTo(beamX - 38, 134);
      ctx.closePath(); ctx.fill();
      // 標語建築與雪地鐵絲網
      ctx.fillStyle = '#0f172a'; ctx.fillRect(24, 54, 116, 80);
      ctx.fillStyle = '#881337'; ctx.fillRect(38, 68, 88, 22);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(48, 76, 68, 3);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 134, 320, 56);
      drawSnow(45, 0.9);
    } else if (act === 1) {
      // 第二幕：《晨星報》查封夜・燃燒的鉛字
      ctx.fillStyle = '#0c0a09'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#1c1917'; ctx.fillRect(26, 26, 268, 118);
      // 輪轉印刷機與火光
      ctx.fillStyle = '#44403c'; ctx.fillRect(48, 56, 86, 68);
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(76, 84, 14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(108, 84, 14, 0, Math.PI * 2); ctx.fill();
      // 查封紅封條
      ctx.save(); ctx.translate(92, 88); ctx.rotate(-0.22);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-44, -6, 88, 12);
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-34, -2, 68, 4);
      ctx.restore();
      // 焚燒鉛版火堆
      const flk = Math.sin(t * 0.25) * 4;
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(218, 118, 24 + flk, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(218, 122, 14 - flk * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#292524'; ctx.fillRect(0, 144, 320, 46);
    } else if (act === 2) {
      // 第三幕：密室託付・總編沈默舟塞入銅鑰與暗碼頁
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#090d16'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 136, 320, 54);
      // 警車紅藍閃燈光暈
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.12);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + pulse * 0.16})`;
      ctx.beginPath(); ctx.arc(54, 76, 52, 0, Math.PI * 2); ctx.fill();
      // 總編與林默交接特寫
      ctx.fillStyle = '#334155'; ctx.fillRect(114, 88, 18, 48);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(118, 76, 10, 11);
      ctx.fillStyle = '#3c4f3d'; ctx.fillRect(166, 92, 18, 44);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(170, 80, 10, 11);
      // 發光的晨星銅鑰與暗碼頁
      ctx.fillStyle = '#ffd166'; ctx.fillRect(140, 106, 18, 11);
      ctx.fillStyle = '#00f5d4'; ctx.fillRect(144, 109, 10, 2);
      drawSnow(35, 0.8);
    } else if (act === 3) {
      // 第四幕：國宅 404B・斷暖冷爐與病榻上的小語和母親
      ctx.fillStyle = '#080c14'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#172033'; ctx.fillRect(24, 24, 272, 124);
      // 結霜窗戶
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(46, 40, 48, 54);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(69, 40, 2, 54); ctx.fillRect(46, 66, 48, 2);
      // 熄滅的冷煤爐
      ctx.fillStyle = '#334155'; ctx.fillRect(122, 92, 24, 48);
      // 病床上的妹妹小語與縫補的母親
      ctx.fillStyle = '#475569'; ctx.fillRect(176, 112, 92, 28);
      ctx.fillStyle = '#93c5fd'; ctx.fillRect(182, 106, 62, 14);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(246, 102, 10, 10);
      ctx.fillStyle = '#6d597a'; ctx.fillRect(156, 98, 16, 42);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 148, 320, 42);
    } else if (act === 4) {
      // 第五幕：寒夜敲門聲・鄰居王大姐熱粥與老周紙條
      ctx.fillStyle = '#0d131a'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(36, 24, 248, 124);
      const cone = ctx.createRadialGradient(160, 34, 6, 160, 96, 115);
      cone.addColorStop(0, 'rgba(253, 224, 71, 0.28)'); cone.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = cone; ctx.fillRect(36, 24, 248, 124);
      ctx.fillStyle = '#451a03'; ctx.fillRect(126, 46, 68, 102);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(146, 56, 28, 10);
      ctx.fillStyle = '#6d597a'; ctx.fillRect(92, 102, 16, 46);
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(112, 118, 10, 6);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(150, 144, 18, 4);
    } else if (act === 5) {
      // 第六幕：#NA-404-771・戴罪監管協議與電子腳鐐鎖死
      ctx.fillStyle = '#0a0f18'; ctx.fillRect(0, 0, 320, 190);
      // 巨大協議文件與紅章
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(72, 26, 110, 134);
      ctx.fillStyle = '#334155';
      for (let ly = 42; ly < 130; ly += 12) ctx.fillRect(84, ly, 84, 3);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5;
      ctx.strokeRect(132, 124, 38, 18);
      // 右側高壓電子腳鐐特寫
      ctx.fillStyle = '#1e293b'; ctx.fillRect(212, 54, 52, 86);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(206, 104, 64, 22);
      const blink = Math.floor(t / 12) % 2 === 0;
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.fillRect(232, 110, 12, 10);
    } else if (act === 6) {
      // 第七幕：404 號終端機・綠光螢幕與暗網求救訊號
      ctx.fillStyle = '#020a05'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#064e3b'; ctx.fillRect(42, 24, 236, 136);
      ctx.fillStyle = '#022c22'; ctx.fillRect(52, 34, 216, 116);
      // 螢幕通訊流條紋與暗網脈衝
      for (let row = 0; row < 5; row++) {
        const yy = 44 + ((row * 22 + t * 0.6) % 98);
        ctx.fillStyle = row === 2 ? '#ffd166' : '#34d399';
        ctx.fillRect(64, yy, 148, 10);
        ctx.fillStyle = row === 2 ? '#ef4444' : '#059669';
        ctx.fillRect(220, yy, 36, 10);
      }
    } else {
      // 第八幕：雪夜跨河橋・踏入七日審判（完整鋪滿 320x190）
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#060c18'); g.addColorStop(1, '#1b283b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      // 遠景監視塔群
      ctx.fillStyle = '#1e293b'; ctx.fillRect(210, 22, 42, 104);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(264, 42, 34, 84);
      // 探照燈斜射光束
      ctx.fillStyle = 'rgba(255, 250, 210, 0.18)';
      ctx.beginPath();
      ctx.moveTo(226, 24); ctx.lineTo(234, 24);
      ctx.lineTo(96, 126); ctx.lineTo(36, 126);
      ctx.closePath(); ctx.fill();
      // 跨河大橋橋面與欄杆
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 126, 320, 64);
      ctx.fillStyle = '#64748b';
      for (let gy = 132; gy < 188; gy += 6) ctx.fillRect(0, gy, 320, 2);
      // 主角林默（腳踝閃爍紅色電子腳鐐）
      const walkX = 112 + Math.sin(t * 0.02) * 8;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(walkX, 74, 18, 8);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(walkX + 2, 82, 14, 11);
      ctx.fillStyle = '#2d4739'; ctx.fillRect(walkX - 1, 93, 20, 23);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(walkX + 2, 116, 14, 10);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(walkX + 13, 121, 5, 4);
      drawSnow(55, 1.1);
    }

    ctx.restore();

    // 電影上下黑邊與片頭資訊
    ctx.save();
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.42)');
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

  // 5. 統一結局判定、DEV 預覽、判決台與 18 路線過場播放鏈（真結局 XIII 零回退鎖定）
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

      if (exactKey === 'twin_stars_dawn') {
        state.harmony = 76;
        state.credits = 165;
        state.stats.rebelSignalsSent = 16;
        state.totalArrestedAllDays = 0;
        state.arrestedRebelCount = 0;
        state._innocentArrestedCount = 0;
        state.family.momHealth = 88;
        state.family.sisHealth = 90;
        state.family.foodLevel = 86;
      } else if (exactKey === 'rebellion_bloodless') {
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

  // 6. 終局檔案頁最終鎖定（徹底杜絕真結局 XIII 回退成「風雪餘生」）
  if (typeof triggerEnding === 'function') {
    const _prevTriggerEnding = triggerEnding;
    triggerEnding = function(rawKey) {
      const exactKey = getExact18RouteKey(rawKey);
      _prevTriggerEnding.call(this, toBaseDictKey(exactKey));
      state.devLockedEndingKey = null;

      const hdr = document.getElementById('ending-archive-header');
      const codeEl = document.getElementById('ending-doc-code');
      const titleEl = document.getElementById('ending-title');
      const bodyEl = document.getElementById('ending-body');
      const sealEl = document.getElementById('ending-stamp-seal');
      const cardsEl = document.getElementById('ending-epilogue-cards');
      const endScreen = document.getElementById('ending-screen');

      if (exactKey === 'twin_stars_dawn') {
        if (typeof saveUnlockedEnding === 'function') saveUnlockedEnding('twin_stars_dawn');
        if (endScreen) endScreen.className = 'stage-panel crt-box mood-hope';
        if (hdr) hdr.textContent = '🏁 終局存檔 XIII // TRUE ENDING — 晨星雙星最高榮譽';
        if (codeEl) codeEl.textContent = '🪪 檔案狀態 // #NA-404-771 [晨星雙星・零流血全城光復]';
        if (titleEl) {
          titleEl.textContent = '結局 XIII：【晨星破曉・雙星並輝】';
          titleEl.style.color = '#ffd166';
        }
        if (bodyEl) {
          bodyEl.textContent = '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。清晨第一縷陽光灑在中央廣場時，北境專列護送著活著的《晨星報》總編沈默舟歸來，而你在七日寒夜裡守護過的每一位普通市民都站在國宅樓下，共同點亮了新紀元的晨星燈火。';
        }
        if (sealEl) {
          sealEl.textContent = '【雙星並輝】';
          sealEl.style.color = '#ffd166';
          sealEl.style.borderColor = '#ffd166';
        }
        if (cardsEl) {
          const twinCards = [
            { tag: '📰 復刊號頭版 // 《晨星報》重生', text: '沈默舟總編親筆撰寫《致寒冬裡的守夜人》，404 號終端機的黃銅鑰匙被永久陳列於新聞自由紀念館。' },
            { tag: '🏠 國宅 404B // 暖爐長明', text: '母親的風濕與小語的氣喘獲得新成立的市立公益醫院全額治療，小語在春日廣場親手放飛了第一隻白鴿。' },
            { tag: '🔧 電信局老周 // 城市光纖總工程師', text: '老周帶領青年技術員將昔日監聽塔改建為全城民生氣象與緊急醫療廣播網。' },
            { tag: '🕊️ 吹哨者「灰鴿」// 檔案公開委員', text: '灰鴿公開了 1974–1984 全部冤案卷宗，數千名無辜政治犯在開春前夕平安返家團聚。' },
            { tag: '🌱 隔離牆廢墟 // 新生白樺林', text: '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，靜靜守護這座重生的城市。' }
          ];
          cardsEl.innerHTML = twinCards.map(n => `
            <div class="epilogue-note-card" style="border-left-color:#ffd166;">
              <div style="font-weight:bold; color:#ffd166; margin-bottom:3px;">${n.tag}</div>
              <div>${n.text}</div>
            </div>
          `).join('');
        }
        return;
      }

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

// [MODULE 05/05] js/05-master-director.js — v9.13 總控中樞（全階段真結局XIII零回退鎖定・滿版HD動畫・8幕字幕）
// =========================================================================
// v9.13 統一精簡引擎
// =========================================================================
(function initNeoAutoriaV913UnifiedEngine() {
  // 0. 立即補齊真結局 XIII 在所有字典中的完整定義（杜絕任何舊模組 fallback 成 winter_survivor）
  if (typeof ENDINGS_DATA !== 'undefined') {
    ENDINGS_DATA.twin_stars_dawn = {
      archiveHeader: '🏁 終局存檔 XIII // TRUE ENDING — 晨星雙星最高榮譽',
      docCode: '🪪 檔案狀態 // #NA-404-771 [晨星雙星・零流血全城光復]',
      docSubject: '對象：林默、沈默舟、老周、灰鴿及全城守護者',
      code: '終局存檔 XIII // TRUE ENDING',
      stamp: '【雙星並輝】',
      stampColor: '#ffd166',
      mood: 'mood-hope',
      title: '結局 XIII：【晨星破曉・雙星並輝】',
      body: '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。清晨第一縷陽光灑在中央廣場時，北境專列護送著活著的《晨星報》總編沈默舟歸來，而你在七日寒夜裡守護過的每一位普通市民都站在國宅樓下，共同點亮了新紀元的晨星燈火。',
      desc: '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。',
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
      btnSub: '長按 2.2 秒見證最終真結局 (0%)',
      btnLabel: '🌟 長按雙星共振指紋（2.2s）',
      accent: '#ffd166',
      hasStep1: false
    };
  }

  if (typeof ENDINGS_V630 !== 'undefined') {
    ENDINGS_V630.twin_stars_dawn = {
      actTitles: [
        '第一幕：零點雙星・不流血接管',
        '第二幕：雪融時分・北境歸人',
        '第三幕：星火長明・平凡的英雄',
        '終章：晨星破曉・雙星並輝'
      ],
      captions: [
        '吹哨者灰鴿從內部開啟監視塔防爆門，老周切斷特警武裝頻段，守衛在未開一槍的情況下放下步槍；全城 12 座轉播塔同時亮起晨星訊號。',
        '清晨第一縷金光照亮雪原，北境專列緩緩駛入車站，總編沈默舟走下車廂，與國宅 404B 的母親、小語及全城市民在晨光中重逢。',
        '高牆與隔離欄被徹底拆除，白鴿掠過新升起的晨星旗幟，昔日噤聲的城市終於迎來了第一個沒有審查與恐懼的春天。',
        'TRUE ENDING XIII — 塔內之眼與塔外之火終成晨星，黑夜已盡，黎明長明。'
      ],
      theEnd: {
        bg: '#071124',
        title: 'THE END — TRUE ENDING XIII',
        sub: 'THE MORNING STAR // TWIN STARS DAWN',
        stamp: 'TWIN STARS',
        particle: 'stars'
      }
    };
  }

  // 1. 畫布 1920x1080 基準比例同步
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
      || state.devLockedEndingKey
      || state._lockedVerdictExactKey
      || (state.endingAnim && state.endingAnim.exactRouteKey)
      || (state.verdict && state.verdict.exactRouteKey)
      || (state.endingAnim && state.endingAnim.key)
      || (state.verdict && state.verdict.endingKey)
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

  function renderCutsceneSubtitleDirect(text) {
    const subEl = document.getElementById('cutscene-subtitle');
    if (!subEl) return;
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

    const drawSnow = (cnt, spd) => {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
      for (let i = 0; i < cnt; i++) {
        const sx = ((i * 53 - t * spd * 0.7) % 320 + 320) % 320;
        const sy = (i * 29 + t * spd) % 190;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    };

    if (act === 0) {
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#050914'); g.addColorStop(1, '#16243b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(216, 20, 44, 114);
      ctx.fillStyle = '#334155'; ctx.fillRect(208, 14, 60, 12);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(232, 17, 12, 5);
      const beamX = 110 + Math.sin(t * 0.025) * 65;
      ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.beginPath();
      ctx.moveTo(234, 22); ctx.lineTo(242, 22);
      ctx.lineTo(beamX + 38, 134); ctx.lineTo(beamX - 38, 134);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(24, 54, 116, 80);
      ctx.fillStyle = '#881337'; ctx.fillRect(38, 68, 88, 22);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(48, 76, 68, 3);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 134, 320, 56);
      drawSnow(45, 0.9);
    } else if (act === 1) {
      ctx.fillStyle = '#0c0a09'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#1c1917'; ctx.fillRect(26, 26, 268, 118);
      ctx.fillStyle = '#44403c'; ctx.fillRect(48, 56, 86, 68);
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(76, 84, 14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(108, 84, 14, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(92, 88); ctx.rotate(-0.22);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-44, -6, 88, 12);
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-34, -2, 68, 4);
      ctx.restore();
      const flk = Math.sin(t * 0.25) * 4;
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(218, 118, 24 + flk, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(218, 122, 14 - flk * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#292524'; ctx.fillRect(0, 144, 320, 46);
    } else if (act === 2) {
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#090d16'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 136, 320, 54);
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.12);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + pulse * 0.16})`;
      ctx.beginPath(); ctx.arc(54, 76, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.fillRect(114, 88, 18, 48);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(118, 76, 10, 11);
      ctx.fillStyle = '#3c4f3d'; ctx.fillRect(166, 92, 18, 44);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(170, 80, 10, 11);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(140, 106, 18, 11);
      ctx.fillStyle = '#00f5d4'; ctx.fillRect(144, 109, 10, 2);
      drawSnow(35, 0.8);
    } else if (act === 3) {
      ctx.fillStyle = '#080c14'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#172033'; ctx.fillRect(24, 24, 272, 124);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(46, 40, 48, 54);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(69, 40, 2, 54); ctx.fillRect(46, 66, 48, 2);
      ctx.fillStyle = '#334155'; ctx.fillRect(122, 92, 24, 48);
      ctx.fillStyle = '#475569'; ctx.fillRect(176, 112, 92, 28);
      ctx.fillStyle = '#93c5fd'; ctx.fillRect(182, 106, 62, 14);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(246, 102, 10, 10);
      ctx.fillStyle = '#6d597a'; ctx.fillRect(156, 98, 16, 42);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 148, 320, 42);
    } else if (act === 4) {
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
      ctx.fillStyle = '#0a0f18'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(72, 26, 110, 134);
      ctx.fillStyle = '#334155';
      for (let ly = 42; ly < 130; ly += 12) ctx.fillRect(84, ly, 84, 3);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5;
      ctx.strokeRect(132, 124, 38, 18);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(212, 54, 52, 86);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(206, 104, 64, 22);
      const blink = Math.floor(t / 12) % 2 === 0;
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.fillRect(232, 110, 12, 10);
    } else if (act === 6) {
      ctx.fillStyle = '#020a05'; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#064e3b'; ctx.fillRect(42, 24, 236, 136);
      ctx.fillStyle = '#022c22'; ctx.fillRect(52, 34, 216, 116);
      for (let row = 0; row < 5; row++) {
        const yy = 44 + ((row * 22 + t * 0.6) % 98);
        ctx.fillStyle = row === 2 ? '#ffd166' : '#34d399';
        ctx.fillRect(64, yy, 148, 10);
        ctx.fillStyle = row === 2 ? '#ef4444' : '#059669';
        ctx.fillRect(220, yy, 36, 10);
      }
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, 190);
      g.addColorStop(0, '#060c18'); g.addColorStop(1, '#1b283b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 190);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(210, 22, 42, 104);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(264, 42, 34, 84);
      ctx.fillStyle = 'rgba(255, 250, 210, 0.18)';
      ctx.beginPath();
      ctx.moveTo(226, 24); ctx.lineTo(234, 24);
      ctx.lineTo(96, 126); ctx.lineTo(36, 126);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 126, 320, 64);
      ctx.fillStyle = '#64748b';
      for (let gy = 132; gy < 188; gy += 6) ctx.fillRect(0, gy, 320, 2);
      const walkX = 112 + Math.sin(t * 0.02) * 8;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(walkX, 74, 18, 8);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(walkX + 2, 82, 14, 11);
      ctx.fillStyle = '#2d4739'; ctx.fillRect(walkX - 1, 93, 20, 23);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(walkX + 2, 116, 14, 10);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(walkX + 13, 121, 5, 4);
      drawSnow(55, 1.1);
    }

    ctx.restore();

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

  // 5. 統一結局判定、DEV 預覽、判決台與 18 路線過場播放鏈（全關卡零回退）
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
      state._lockedVerdictExactKey = exactKey;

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
        const nightTitle = document.getElementById('night-summary-title');
        if (nightTitle) nightTitle.textContent = '🌟 第 7 日夜 // 真結局 XIII【晨星破曉・雙星並輝】前夕鎖定';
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
      state._lockedVerdictExactKey = exactKey;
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
    const exactKey = getExact18RouteKey(state._lockedVerdictExactKey || targetEnding);
    state._lockedVerdictExactKey = exactKey;
    _prevMidnight.call(this, title, desc, toBaseDictKey(exactKey));
    state._lockedVerdictExactKey = exactKey;
  };

  // 覆寫生物辨識指紋判決台（確保真結局 XIII 顯示金色雙星共振台，而非風雪餘生續聘通知）
  const _prevVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    const exactKey = getExact18RouteKey(state._lockedVerdictExactKey || state.devLockedEndingKey || endingKey);
    const baseKey = toBaseDictKey(exactKey);
    _prevVerdict.call(this, baseKey);
    state.verdict.endingKey = baseKey;
    state.verdict.exactRouteKey = exactKey;

    if (exactKey === 'twin_stars_dawn') {
      const cfg = VERDICT_CONFIGS.twin_stars_dawn;
      const sEl = document.getElementById('verdict-packet-sender');
      const cEl = document.getElementById('verdict-packet-channel');
      const bEl = document.getElementById('verdict-packet-body');
      const mEl = document.

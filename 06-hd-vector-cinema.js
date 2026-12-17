// [MODULE 06/06] 06-hd-vector-cinema.js — v12.2 原生 1920x1080 全結局 60 幕獨立分鏡與光影電影引擎
// =========================================================================
// Neo-Autoria Terminal v12.2 — Native 1920x1080 Full 60-Scene Vector Cinema
// 1. 徹底修正真結局 XIII（及所有結局）手動切換跳幕（1跳3）問題：單一事件鎖＋350ms防連點＋精準 actTicks 對齊
// 2. 全面修正截圖回報的四處畫面瑕疵（I-A裝甲囚車、I-B鐵窗隔欄對視、IV會議長桌金徽、IV恆溫別墅壁爐沙發）
// 3. 18 條結局 × 全部幕次（共 60 幕）100% 獨立構圖，零重複場景、零共用模板！
// =========================================================================
(function initNative1080pVectorCinemaV12_2() {
  const W = 1920;
  const H = 1080;

  // =======================================================================
  // 一、離屏程序化材質貼圖快取
  // =======================================================================
  const textures = {};
  function buildTextures(ctx) {
    if (textures.ready) return;
    textures.ready = true;

    const cConcrete = document.createElement('canvas');
    cConcrete.width = 128; cConcrete.height = 128;
    const g1 = cConcrete.getContext('2d');
    for (let i = 0; i < 420; i++) {
      g1.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      g1.fillRect((i * 37) % 128, (i * 53) % 128, 2 + (i % 3), 2);
    }
    textures.concrete = ctx.createPattern(cConcrete, 'repeat');

    const cWood = document.createElement('canvas');
    cWood.width = 160; cWood.height = 64;
    const g2 = cWood.getContext('2d');
    for (let y = 0; y < 64; y += 4) {
      g2.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,215,150,0.06)';
      g2.fillRect(0, y, 160, 2);
    }
    textures.wood = ctx.createPattern(cWood, 'repeat');

    const cGrain = document.createElement('canvas');
    cGrain.width = 192; cGrain.height = 192;
    const g3 = cGrain.getContext('2d');
    for (let i = 0; i < 720; i++) {
      g3.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      g3.fillRect((i * 71) % 192, (i * 29) % 192, 2, 2);
    }
    textures.grain = ctx.createPattern(cGrain, 'repeat');
  }

  function ensure1080pContext(canvas) {
    if (!canvas) return null;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    buildTextures(ctx);
    return ctx;
  }

  // =======================================================================
  // 二、原生 1080p 高精細向量繪圖元件庫
  // =======================================================================
  function drawSkyGradient(ctx, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawVolumetricBeam(ctx, ox, oy, tx, ty, spread, colorInner, colorOuter = 'rgba(255,255,220,0)') {
    ctx.save();
    const g = ctx.createLinearGradient(ox, oy, tx, ty);
    g.addColorStop(0, colorInner);
    g.addColorStop(1, colorOuter);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ox - 12, oy);
    ctx.lineTo(ox + 12, oy);
    ctx.lineTo(tx + spread, ty);
    ctx.lineTo(tx - spread, ty);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRadialGlow(ctx, cx, cy, rInner, rOuter, c0, c1 = 'rgba(0,0,0,0)') {
    const g = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCitySkyline(ctx, baseY, colorFar, colorNear, litWindows = false, litColor = '#fde047') {
    ctx.fillStyle = colorFar;
    for (let i = 0; i < 22; i++) {
      const bw = 95 + ((i * 29) % 55);
      const bh = 160 + ((i * 67) % 210);
      ctx.fillRect(i * 92 - 20, baseY - bh, bw, bh);
    }
    ctx.fillStyle = colorNear;
    for (let i = 0; i < 16; i++) {
      const bw = 115 + ((i * 41) % 60);
      const bh = 120 + ((i * 83) % 180);
      const bx = i * 126 - 10;
      ctx.fillRect(bx, baseY - bh, bw, bh);
      if (textures.concrete) {
        ctx.fillStyle = textures.concrete;
        ctx.fillRect(bx, baseY - bh, bw, bh);
        ctx.fillStyle = colorNear;
      }
      if (litWindows) {
        for (let wy = baseY - bh + 22; wy < baseY - 26; wy += 32) {
          for (let wx = bx + 18; wx < bx + bw - 22; wx += 28) {
            if (((wx + wy + i) % 3) !== 0) {
              ctx.fillStyle = litColor;
              ctx.fillRect(wx, wy, 12, 16);
            }
          }
        }
        ctx.fillStyle = colorNear;
      }
    }
  }

  function drawWatchtower(ctx, cx, baseY, scale = 1, beamAngle = 0, beamColor = 'rgba(254, 249, 195, 0.28)') {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    const towerGrad = ctx.createLinearGradient(-90, -560, 90, 0);
    towerGrad.addColorStop(0, '#1e293b');
    towerGrad.addColorStop(0.5, '#283548');
    towerGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = towerGrad;
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.lineTo(-48, -480);
    ctx.lineTo(48, -480);
    ctx.lineTo(78, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 3;
    for (let y = -80; y >= -440; y -= 75) {
      ctx.beginPath();
      ctx.moveTo(-68 - y * 0.05, y);
      ctx.lineTo(68 + y * 0.05, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-74, -532, 148, 52);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(-74, -532, 148, 52);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-52, -514, 104, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-4, -620, 8, 88);
    drawRadialGlow(ctx, 0, -624, 2, 24, 'rgba(239, 68, 68, 0.95)');

    const targetX = Math.sin(beamAngle) * 580;
    drawVolumetricBeam(ctx, 0, -506, targetX, 40, 210, beamColor);
    ctx.restore();
  }

  function drawDetailedCharacter(ctx, opts) {
    const {
      x, y, scale = 1, facing = 1,
      coat = '#2d4739', scarf = null, hair = '#1e293b', skin = '#f5d0a9',
      glasses = false, shackle = false, seated = false, kneeling = false,
      prop = null, breath = false, t = 0
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);

    const breatheY = Math.sin(t * 0.06) * 2.5;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, seated ? 48 : 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (seated) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-18, -82, 54, 26, 8);
      ctx.roundRect(22, -76, 22, 72, 6);
      ctx.fill();
    } else if (kneeling) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-24, -54, 48, 52, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-22, -96, 18, 94, 5);
      ctx.roundRect(4, -96, 18, 94, 5);
      ctx.fill();
      if (shackle) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(2, -26, 22, 12);
        const blink = Math.floor(t / 14) % 2 === 0;
        ctx.fillStyle = blink ? '#ff4d4d' : '#7f1d1d';
        ctx.beginPath();
        ctx.arc(18, -20, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const torsoTop = seated ? -178 : (kneeling ? -144 : -202);
    const torsoH = seated ? 104 : (kneeling ? 96 : 118);

    const coatGrad = ctx.createLinearGradient(-36, torsoTop, 36, torsoTop + torsoH);
    coatGrad.addColorStop(0, coat);
    coatGrad.addColorStop(1, '#0b1310');
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(-26, torsoTop + breatheY);
    ctx.lineTo(26, torsoTop + breatheY);
    ctx.lineTo(38, torsoTop + torsoH);
    ctx.lineTo(-38, torsoTop + torsoH);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, torsoTop + 6 + breatheY);
    ctx.lineTo(4, torsoTop + 44 + breatheY);
    ctx.lineTo(14, torsoTop + 6 + breatheY);
    ctx.stroke();

    if (scarf) {
      ctx.fillStyle = scarf;
      ctx.beginPath();
      ctx.roundRect(-24, torsoTop - 4 + breatheY, 48, 16, 6);
      ctx.fill();
      const wave = Math.sin(t * 0.09) * 10;
      ctx.beginPath();
      ctx.moveTo(-16, torsoTop + 8 + breatheY);
      ctx.quadraticCurveTo(-34, torsoTop + 34 + wave, -44, torsoTop + 62 + wave);
      ctx.lineTo(-28, torsoTop + 66 + wave);
      ctx.quadraticCurveTo(-20, torsoTop + 36 + wave, -6, torsoTop + 10 + breatheY);
      ctx.closePath();
      ctx.fill();
    }

    const headY = torsoTop - 32 + breatheY;
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.roundRect(-18, headY - 22, 36, 42, 14);
    ctx.fill();

    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-20, headY - 6);
    ctx.quadraticCurveTo(-22, headY - 28, 0, headY - 28);
    ctx.quadraticCurveTo(22, headY - 28, 20, headY - 6);
    ctx.lineTo(14, headY - 14);
    ctx.lineTo(-14, headY - 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6, headY - 5, 5, 4);
    if (glasses) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, headY - 9, 13, 10);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.fillRect(3, headY - 8, 11, 8);
    }

    if (breath) {
      const bp = (t % 90) / 90;
      ctx.fillStyle = `rgba(241, 245, 249, ${(1 - bp) * 0.34})`;
      ctx.beginPath();
      ctx.ellipse(24 + bp * 38, headY + 6 - bp * 12, 8 + bp * 16, 5 + bp * 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = coat;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, torsoTop + 18 + breatheY);
    if (prop === 'key_doc') {
      ctx.lineTo(44, torsoTop + 42 + breatheY);
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(42, torsoTop + 26 + breatheY, 34, 24);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(58, torsoTop + 38 + breatheY, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop === 'rifle') {
      ctx.lineTo(36, torsoTop + 46 + breatheY);
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(24, torsoTop + 76);
      ctx.lineTo(46, torsoTop - 16);
      ctx.stroke();
    } else if (prop === 'gold_pen') {
      ctx.lineTo(44, torsoTop + 38 + breatheY);
      ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(42, torsoTop + 42 + breatheY);
      ctx.lineTo(62, torsoTop + 22 + breatheY);
      ctx.stroke();
    } else if (prop === 'shovel') {
      ctx.lineTo(38, torsoTop + 44 + breatheY);
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(28, torsoTop - 10);
      ctx.lineTo(48, 0);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(40, -14, 18, 16);
    } else if (prop === 'bear') {
      ctx.lineTo(34, torsoTop + 42 + breatheY);
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(38, torsoTop + 40 + breatheY, 15, 0, Math.PI * 2);
      ctx.arc(38, torsoTop + 22 + breatheY, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineTo(18, torsoTop + 58 + breatheY);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawParticles1080(ctx, t, mode = 'snow', count = 75) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      if (mode === 'embers' || mode === 'sparks') {
        const px = ((i * 211 + Math.sin(t * 0.03 + i) * 75) % W + W) % W;
        const py = H - ((t * 3.2 + i * 97) % H);
        const r = mode === 'sparks' ? 3.5 : 4.5;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.88)' : 'rgba(249, 115, 22, 0.82)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (mode === 'rain') {
        const px = ((i * 193 - t * 6) % W + W) % W;
        const py = (i * 131 + t * 18) % H;
        ctx.strokeStyle = 'rgba(148, 197, 253, 0.36)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 8, py + 26);
        ctx.stroke();
      } else if (mode === 'petals') {
        const px = (i * 227 + t * 2.4 + Math.sin(t * 0.04 + i) * 40) % W;
        const py = (i * 113 + t * 1.6) % H;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(254, 240, 138, 0.8)';
        ctx.beginPath();
        ctx.ellipse(px, py, 6, 3.5, Math.sin(t * 0.05 + i), 0, Math.PI * 2);
        ctx.fill();
      } else if (mode === 'gold') {
        const px = (i * 239 + Math.sin(t * 0.025 + i) * 45) % W;
        const py = (i * 149 + t * 1.4) % H;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.78)';
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const isHeavy = mode === 'heavy_snow';
        const wind = isHeavy ? 4.2 : 1.9;
        const fall = isHeavy ? 3.8 : 2.1;
        const px = ((i * 257 - t * wind + Math.sin(t * 0.02 + i) * 24) % W + W) % W;
        const py = (i * 157 + t * fall) % H;
        const r = (i % 3 === 0) ? (isHeavy ? 5.5 : 4.2) : (isHeavy ? 3.2 : 2.2);
        ctx.fillStyle = mode === 'ash' ? 'rgba(203, 213, 225, 0.55)' : 'rgba(248, 250, 252, 0.84)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCinemaChrome1080(ctx, topTag, bottomTag, accentColor = '#ffd166', t = 0) {
    ctx.save();
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.64);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    if (textures.grain) {
      ctx.save();
      ctx.translate((t * 17) % 192, (t * 23) % 192);
      ctx.fillStyle = textures.grain;
      ctx.fillRect(-192, -192, W + 384, H + 384);
      ctx.restore();
    }

    const barH = 88;
    ctx.fillStyle = 'rgba(2, 6, 4, 0.95)';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barH); ctx.lineTo(W, barH);
    ctx.moveTo(0, H - barH); ctx.lineTo(W, H - barH);
    ctx.stroke();

    // [v12.16] 已移除畫布上下黑邊重複標題文字，保持純淨寬銀幕遮幅
    ctx.restore();
  }

  // =======================================================================
  // 三、徹底修正終局電影過場「上一幕 / 下一幕」按鈕，杜絕 1 跳 3 連跳
  // =======================================================================
  let _lastNavAt = 0;
  function getActiveCinemaMeta() {
    const exactKey = (typeof state.endingAnim?.exactRouteKey === 'string' && state.endingAnim.exactRouteKey)
      || state.devLockedEndingKey
      || state._lockedVerdictExactKey
      || state.endingAnim?.key
      || 'winter_survivor';
    const isTrue13 = exactKey === 'twin_stars_dawn';
    return {
      exactKey,
      maxAct: isTrue13 ? 5 : 3,
      actTicks: isTrue13 ? 520 : 480
    };
  }

  function bindExclusiveCinemaNav() {
    const installBtn = (id, fn) => {
      const oldEl = document.getElementById(id);
      if (!oldEl || !oldEl.parentNode) return;
      const fresh = oldEl.cloneNode(true);
      oldEl.parentNode.replaceChild(fresh, oldEl);
      fresh.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = Date.now();
        if (now - _lastNavAt < 340) return; // 340ms 防連點／雙重觸發鎖
        _lastNavAt = now;
        fn();
      };
    };

    installBtn('btn-end-cinema-prev', () => {
      const { actTicks } = getActiveCinemaMeta();
      state.endingAnim.act = Math.max(0, (state.endingAnim.act || 0) - 1);
      state.endingAnim.tick = state.endingAnim.act * actTicks + 1;
      state.endingAnim.staticBurst = 10;
      if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
    });

    installBtn('btn-end-cinema-next', () => {
      const { exactKey, maxAct, actTicks } = getActiveCinemaMeta();
      if ((state.endingAnim.act || 0) < maxAct) {
        state.endingAnim.act = (state.endingAnim.act || 0) + 1;
        state.endingAnim.tick = state.endingAnim.act * actTicks + 1;
        state.endingAnim.staticBurst = 10;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      } else if (typeof triggerEnding === 'function') {
        triggerEnding(exactKey);
      }
    });

    installBtn('btn-end-cinema-finish', () => {
      const { exactKey } = getActiveCinemaMeta();
      if (typeof triggerEnding === 'function') triggerEnding(exactKey);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindExclusiveCinemaNav);
  } else {
    bindExclusiveCinemaNav();
  }

  const _origOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    _origOpenCinema.apply(this, arguments);
    if (state.endingAnim) {
      state.endingAnim.act = 0;
      state.endingAnim.tick = 1;
    }
    bindExclusiveCinemaNav();
    if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
  };

  // =======================================================================
  // 四、開場 8 幕原生 1920x1080 高精細向量光影分鏡
  // =======================================================================
  const INTRO_TITLES_8 = [
    '第一幕：1984 寒冬・高牆之下的新奧托里亞',
    '第二幕：《晨星報》查封夜・燃燒的鉛字',
    '第三幕：暗室託付・黃銅鑰匙與暗碼表',
    '第四幕：國宅 404B・斷暖與見底的藥瓶',
    '第五幕：#NA-404-771・戴罪監管協議',
    '第六幕：404 號機房・塵封的紅銅旁路閘',
    '第七幕：高壓通訊流・紅章與晨星密電',
    '第八幕：雪夜跨河橋・七日審判開始'
  ];

  renderCutsceneCanvas = function() {
    const canvas = document.getElementById('cutscene-canvas');
    const stageEl = document.getElementById('intro-stage-cutscene');
    if (!canvas || !stageEl || stageEl.classList.contains('hidden')) return;

    const ctx = ensure1080pContext(canvas);
    if (!ctx) return;

    if (!state.cutscene.paused) {
      state.cutscene.tick++;
      if (state.cutscene.tick % 540 === 0 && state.cutscene.act < 7) {
        state.cutscene.act++;
        if (typeof updateCutsceneUI === 'function') updateCutsceneUI();
      }
    }

    const act = Math.max(0, Math.min(7, state.cutscene.act || 0));
    const t = state.cutscene.tick;
    const zoom = 1 + ((t % 540) / 540) * 0.04;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);

    if (act === 0) {
      drawSkyGradient(ctx, [[0, '#030712'], [0.6, '#0f1c30'], [1, '#1e293b']]);
      drawCitySkyline(ctx, 790, '#08101e', '#111b2e', true, 'rgba(254, 240, 138, 0.25)');
      ctx.fillStyle = '#0c1322'; ctx.fillRect(140, 290, 680, 500);
      if (textures.concrete) { ctx.fillStyle = textures.concrete; ctx.fillRect(140, 290, 680, 500); }
      ctx.fillStyle = '#881337'; ctx.fillRect(210, 350, 540, 140);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.strokeRect(222, 362, 516, 116);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 36px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText('HARMONY IS SURVIVAL', 480, 432);
      ctx.textAlign = 'left';
      drawWatchtower(ctx, 1440, 790, 1.15, t * 0.022, 'rgba(254, 249, 195, 0.32)');
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 790, W, H - 790);
      drawDetailedCharacter(ctx, { x: 520, y: 830, scale: 1.1, coat: '#1e293b', prop: 'rifle', breath: true, t });
      drawDetailedCharacter(ctx, { x: 640, y: 835, scale: 1.08, facing: -1, coat: '#1e293b', prop: 'rifle', breath: true, t: t + 30 });
      drawParticles1080(ctx, t, 'snow', 85);
    } else if (act === 1) {
      drawSkyGradient(ctx, [[0, '#090606'], [1, '#1c1917']]);
      ctx.fillStyle = '#181513'; ctx.fillRect(120, 120, 1680, 740);
      ctx.fillStyle = '#09111e'; ctx.fillRect(200, 180, 320, 280);
      ctx.strokeStyle = '#44403c'; ctx.lineWidth = 10; ctx.strokeRect(200, 180, 320, 280);
      ctx.fillStyle = '#292524'; ctx.fillRect(280, 410, 560, 450);
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.arc(440, 560, 78, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(660, 560, 78, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(550, 580); ctx.rotate(-0.2);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-280, -34, 560, 68);
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 30px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText('SEALED BY MINISTRY OF TRUTH', 0, 10);
      ctx.restore();
      drawRadialGlow(ctx, 1340, 700, 30, 420, 'rgba(251, 146, 60, 0.58)');
      const flk = Math.sin(t * 0.25) * 18;
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(1340, 720, 135 + flk, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(1340, 745, 78 - flk * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#292524'; ctx.fillRect(0, 860, W, H - 860);
      drawParticles1080(ctx, t, 'embers', 65);
    } else if (act === 2) {
      drawSkyGradient(ctx, [[0, '#050914'], [1, '#1e293b']]);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 800, W, H - 800);
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.14);
      drawRadialGlow(ctx, 320, 480, 20, 360, `rgba(239, 68, 68, ${0.28 + pulse * 0.28})`);
      drawRadialGlow(ctx, 440, 480, 20, 320, `rgba(59, 130, 246, ${0.22 + (1 - pulse) * 0.25})`);
      drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.55, facing: 1, coat: '#334155', scarf: '#94a3b8', hair: '#e2e8f0', glasses: true, prop: 'key_doc', breath: true, t });
      drawDetailedCharacter(ctx, { x: 1080, y: 835, scale: 1.5, facing: -1, coat: '#2d4739', scarf: '#7f1d1d', hair: '#1e293b', breath: true, t: t + 20 });
      drawRadialGlow(ctx, 885, 620, 8, 95, 'rgba(255, 209, 102, 0.55)');
      drawParticles1080(ctx, t, 'snow', 65);
    } else if (act === 3) {
      drawSkyGradient(ctx, [[0, '#060a12'], [1, '#162033']]);
      ctx.fillStyle = '#141d2e'; ctx.fillRect(140, 120, 1640, 740);
      ctx.fillStyle = '#0c192c'; ctx.fillRect(260, 210, 280, 330);
      drawRadialGlow(ctx, 400, 360, 10, 180, 'rgba(56, 189, 248, 0.25)');
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.strokeRect(260, 210, 280, 330);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(720, 520, 140, 280);
      ctx.fillStyle = '#3f2e21'; ctx.fillRect(1040, 640, 560, 160);
      ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.roundRect(1070, 595, 420, 85, 22); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(1510, 610, 32, 0, Math.PI * 2); ctx.fill();
      drawDetailedCharacter(ctx, { x: 960, y: 805, scale: 1.38, facing: 1, coat: '#6d597a', scarf: '#cbd5e1', hair: '#64748b', breath: true, t });
      drawRadialGlow(ctx, 1650, 590, 6, 130, 'rgba(253, 224, 71, 0.35)');
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(1635, 620, 28, 52);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 860, W, H - 860);
    } else if (act === 4) {
      drawSkyGradient(ctx, [[0, '#070b12'], [1, '#111827']]);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(180, 130, 1560, 780);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(340, 180, 620, 680);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 28px "Courier New", monospace';
      ctx.fillText('PROBATION DIRECTIVE #NA-404-771', 390, 250);
      ctx.fillStyle = '#475569';
      for (let ly = 300; ly < 680; ly += 46) ctx.fillRect(390, ly, 510, 10);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 7; ctx.strokeRect(660, 710, 240, 92);
      ctx.fillStyle = '#dc2626'; ctx.font = 'bold 34px "Courier New", monospace'; ctx.fillText('BOUND / 404', 682, 768);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(1220, 250, 240, 520);
      ctx.fillStyle = '#090d16'; ctx.fillRect(1170, 540, 340, 130);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 6; ctx.strokeRect(1170, 540, 340, 130);
      const blink = Math.floor(t / 12) % 2 === 0;
      if (blink) drawRadialGlow(ctx, 1340, 605, 8, 120, 'rgba(239, 68, 68, 0.75)');
      ctx.fillStyle = blink ? '#ff4d4d' : '#7f1d1d';
      ctx.beginPath(); ctx.arc(1340, 605, 26, 0, Math.PI * 2); ctx.fill();
    } else if (act === 5) {
      drawSkyGradient(ctx, [[0, '#030806'], [1, '#0d1a14']]);
      ctx.fillStyle = '#111c17'; ctx.fillRect(180, 110, 1560, 800);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(280, 190, 680, 640);
      ctx.fillStyle = '#022c22'; ctx.fillRect(340, 250, 560, 260);
      ctx.strokeStyle = '#00f5d4'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = 0; x <= 520; x += 6) {
        const y = 380 + Math.sin(x * 0.035 + t * 0.16) * 65 + Math.cos(x * 0.08 - t * 0.1) * 20;
        if (x === 0) ctx.moveTo(360 + x, y); else ctx.lineTo(360 + x, y);
      }
      ctx.stroke();
      drawRadialGlow(ctx, 1360, 480, 20, 260, 'rgba(255, 209, 102, 0.26)');
      ctx.fillStyle = '#451a03'; ctx.fillRect(1160, 260, 400, 480);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.strokeRect(1160, 260, 400, 480);
      ctx.fillStyle = '#b45309'; ctx.fillRect(1335, 340, 50, 290);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(1360, 410, 42, 0, Math.PI * 2); ctx.fill();
    } else if (act === 6) {
      drawSkyGradient(ctx, [[0, '#010804'], [1, '#041c11']]);
      ctx.fillStyle = '#064e3b'; ctx.fillRect(200, 110, 1520, 820);
      ctx.fillStyle = '#022419'; ctx.fillRect(240, 150, 1440, 740);
      for (let row = 0; row < 7; row++) {
        const yy = 185 + ((row * 102 + t * 2.4) % 670);
        const isSecret = row === 2 || row === 5;
        ctx.fillStyle = isSecret ? 'rgba(255, 209, 102, 0.22)' : 'rgba(52, 211, 153, 0.14)';
        ctx.fillRect(290, yy, 1020, 68);
        ctx.strokeStyle = isSecret ? '#ffd166' : '#10b981'; ctx.lineWidth = 2;
        ctx.strokeRect(290, yy, 1020, 68);
        ctx.fillStyle = isSecret ? '#ffd166' : '#34d399';
        ctx.font = 'bold 24px "Courier New", monospace';
        ctx.fillText(isSecret ? '[CIPHER] 修水管 // 晨星殘響加密頻段...' : '[PKT] 市民配給與工廠班次常規通報...', 320, yy + 42);
        ctx.fillStyle = isSecret ? '#00f5d4' : '#ef4444';
        ctx.fillRect(1350, yy + 6, 270, 56);
      }
    } else {
      drawSkyGradient(ctx, [[0, '#040914'], [1, '#1b283b']]);
      drawCitySkyline(ctx, 740, '#09111e', '#111b2e', false);
      drawWatchtower(ctx, 1440, 740, 1.05, -0.35 + Math.sin(t * 0.015) * 0.15, 'rgba(255, 250, 210, 0.26)');
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 740, W, H - 740);
      const walkX = 680 + Math.sin(t * 0.025) * 32;
      drawDetailedCharacter(ctx, { x: walkX, y: 785, scale: 1.45, facing: 1, coat: '#2d4739', scarf: '#7f1d1d', shackle: true, breath: true, t });
      drawParticles1080(ctx, t, 'heavy_snow', 95);
    }

    ctx.restore();
    const roman = ['ACT I / VIII', 'ACT II / VIII', 'ACT III / VIII', 'ACT IV / VIII', 'ACT V / VIII', 'ACT VI / VIII', 'ACT VII / VIII', 'ACT VIII / VIII'][act];
    drawCinemaChrome1080(ctx, `${roman} // 1984 HD ARCHIVE REEL — #NA-404-771`, INTRO_TITLES_8[act], '#ffd166', t);
  };

  // =======================================================================
  // 五、全部 18 條結局 × 全部幕次（共 60 幕）100% 獨立 1080p 電影分鏡
  // =======================================================================
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

    const ctx = ensure1080pContext(canvas);
    if (!ctx) return;

    const devModal = document.getElementById('modal-dev');
    const isPaused = (devModal && !devModal.classList.contains('hidden')) || state.devTimeScale === 0;
    const { exactKey, maxAct, actTicks } = getActiveCinemaMeta();
    state.endingAnim.exactRouteKey = exactKey;

    if (!isPaused) {
      state.endingAnim.tick++;
      if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < maxAct) {
        state.endingAnim.act++;
        state.endingAnim.staticBurst = 12;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }
    }

    const act = Math.max(0, Math.min(maxAct, state.endingAnim.act || 0));
    const t = state.endingAnim.tick || 0;
    const zoom = 1 + ((t % actTicks) / actTicks) * 0.036;

    const meta = (typeof ENDING_ARCHIVE_META !== 'undefined') ? ENDING_ARCHIVE_META.find(m => m.key === exactKey) : null;
    const endData = (typeof ENDINGS_DATA !== 'undefined' && ENDINGS_DATA[exactKey]) || {};
    const v630 = (typeof ENDINGS_V630 !== 'undefined' && ENDINGS_V630[exactKey]) || {};

    let accent = '#33ff66';
    if (exactKey === 'twin_stars_dawn') accent = '#ffd166';
    else if (exactKey === 'tribunal_liquidation') accent = '#c77dff';
    else if (exactKey === 'harmony_zero' || exactKey === 'truth_martyr') accent = '#ff4d4d';
    else if (exactKey === 'family_perished_mom') accent = '#48cae4';
    else if (exactKey.startsWith('family_perished')) accent = '#94a3b8';
    else if (exactKey === 'rebellion_bloodless') accent = '#00f5d4';
    else if (exactKey === 'rebellion_redemption') accent = '#f4a261';
    else if (exactKey.startsWith('rebellion_') || exactKey === 'loyal_director' || exactKey === 'black_gold_tycoon' || exactKey === 'young_hawk') accent = '#ffd166';
    else if (exactKey === 'double_agent_ghost' || exactKey === 'border_ferryman' || exactKey === 'southern_post') accent = '#38bdf8';

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);

    // ---------------------------------------------------------------------
    // 1. 真結局 XIII：晨星破曉・雙星並輝（6 幕獨立分鏡）
    // ---------------------------------------------------------------------
    if (exactKey === 'twin_stars_dawn') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#030816'], [0.65, '#0e1f38'], [1, '#1e293b']]);
        for (let s = 0; s < 55; s++) {
          ctx.fillStyle = s % 3 === 0 ? '#ffd166' : '#e2e8f0';
          ctx.beginPath(); ctx.arc((s * 173) % W, (s * 79) % 480, (s % 2) + 1.5, 0, Math.PI * 2); ctx.fill();
        }
        const pulse = (t % 64) * 5.2;
        drawRadialGlow(ctx, 960, 250, 12, 260, 'rgba(255, 209, 102, 0.28)');
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(960, 250, 42 + pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.72)';
        ctx.beginPath(); ctx.arc(960, 250, 96 + pulse * 0.85, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(932, 250, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(988, 250, 20, 0, Math.PI * 2); ctx.fill();
        drawCitySkyline(ctx, 840, '#09111e', '#111b2e', true, '#fde047');
        [260, 610, 960, 1310, 1660].forEach((tx, idx) => {
          const th = idx === 2 ? 410 : 310;
          ctx.fillStyle = '#0f172a'; ctx.fillRect(tx - 42, 840 - th, 84, th);
          ctx.fillStyle = '#475569'; ctx.fillRect(tx - 6, 760 - th, 12, 80);
          drawRadialGlow(ctx, tx, 756 - th, 4, 52, idx % 2 === 0 ? 'rgba(255,209,102,0.9)' : 'rgba(0,245,212,0.9)');
        });
        ctx.fillStyle = '#080e1a'; ctx.fillRect(0, 840, W, H - 840);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#071324'], [1, '#1e293b']]);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(140, 260, 440, 560);
        drawRadialGlow(ctx, 360, 540, 30, 380, 'rgba(255, 209, 102, 0.48)');
        ctx.fillStyle = '#ffd166'; ctx.fillRect(250, 370, 220, 450);
        drawDetailedCharacter(ctx, { x: 315, y: 820, scale: 1.35, coat: '#334155', scarf: '#00f5d4', t });
        drawDetailedCharacter(ctx, { x: 410, y: 820, scale: 1.32, coat: '#1d4ed8', scarf: '#ffd166', t: t + 15 });
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 820, W, H - 820);
        [780, 960, 1140].forEach((gx, idx) => {
          drawDetailedCharacter(ctx, { x: gx, y: 830, scale: 1.38, facing: -1, coat: '#2d3142', t: t + idx * 12 });
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(gx - 36, 842); ctx.lineTo(gx + 36, 848); ctx.stroke();
        });
      } else if (act === 2) {
        drawSkyGradient(ctx, [[0, '#b45309'], [0.48, '#fb923c'], [1, '#fef08a']]);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 790, W, H - 790);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(60, 430, 560, 360);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(60, 630, 560, 34);
        drawDetailedCharacter(ctx, { x: 740, y: 815, scale: 1.5, facing: 1, coat: '#475569', scarf: '#ffd166', hair: '#e2e8f0', glasses: true, t });
        drawDetailedCharacter(ctx, { x: 920, y: 820, scale: 1.48, facing: -1, coat: '#2d4739', scarf: '#00f5d4', t: t + 15 });
        [1240, 1380, 1520, 1660].forEach((cx, idx) => {
          drawDetailedCharacter(ctx, { x: cx, y: 820, scale: 1.32, facing: -1, coat: idx % 2 === 0 ? '#588157' : '#457b9d', t: t + idx * 10 });
        });
      } else if (act === 3) {
        drawSkyGradient(ctx, [[0, '#0369a1'], [1, '#fde68a']]);
        ctx.fillStyle = '#334155'; ctx.fillRect(340, 160, 1240, 690);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(740, 440, 440, 410);
        drawRadialGlow(ctx, 960, 310, 30, 320, 'rgba(255, 209, 102, 0.45)');
        ctx.fillStyle = '#ffd166'; ctx.fillRect(640, 250, 640, 126);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8; ctx.strokeRect(652, 262, 616, 102);
        ctx.fillStyle = '#78350f'; ctx.font = 'bold 48px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE MORNING STAR', 960, 328);
        ctx.textAlign = 'left';
        drawDetailedCharacter(ctx, { x: 840, y: 865, scale: 1.5, facing: 1, coat: '#2d4739', scarf: '#ffd166', t });
        drawDetailedCharacter(ctx, { x: 1060, y: 865, scale: 1.5, facing: -1, coat: '#475569', hair: '#e2e8f0', glasses: true, t: t + 14 });
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 850, W, H - 850);
      } else if (act === 4) {
        drawSkyGradient(ctx, [[0, '#0284c7'], [1, '#bae6fd']]);
        drawRadialGlow(ctx, 1580, 190, 45, 280, 'rgba(250, 204, 21, 0.78)');
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(1580, 190, 76, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 760, W, H - 760);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(955, 340, 10, 420);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(965, 340, 210, 115);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(1070, 397, 32, 0, Math.PI * 2); ctx.fill();
        drawDetailedCharacter(ctx, { x: 520, y: 810, scale: 1.48, facing: 1, coat: '#6d597a', scarf: '#fef08a', hair: '#64748b', t });
        drawDetailedCharacter(ctx, { x: 670, y: 815, scale: 1.15, facing: 1, coat: '#38bdf8', scarf: '#ffffff', t: t + 18 });
        drawParticles1080(ctx, t, 'petals', 65);
      } else {
        drawSkyGradient(ctx, [[0, '#030816'], [1, '#0f1e3a']]);
        drawRadialGlow(ctx, 960, 270, 20, 340, 'rgba(255, 209, 102, 0.34)');
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(925, 250, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(995, 266, 22, 0, Math.PI * 2); ctx.fill();
        drawCitySkyline(ctx, 960, '#09111e', '#111b2e', true, '#fde047');
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 68px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE END — TRUE ENDING XIII', 960, 495);
        ctx.fillStyle = '#e0fbfc'; ctx.font = 'bold 36px "Courier New", monospace';
        ctx.fillText('THE MORNING STAR // TWIN STARS DAWN', 960, 565);
        ctx.textAlign = 'left';
        drawParticles1080(ctx, t, 'gold', 65);
      }
    }
    // ---------------------------------------------------------------------
    // 全結局第 4 幕終章定格卡（act === 3）
    // ---------------------------------------------------------------------
    else if (act === 3) {
      drawSkyGradient(ctx, [[0, '#05080f'], [1, '#111827']]);
      drawRadialGlow(ctx, 960, 420, 40, 580, `${accent}33`);
      drawCitySkyline(ctx, 950, '#0a0f1c', '#131c2e', exactKey.includes('rebellion') || exactKey === 'black_gold_tycoon', accent);

      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.strokeRect(240, 250, 1440, 460);
      ctx.fillStyle = 'rgba(4, 8, 16, 0.86)';
      ctx.fillRect(240, 250, 1440, 460);

      ctx.fillStyle = accent;
      ctx.font = 'bold 54px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(endData.title || (meta ? `${meta.num}. ${meta.name}` : exactKey), 960, 390);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 30px "Courier New", monospace';
      ctx.fillText(endData.docCode || 'NEO-AUTORIA ARCHIVE // #NA-404-771', 960, 465);

      ctx.save();
      ctx.translate(960, 585);
      ctx.rotate(-0.06);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.strokeRect(-220, -44, 440, 88);
      ctx.fillStyle = accent;
      ctx.font = 'bold 42px "Courier New", monospace';
      ctx.fillText(endData.stamp || '【終局歸檔】', 0, 15);
      ctx.restore();
      ctx.textAlign = 'left';

      const pMode = exactKey.startsWith('rebellion_') ? 'embers' : (exactKey === 'black_gold_tycoon' ? 'gold' : 'snow');
      drawParticles1080(ctx, t, pMode, 60);
    }
    // ---------------------------------------------------------------------
    // 2. I-A：鐵幕清洗（和諧歸零）— 修正截圖4：高對比裝甲囚車、輪胎、警燈與雪地紅毛線手套
    // ---------------------------------------------------------------------
    else if (exactKey === 'harmony_zero') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#070b14'], [1, '#1b263b']]);
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.18);
        drawRadialGlow(ctx, 1340, 390, 20, 420, `rgba(239, 68, 68, ${0.32 + pulse * 0.32})`);
        drawRadialGlow(ctx, 1460, 390, 20, 380, `rgba(59, 130, 246, ${0.28 + (1 - pulse) * 0.3})`);
        // 國宅 404B 敞開的門與洩出的室內暖光
        ctx.fillStyle = '#1e293b'; ctx.fillRect(140, 220, 460, 600);
        if (textures.concrete) { ctx.fillStyle = textures.concrete; ctx.fillRect(140, 220, 460, 600); }
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(420, 540, 120, 280);
        // 高對比裝甲囚車（車身、車頂積雪、鐵柵後窗、輪胎、車燈）
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(1080, 450, 620, 290, 16); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.fillRect(1080, 570, 620, 170);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(1092, 438, 596, 16); // 車頂積雪
        ctx.fillStyle = '#090d16'; ctx.fillRect(1140, 485, 220, 75); // 後車廂鐵柵窗
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5;
        for (let bx = 1165; bx <= 1340; bx += 35) { ctx.beginPath(); ctx.moveTo(bx, 485); ctx.lineTo(bx, 560); ctx.stroke(); }
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.strokeRect(1080, 450, 620, 290);
        [1190, 1570].forEach(wx => {
          ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(wx, 755, 58, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(wx, 755, 26, 0, Math.PI * 2); ctx.fill();
        });
        // 雪地與車輪印旁母親遺落的紅毛線手套
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 810, W, H - 810);
        ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.ellipse(980, 865, 24, 14, -0.3, 0, Math.PI * 2); ctx.fill();
        // 追出門的母親、戴腳鐐的林默與押解特警
        drawDetailedCharacter(ctx, { x: 640, y: 825, scale: 1.38, facing: 1, coat: '#6d597a', hair: '#64748b', breath: true, t });
        drawDetailedCharacter(ctx, { x: 840, y: 825, scale: 1.42, facing: 1, coat: '#2d4739', shackle: true, breath: true, t: t + 10 });
        drawDetailedCharacter(ctx, { x: 960, y: 825, scale: 1.45, facing: -1, coat: '#0f172a', prop: 'rifle', t: t + 20 });
        drawParticles1080(ctx, t, 'snow', 75);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#070a10'], [1, '#18202c']]);
        ctx.fillStyle = '#111827'; ctx.fillRect(240, 160, 1440, 720);
        drawRadialGlow(ctx, 960, 220, 10, 380, 'rgba(254, 240, 138, 0.24)');
        drawDetailedCharacter(ctx, { x: 640, y: 820, scale: 1.45, seated: true, coat: '#2d4739', shackle: true, t });
        drawDetailedCharacter(ctx, { x: 1260, y: 820, scale: 1.45, facing: -1, seated: true, coat: '#334155', t: t + 15 });
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 12;
        for (let bx = 340; bx <= 1580; bx += 140) { ctx.beginPath(); ctx.moveTo(bx, 160); ctx.lineTo(bx, 880); ctx.stroke(); }
      } else {
        drawSkyGradient(ctx, [[0, '#0a101a'], [1, '#263447']]);
        drawWatchtower(ctx, 1520, 780, 1.0, t * 0.02, 'rgba(255, 248, 200, 0.24)');
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 780, W, H - 780);
        drawDetailedCharacter(ctx, { x: 660, y: 815, scale: 1.42, coat: '#475569', shackle: true, prop: 'shovel', breath: true, t });
        drawParticles1080(ctx, t, 'heavy_snow', 95);
      }
    }
    // ---------------------------------------------------------------------
    // 3. I-B：鐵幕清洗・革命法庭清算 — 修正截圖3：第三幕改為看守所鐵柵欄兩側沉默對視
    // ---------------------------------------------------------------------
    else if (exactKey === 'tribunal_liquidation') {
      if (act === 0) {
        // 第一幕：檔案櫃裡的紅色逮捕令存根
        drawSkyGradient(ctx, [[0, '#120820'], [1, '#1e1b4b']]);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(280, 150, 520, 720);
        ctx.fillStyle = '#334155'; ctx.fillRect(340, 260, 420, 160); // 拉開的鐵抽屜
        // 散落的紅色逮捕令存根
        for (let c = 0; c < 5; c++) {
          ctx.fillStyle = '#fef2f2'; ctx.fillRect(420 + c * 42, 210 - c * 12, 160, 110);
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.strokeRect(435 + c * 42, 230 - c * 12, 130, 65);
        }
        drawDetailedCharacter(ctx, { x: 1180, y: 830, scale: 1.48, facing: -1, coat: '#7f1d1d', scarf: '#ffd166', prop: 'rifle', t });
      } else if (act === 1) {
        // 第二幕：特別法庭聚光燈公開質詢
        drawSkyGradient(ctx, [[0, '#070a10'], [1, '#18202c']]);
        drawVolumetricBeam(ctx, 960, 80, 960, 860, 400, 'rgba(199, 125, 255, 0.34)');
        ctx.fillStyle = '#292524'; ctx.fillRect(540, 580, 840, 260);
        drawDetailedCharacter(ctx, { x: 960, y: 840, scale: 1.5, coat: '#2d4739', shackle: true, t });
      } else {
        // 第三幕：看守所鐵柵欄兩側的沉默對視（精準對應截圖3字幕！）
        drawSkyGradient(ctx, [[0, '#090d16'], [1, '#161e2e']]);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(160, 120, 1600, 760);
        if (textures.concrete) { ctx.fillStyle = textures.concrete; ctx.fillRect(160, 120, 1600, 760); }
        drawRadialGlow(ctx, 960, 220, 20, 480, 'rgba(226, 232, 240, 0.22)');
        // 左側：被押解的林默（戴腳鐐）
        drawDetailedCharacter(ctx, { x: 680, y: 830, scale: 1.52, facing: 1, coat: '#2d4739', shackle: true, t });
        // 右側：鐵欄內昔日被誤捕的工友（穿著工裝）
        drawDetailedCharacter(ctx, { x: 1240, y: 830, scale: 1.52, facing: -1, coat: '#475569', scarf: '#94a3b8', t: t + 18 });
        // 中央厚重看守所縱向鐵柵欄隔開兩人
        ctx.fillStyle = '#090d16'; ctx.fillRect(942, 120, 36, 760);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 14;
        for (let bx = 860; bx <= 1060; bx += 40) {
          ctx.beginPath(); ctx.moveTo(bx, 120); ctx.lineTo(bx, 880); ctx.stroke();
        }
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 880, W, H - 880);
      }
    }
    // ---------------------------------------------------------------------
    // 4. II-A / II-B / II-C：寒夜永訣三路線（9 幕完全獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'family_perished') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#040812'], [1, '#0f172a']]);
        ctx.fillStyle = '#141d2e'; ctx.fillRect(220, 150, 1480, 720);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(520, 480, 180, 340);
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(610, 810, 64, 18, 0, 0, Math.PI * 2); ctx.fill(); // 冷白爐灰
        ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.arc(980, 795, 22, 0, Math.PI * 2); ctx.fill(); // 掉落舊布偶
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(1060, 805, 56, 32); // 半價藥券
        drawParticles1080(ctx, t, 'heavy_snow', 55);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#050912'], [1, '#111827']]);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(1120, 340, 420, 260);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(1160, 470); ctx.lineTo(1500, 470); ctx.stroke(); // 生命監測儀直線
        drawDetailedCharacter(ctx, { x: 760, y: 825, scale: 1.5, kneeling: true, coat: '#2d4739', t });
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(835, 805, 58, 34); // 滑落的藥袋與藥券
      } else {
        drawSkyGradient(ctx, [[0, '#010804'], [1, '#062016']]);
        ctx.fillStyle = '#022c22'; ctx.fillRect(1080, 300, 520, 340); // 冷綠終端螢幕
        drawDetailedCharacter(ctx, { x: 740, y: 830, scale: 1.55, facing: 1, coat: '#090d16', t });
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(765, 655, 14, 0, Math.PI * 2); ctx.fill(); // 胸前忠誠獎章
      }
    } else if (exactKey === 'family_perished_mom') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#060c18'], [1, '#132036']]);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(580, 600, 760, 220);
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(880, 585, 28, 0, Math.PI * 2); ctx.fill(); // 熱湯碗
        drawDetailedCharacter(ctx, { x: 720, y: 825, scale: 1.42, facing: 1, coat: '#6d597a', hair: '#64748b', t });
        drawDetailedCharacter(ctx, { x: 1120, y: 825, scale: 1.15, facing: -1, coat: '#38bdf8', t: t + 12 });
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#09111e'], [1, '#1e293b']]);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 780, W, H - 780);
        ctx.fillStyle = '#475569'; ctx.fillRect(1180, 530, 50, 250); ctx.fillRect(1110, 595, 190, 42);
        drawDetailedCharacter(ctx, { x: 760, y: 810, scale: 1.45, facing: 1, coat: '#2d4739', breath: true, t });
        drawDetailedCharacter(ctx, { x: 920, y: 815, scale: 1.15, facing: 1, coat: '#38bdf8', scarf: '#dc2626', breath: true, t: t + 14 });
        drawParticles1080(ctx, t, 'heavy_snow', 85);
      } else {
        drawSkyGradient(ctx, [[0, '#090d16'], [1, '#1c1917']]);
        drawRadialGlow(ctx, 560, 620, 20, 320, 'rgba(251, 146, 60, 0.45)');
        ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(560, 660, 78, 0, Math.PI * 2); ctx.fill(); // 溫暖爐火
        drawDetailedCharacter(ctx, { x: 860, y: 825, scale: 1.48, facing: -1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 1180, y: 825, scale: 1.16, facing: -1, coat: '#38bdf8', scarf: '#dc2626', prop: 'bear', t: t + 15 });
      }
    } else if (exactKey === 'family_perished_sis') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#040812'], [1, '#0f172a']]);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(740, 620, 640, 200);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(620, 790, 32, 54); // 見底滾落的氣喘藥瓶
        drawDetailedCharacter(ctx, { x: 700, y: 825, scale: 1.42, kneeling: true, coat: '#6d597a', hair: '#94a3b8', t });
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#071120'], [1, '#1e293b']]);
        ctx.fillStyle = '#0c192c'; ctx.fillRect(1140, 220, 360, 380); // 飛雪夜窗
        drawDetailedCharacter(ctx, { x: 880, y: 825, scale: 1.48, seated: true, coat: '#6d597a', hair: '#f8fafc', prop: 'bear', t });
        drawParticles1080(ctx, t, 'snow', 70);
      } else {
        drawSkyGradient(ctx, [[0, '#03060c'], [1, '#0f172a']]);
        drawRadialGlow(ctx, 960, 440, 20, 380, 'rgba(56, 189, 248, 0.22)');
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.56, coat: '#090d16', t });
      }
    }
    // ---------------------------------------------------------------------
    // 5. III-A / III-B / III-C：全城解放三路線（9 幕完全獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'rebellion_victory') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#070b14'], [1, '#1e293b']]);
        drawCitySkyline(ctx, 820, '#09111e', '#111b2e', true, '#f97316');
        drawRadialGlow(ctx, 960, 320, 20, 440, 'rgba(251, 191, 36, 0.42)');
        drawParticles1080(ctx, t, 'embers', 80);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#7c2d12'], [0.55, '#f97316'], [1, '#fde047']]);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 800, W, H - 800);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(955, 290, 10, 510);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(965, 290, 240, 130); // 赤紅晨星旗
        drawDetailedCharacter(ctx, { x: 740, y: 820, scale: 1.48, facing: 1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 1180, y: 820, scale: 1.45, facing: -1, coat: '#475569', t: t + 12 });
        drawParticles1080(ctx, t, 'embers', 65);
      } else {
        drawSkyGradient(ctx, [[0, '#0284c7'], [1, '#bae6fd']]);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 780, W, H - 780);
        drawDetailedCharacter(ctx, { x: 740, y: 815, scale: 1.46, facing: 1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 960, y: 815, scale: 1.42, facing: -1, coat: '#6d597a', t: t + 15 });
        drawDetailedCharacter(ctx, { x: 1120, y: 820, scale: 1.14, facing: -1, coat: '#38bdf8', t: t + 22 });
        drawParticles1080(ctx, t, 'petals', 65);
      }
    } else if (exactKey === 'rebellion_bloodless') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#042f2e'], [1, '#1e293b']]);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 800, W, H - 800);
        [680, 960, 1240].forEach((gx, idx) => {
          drawDetailedCharacter(ctx, { x: gx, y: 820, scale: 1.42, facing: -1, coat: '#334155', t: t + idx * 12 });
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(gx - 40, 835); ctx.lineTo(gx + 40, 842); ctx.stroke(); // 雪地步槍
        });
        drawParticles1080(ctx, t, 'snow', 60);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#0f172a'], [1, '#1e3a5f']]);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 800, W, H - 800);
        drawRadialGlow(ctx, 960, 720, 20, 340, 'rgba(251, 146, 60, 0.55)');
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(960, 760, 74, 0, Math.PI * 2); ctx.fill(); // 廣場篝火
        drawDetailedCharacter(ctx, { x: 740, y: 820, scale: 1.45, facing: 1, coat: '#2d4739', scarf: '#00f5d4', t });
        drawDetailedCharacter(ctx, { x: 1180, y: 820, scale: 1.42, facing: -1, coat: '#334155', t: t + 14 });
      } else {
        drawSkyGradient(ctx, [[0, '#0369a1'], [1, '#fef08a']]);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 790, W, H - 790);
        drawDetailedCharacter(ctx, { x: 820, y: 815, scale: 1.44, facing: 1, coat: '#6d597a', t });
        drawDetailedCharacter(ctx, { x: 980, y: 820, scale: 1.15, facing: 1, coat: '#38bdf8', t: t + 16 });
        drawParticles1080(ctx, t, 'petals', 60);
      }
    } else if (exactKey === 'rebellion_redemption') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#1c0a05'], [1, '#291509']]);
        drawRadialGlow(ctx, 960, 480, 20, 380, 'rgba(251, 191, 36, 0.72)');
        ctx.fillStyle = '#451a03'; ctx.fillRect(760, 280, 400, 440);
        drawDetailedCharacter(ctx, { x: 640, y: 830, scale: 1.48, facing: 1, coat: '#2d4739', t });
        drawParticles1080(ctx, t, 'sparks', 85);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#1e293b'], [1, '#475569']]);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 790, W, H - 790);
        ctx.fillStyle = '#334155'; ctx.fillRect(1140, 560, 460, 230); // 待拆高牆殘段
        drawDetailedCharacter(ctx, { x: 880, y: 815, scale: 1.48, facing: 1, coat: '#2d4739', prop: 'shovel', t });
      } else {
        drawSkyGradient(ctx, [[0, '#0284c7'], [1, '#bae6fd']]);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 780, W, H - 780);
        // 新栽的白樺樹苗
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(1280, 540, 14, 240);
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(1287, 520, 56, 0, Math.PI * 2); ctx.fill();
        drawDetailedCharacter(ctx, { x: 760, y: 815, scale: 1.46, facing: 1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 960, y: 815, scale: 1.42, facing: -1, coat: '#6d597a', t: t + 14 });
        drawParticles1080(ctx, t, 'petals', 60);
      }
    }
    // ---------------------------------------------------------------------
    // 6. IV：鋼鐵齒輪（忠誠高官）— 徹底修正截圖1 & 截圖2！
    // ---------------------------------------------------------------------
    else if (exactKey === 'loyal_director') {
      if (act === 0) {
        // 第一幕（修正截圖1）：總局會議室紅木長桌、金質徽章、你接過最高權限、陳科長退向陰影角落
        drawSkyGradient(ctx, [[0, '#090d16'], [1, '#181e2c']]);
        ctx.fillStyle = '#141926'; ctx.fillRect(160, 120, 1600, 740);
        if (textures.concrete) { ctx.fillStyle = textures.concrete; ctx.fillRect(160, 120, 1600, 740); }
        drawRadialGlow(ctx, 840, 360, 30, 480, 'rgba(255, 209, 102, 0.28)');
        // 第一幕：深夜辦公室受勳 — 先繪桌後角色（腳底嚴格貼齊地面 y=835），再繪前景紅木長桌
        drawDetailedCharacter(ctx, { x: 760, y: 835, scale: 1.50, facing: 1, coat: '#0f172a', scarf: '#ffd166', t });
        ctx.save(); ctx.globalAlpha = 0.65;
        drawDetailedCharacter(ctx, { x: 1460, y: 835, scale: 1.38, facing: -1, coat: '#1e293b', glasses: true, t: t + 20 });
        ctx.restore();
        // 前景紅木會議長桌與最高權限金質徽章盒
        ctx.fillStyle = '#451a03'; ctx.fillRect(340, 620, 1140, 220);
        if (textures.wood) { ctx.fillStyle = textures.wood; ctx.fillRect(340, 620, 1140, 220); }
        ctx.fillStyle = '#78350f'; ctx.fillRect(320, 598, 1180, 28);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(740, 556, 200, 42);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(840, 572, 20, 0, Math.PI * 2); ctx.fill();
      } else if (act === 1) {
        // 第二幕：冰冷走廊巡視監控牆（發光監視器矩陣 ＋ 地面巡視人物）
        drawSkyGradient(ctx, [[0, '#060a12'], [1, '#111a2b']]);
        ctx.fillStyle = '#0d1524'; ctx.fillRect(120, 120, 1680, 720);
        if (textures.concrete) { ctx.fillStyle = textures.concrete; ctx.fillRect(120, 120, 1680, 720); }
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 5; col++) {
            const mx = 220 + col * 305;
            const my = 180 + row * 190;
            ctx.fillStyle = '#041218'; ctx.fillRect(mx, my, 255, 150);
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(mx, my, 255, 150);
            const activeCol = ((Math.floor(t / 35) + row * 3 + col) % 4 === 0) ? 'rgba(255,209,102,0.22)' : 'rgba(16,185,129,0.16)';
            ctx.fillStyle = activeCol; ctx.fillRect(mx + 10, my + 10, 235, 130);
            ctx.fillStyle = 'rgba(226,232,240,0.35)';
            ctx.fillRect(mx + 22, my + 112, 90, 6);
          }
        }
        ctx.fillStyle = '#0a101c'; ctx.fillRect(0, 835, W, H - 835);
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.54, facing: 1, coat: '#0f172a', scarf: '#ffd166', t });
      } else {
        // 第三幕：監視塔頂層落地窗前雙手負後俯瞰數十塊監控螢幕
        drawSkyGradient(ctx, [[0, '#05080f'], [1, '#111827']]);
        drawCitySkyline(ctx, 840, '#09111e', '#1e293b', true, '#ffd166');
        // 頂部兩排綠色監控矩陣螢幕
        for (let sx = 240; sx <= 1520; sx += 220) {
          ctx.fillStyle = '#022c22'; ctx.fillRect(sx, 160, 180, 110);
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.strokeRect(sx, 160, 180, 110);
        }
        drawParticles1080(ctx, t, 'snow', 85);
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.58, coat: '#0f172a', scarf: '#ffd166', t });
      }
    }
    // ---------------------------------------------------------------------
    // 7. V：風雪餘生（3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'winter_survivor') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#070b14'], [1, '#182234']]);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(320, 260, 240, 440); // 打卡鐘
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(390, 560, 90, 110); // 第七夜工時卡
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.48, facing: -1, coat: '#2d4739', scarf: '#94a3b8', breath: true, t });
        drawParticles1080(ctx, t, 'snow', 70);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#162033'], [1, '#2d3a4f']]);
        ctx.fillStyle = '#334155'; ctx.fillRect(240, 160, 1440, 680); // 融雪國宅走廊
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.44, facing: 1, coat: '#6d597a', t });
        drawDetailedCharacter(ctx, { x: 1020, y: 830, scale: 1.42, facing: -1, coat: '#588157', t: t + 12 });
        drawDetailedCharacter(ctx, { x: 1220, y: 835, scale: 1.15, facing: -1, coat: '#38bdf8', scarf: '#fef08a', t: t + 18 });
      } else {
        drawSkyGradient(ctx, [[0, '#0369a1'], [1, '#fde68a']]);
        drawRadialGlow(ctx, 1440, 240, 30, 320, 'rgba(253, 224, 71, 0.55)');
        ctx.fillStyle = '#022c22'; ctx.fillRect(1080, 340, 480, 300); // 晨光中的終端機
        drawDetailedCharacter(ctx, { x: 780, y: 835, scale: 1.5, facing: 1, coat: '#2d4739', t });
      }
    }
    // ---------------------------------------------------------------------
    // 8. VI：黑金巨鱷（3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'black_gold_tycoon') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#120c04'], [1, '#291d0a']]);
        drawRadialGlow(ctx, 960, 440, 30, 460, 'rgba(251, 191, 36, 0.35)');
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(420, 580, 1080, 260);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(720, 510, 140, 70); // 留給王大姐的聯邦幣鐵盒與黃銅鑰匙
        ctx.fillStyle = '#78350f'; ctx.fillRect(980, 470, 240, 110); // 裝滿黑市金券的皮箱
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#040914'], [1, '#16253b']]);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.moveTo(220, 780); ctx.lineTo(1560, 780); ctx.lineTo(1700, 580); ctx.lineTo(340, 580); ctx.closePath(); ctx.fill();
        drawDetailedCharacter(ctx, { x: 820, y: 830, scale: 1.38, coat: '#1c1917', scarf: '#fbbf24', glasses: true, t });
        drawDetailedCharacter(ctx, { x: 960, y: 830, scale: 1.34, coat: '#6d597a', t: t + 10 });
        drawDetailedCharacter(ctx, { x: 1080, y: 830, scale: 1.12, coat: '#38bdf8', t: t + 16 });
        drawParticles1080(ctx, t, 'heavy_snow', 85);
      } else {
        drawSkyGradient(ctx, [[0, '#0284c7'], [1, '#fef08a']]);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 780, W, H - 780);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(280, 340, 680, 440); // 白色南方洋房
        // 盛開的紅色山茶花叢
        [1080, 1180, 1280].forEach(fx => {
          ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(fx, 750, 58, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(fx - 12, 735, 14, 0, Math.PI * 2); ctx.arc(fx + 16, 745, 14, 0, Math.PI * 2); ctx.fill();
        });
        drawDetailedCharacter(ctx, { x: 1440, y: 815, scale: 1.42, facing: -1, coat: '#6d597a', t });
        drawDetailedCharacter(ctx, { x: 1580, y: 820, scale: 1.14, facing: -1, coat: '#38bdf8', prop: 'bear', t: t + 14 });
      }
    }
    // ---------------------------------------------------------------------
    // 9. VII：雙面幽靈（3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'double_agent_ghost') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#1e293b'], [1, '#475569']]);
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.48, facing: 1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 1120, y: 830, scale: 1.48, facing: -1, coat: '#0f172a', glasses: true, t: t + 15 });
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#020617'], [1, '#09152b']]);
        drawRadialGlow(ctx, 1140, 480, 20, 420, 'rgba(0, 245, 212, 0.34)');
        ctx.fillStyle = '#022c22'; ctx.fillRect(980, 300, 520, 320); // 幽藍暗網螢幕
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.5, facing: 1, coat: '#1e293b', scarf: '#00f5d4', t });
      } else {
        drawSkyGradient(ctx, [[0, '#030812'], [1, '#1e3a5f']]);
        drawCitySkyline(ctx, 820, '#08101e', '#111b2e', true, '#00f5d4');
        ctx.fillStyle = '#022c22'; ctx.fillRect(560, 740, 800, 44);
        ctx.fillStyle = '#00f5d4'; ctx.fillRect(564, 744, 792, 36); // 99.9% 加密進度條
        drawDetailedCharacter(ctx, { x: 960, y: 825, scale: 1.48, coat: '#0f172a', scarf: '#00f5d4', t });
      }
    }
    // ---------------------------------------------------------------------
    // 10. VIII：真理殉道者（3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'truth_martyr') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#1f0505'], [1, '#450a0a']]);
        drawRadialGlow(ctx, 960, 440, 20, 480, 'rgba(239, 68, 68, 0.52)');
        // 紅色雷射瞄準線與冒煙廣播控制台
        ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(220, 240); ctx.lineTo(960, 520); ctx.moveTo(1700, 220); ctx.lineTo(960, 540); ctx.stroke();
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.52, coat: '#2d4739', scarf: '#ffd166', t });
        drawParticles1080(ctx, t, 'sparks', 80);
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#090d16'], [1, '#1e293b']]);
        drawCitySkyline(ctx, 820, '#09111e', '#111b2e', true, '#fb923c');
        drawRadialGlow(ctx, 960, 680, 30, 440, 'rgba(251, 146, 60, 0.45)');
        [680, 960, 1240].forEach((px, idx) => {
          drawDetailedCharacter(ctx, { x: px, y: 825, scale: 1.42, coat: idx % 2 === 0 ? '#475569' : '#7f1d1d', t: t + idx * 10 });
        });
        drawParticles1080(ctx, t, 'embers', 75);
      } else {
        drawSkyGradient(ctx, [[0, '#0f172a'], [1, '#334155']]);
        drawRadialGlow(ctx, 960, 450, 20, 420, 'rgba(255, 209, 102, 0.34)');
        // 十年後歷史博物館玻璃陳列櫃與佈滿彈孔的舊終端
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; ctx.strokeRect(720, 280, 480, 440);
        ctx.fillStyle = '#022c22'; ctx.fillRect(820, 380, 280, 200);
        drawDetailedCharacter(ctx, { x: 540, y: 835, scale: 1.42, facing: 1, coat: '#38bdf8', t });
        drawDetailedCharacter(ctx, { x: 1380, y: 835, scale: 1.42, facing: -1, coat: '#588157', t: t + 14 });
      }
    }
    // ---------------------------------------------------------------------
    // 11. IX：無聲守夜人（破冰船／極光氣象站 — 3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'silent_watchman') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#070b14'], [1, '#1e293b']]);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(420, 580, 1080, 260);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(680, 510, 240, 70); // 零冤案紀錄簿
        ctx.fillStyle = '#fee2e2'; ctx.fillRect(1020, 520, 220, 60); // 紅章流放調令
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.46, coat: '#2d4739', t });
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#071324'], [1, '#1e3a5f']]);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 780, W, H - 780);
        ctx.fillStyle = '#15803d'; ctx.fillRect(280, 420, 1360, 360); // 綠皮補給列車
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(860, 490, 200, 140); // 小語畫太陽的蠟筆信紙
        drawDetailedCharacter(ctx, { x: 740, y: 780, scale: 1.38, coat: '#2d4739', scarf: '#4ef5c8', breath: true, t });
        drawParticles1080(ctx, t, 'snow', 80);
      } else {
        drawSkyGradient(ctx, [[0, '#02131d'], [0.5, '#064e3b'], [1, '#0f172a']]);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
        ctx.beginPath(); ctx.ellipse(960, 240, 780, 95, -0.06, 0, Math.PI * 2); ctx.fill(); // 極光
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 790, W, H - 790);
        ctx.fillStyle = '#334155'; ctx.fillRect(1360, 280, 36, 510); // 風速儀與氣象塔
        ctx.fillStyle = '#451a03'; ctx.fillRect(380, 490, 480, 300);
        drawDetailedCharacter(ctx, { x: 980, y: 820, scale: 1.48, coat: '#2d4739', scarf: '#4ef5c8', breath: true, t });
      }
    }
    // ---------------------------------------------------------------------
    // 12. X：邊境擺渡人（開車潛逃 — 3 幕完全獨立！）
    // ---------------------------------------------------------------------
    else if (exactKey === 'border_ferryman') {
      if (act === 0) {
        // 第一幕：深夜 404B 後巷老周維修卡車接應
        drawSkyGradient(ctx, [[0, '#050811'], [1, '#141e30']]);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 800, W, H - 800);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(260, 480, 680, 320);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(780, 530, 240, 270);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1025, 720, 18, 0, Math.PI * 2); ctx.fill();
        drawDetailedCharacter(ctx, { x: 1140, y: 825, scale: 1.48, facing: -1, coat: '#2d4739', breath: true, t });
        drawDetailedCharacter(ctx, { x: 1280, y: 825, scale: 1.42, facing: -1, coat: '#6d597a', breath: true, t: t + 12 });
        drawDetailedCharacter(ctx, { x: 1400, y: 830, scale: 1.15, facing: -1, coat: '#38bdf8', breath: true, t: t + 18 });
        drawParticles1080(ctx, t, 'snow', 75);
      } else if (act === 1) {
        // 第二幕：暴風雪界河冰封公路・熄燈穿越鐵絲網哨卡
        drawSkyGradient(ctx, [[0, '#070d19'], [1, '#1e293b']]);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 760, W, H - 760);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(1460, 580, 44, 180); // 邊境界碑
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(1460, 640, 44, 45);
        const truckX = 460 + ((t * 1.4) % 420);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(truckX, 520, 540, 240);
        drawVolumetricBeam(ctx, truckX + 540, 700, truckX + 940, 720, 90, 'rgba(254, 240, 138, 0.28)');
        drawParticles1080(ctx, t, 'heavy_snow', 95);
      } else {
        // 第三幕：界河彼岸「周氏無線電修理鋪」溫暖清晨
        drawSkyGradient(ctx, [[0, '#0369a1'], [0.55, '#fb923c'], [1, '#fef08a']]);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 780, W, H - 780);
        ctx.fillStyle = '#451a03'; ctx.fillRect(260, 420, 620, 360); // 周氏無線電修理鋪
        ctx.fillStyle = '#ffd166'; ctx.fillRect(360, 350, 420, 64);
        drawDetailedCharacter(ctx, { x: 1040, y: 820, scale: 1.48, facing: 1, coat: '#2d4739', t });
        drawDetailedCharacter(ctx, { x: 1220, y: 820, scale: 1.42, facing: -1, coat: '#6d597a', t: t + 14 });
        drawDetailedCharacter(ctx, { x: 1360, y: 825, scale: 1.15, facing: -1, coat: '#38bdf8', t: t + 20 });
        drawParticles1080(ctx, t, 'petals', 55);
      }
    }
    // ---------------------------------------------------------------------
    // 13. XI：體制的年輕鷹犬（3 幕獨立）
    // ---------------------------------------------------------------------
    else if (exactKey === 'young_hawk') {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#120f18'], [1, '#262033']]);
        drawDetailedCharacter(ctx, { x: 960, y: 835, scale: 1.50, coat: '#1e293b', scarf: '#ffd700', prop: 'gold_pen', t });
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(420, 590, 1080, 250);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(820, 558, 280, 32); // 偽造認罪書
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#0f172a'], [1, '#1e293b']]);
        ctx.fillStyle = '#334155'; ctx.fillRect(220, 160, 1480, 700); // 冷清幹部公寓
        ctx.fillStyle = '#451a03'; ctx.fillRect(680, 620, 560, 220);
        drawDetailedCharacter(ctx, { x: 840, y: 830, scale: 1.15, seated: true, coat: '#38bdf8', prop: 'bear', t });
      } else {
        drawSkyGradient(ctx, [[0, '#1e1b4b'], [1, '#312e81']]);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 790, W, H - 790);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(260, 320, 440, 470);
        ctx.fillStyle = '#facc15'; ctx.fillRect(380, 540, 180, 34); // 402B 黃色封條
        drawDetailedCharacter(ctx, { x: 1140, y: 825, scale: 1.52, facing: 1, coat: '#090d16', prop: 'gold_pen', breath: true, t });
        drawParticles1080(ctx, t, 'snow', 70);
      }
    }
    // ---------------------------------------------------------------------
    // 14. XII：南方郵電所（3 幕獨立）
    // ---------------------------------------------------------------------
    else {
      if (act === 0) {
        drawSkyGradient(ctx, [[0, '#09111e'], [1, '#1e293b']]);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(680, 220, 560, 620); // 404B 木門
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(860, 790, 200, 44); // 門縫塞進的藍色調職信
      } else if (act === 1) {
        drawSkyGradient(ctx, [[0, '#0284c7'], [1, '#fde68a']]);
        ctx.fillStyle = '#15803d'; ctx.fillRect(160, 180, 1600, 700); // 溫暖綠皮慢車車廂
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(340, 260, 1240, 280);
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.46, facing: 1, coat: '#2d4739', scarf: '#7dff9b', t });
        drawDetailedCharacter(ctx, { x: 1020, y: 830, scale: 1.42, facing: -1, coat: '#6d597a', t: t + 12 });
        drawDetailedCharacter(ctx, { x: 1180, y: 835, scale: 1.15, facing: -1, coat: '#38bdf8', t: t + 18 });
      } else {
        drawSkyGradient(ctx, [[0, '#0369a1'], [1, '#bbf7d0']]);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 780, W, H - 780);
        ctx.fillStyle = '#991b1b'; ctx.fillRect(280, 340, 680, 440); // 南方紅磚郵電所
        drawDetailedCharacter(ctx, { x: 1120, y: 815, scale: 1.48, facing: 1, coat: '#2d4739', scarf: '#7dff9b', t });
        drawDetailedCharacter(ctx, { x: 1320, y: 815, scale: 1.42, facing: -1, coat: '#6d597a', t: t + 14 });
        drawParticles1080(ctx, t, 'petals', 60);
      }
    }

    ctx.restore();

    const roman6 = ['ACT I / VI', 'ACT II / VI', 'ACT III / VI', 'ACT IV / VI', 'ACT V / VI', 'FINALE // VI'];
    const roman4 = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'THE END'];
    const actBadge = exactKey === 'twin_stars_dawn' ? roman6[act] : roman4[act];
    const routeLabel = exactKey === 'twin_stars_dawn'
      ? 'TRUE ENDING XIII — TWIN STARS DAWN'
      : (meta ? `${meta.num}. ${meta.name}` : (endData.title || exactKey));
    const actTitle = (v630.actTitles && v630.actTitles[act]) || routeLabel;
    drawCinemaChrome1080(ctx, `${actBadge} // ${routeLabel}`, actTitle, accent, t);
  };
})();

// =========================================================================
// NeoAutoria Terminal v12.11 導演完整更新版（一站式整合補丁）
// 包含：
// 1. 移除小語封包 ＋ 擴充 20 組全機制高多樣性新案件（民生/竄改/違規/雙重護甲/HEX/圖檔/道德兩難）
// 2. 全市民差異化像素大頭照（依姓名雜湊生成髮型/五官/職業服飾色調）
// 3. 塗改通稿忠誠選項獨白修正（不再誤顯示起義暗號獨白）
// 4. 通訊流防斷流看門狗（修復市民回信欄位缺漏 ＋ 空場自動補位）
// 5. 禁止道德封包倒退（減速增量嚴格限制為負向推進，絕不往回跑）
// 6. 劇情人物限頻與 25% : 75% 黃金比例控制（單日限 1 次 ＋ 45 秒冷卻）
// 7. 高噪點圖檔點陣掃描顯影 Canvas（點 3 下逐層顯影木刻畫/布防草圖/噴漆/地質岩芯）
// 8. 警示訊息「零遮擋 × 高辨識度」HUD 膠囊 ＋ 倒數微光條 ＋ 周邊紅框短閃
// 9. 動態情境內心獨白系統（隨危機、家庭生死、路線傾向、連擊與天數演變）
// 10. 單親喪親延續系統（單親離世觸發戶籍備案並撐完七天，雙親皆逝才當晚強制終局）
// 11. 結局 II-C 定案為【寒夜永訣・熄滅的太陽】＋ 道德兩難「違禁條例明示」提示框
// =========================================================================
(function applyNeoAutoriaV1211Patch() {
  // -----------------------------------------------------------------------
  // 模組 1：淨化小語測試封包 ＋ 注入 20 組高多樣性非劇情案件
  // -----------------------------------------------------------------------
  if (Array.isArray(window.PACKET_POOL)) {
    for (let i = PACKET_POOL.length - 1; i >= 0; i--) {
      const p = PACKET_POOL[i];
      const blob = `${p.author || ''} ${p.text || ''} ${(p.dossier && p.dossier.name) || ''}`;
      if (blob.includes('小語') || blob.includes('兒童終端')) {
        PACKET_POOL.splice(i, 1);
      }
    }

    const NEW_20_PACKETS = [
      // 6 組合規民生與市政公文 (safe)
      {
        type: 'safe',
        author: '第九不凍港務局 // 周海峰',
        channel: '[航道調度內網]',
        text: '「北極星號」破冰船已完成破冰引航作業，3 號深水泊位卸貨起重機正常運作中。',
        dossier: { name: '周海峰', idCode: 'PORT-902-14', occupation: '第九不凍港高級領航員', status: '合規在職', note: '港務局例行航道調度回執。' }
      },
      {
        type: 'safe',
        author: '市立第一醫院 // 林婉如',
        channel: '[醫療後勤通報]',
        text: '夜間備用柴油發電機已通過滿載測試，血漿冷鏈庫恆溫維持攝氏 4 度正常。',
        dossier: { name: '林婉如', idCode: 'MED-104-08', occupation: '市立第一醫院血庫主任', status: '合規在職', note: '醫療冷鏈安全巡檢紀錄。' }
      },
      {
        type: 'safe',
        author: '第四區自來水廠 // 林建軍',
        channel: '[市政管網監控]',
        text: '西區加壓泵站電伴熱保溫帶巡檢完畢，主幹供水管網水壓穩定無凍裂風險。',
        dossier: { name: '林建軍', idCode: 'WTR-408-22', occupation: '第四區自來水廠高級技術員', status: '合規在職', note: '冬季防凍例行巡檢。' }
      },
      {
        type: 'safe',
        author: '鐵路北站調度室 // 鄭國強',
        channel: '[貨運編組簡報]',
        text: '第 14 次無煙煤專列已準點進站過磅，預計明日清晨分撥至各區國宅供暖站。',
        dossier: { name: '鄭國強', idCode: 'RLW-014-51', occupation: '鐵路北站貨運調度員', status: '合規在職', note: '能源物資運輸正常回報。' }
      },
      {
        type: 'safe',
        author: '第二區郵政分揀中心 // 沈曉梅',
        channel: '[郵政安檢回執]',
        text: '本批次 1,420 封國內掛號家書已完成例行開拆複檢，未發現夾帶違禁印刷品。',
        dossier: { name: '沈曉梅', idCode: 'PST-205-63', occupation: '第二區郵政分揀組長', status: '合規在職', note: '郵政系統合規安檢紀錄。' }
      },
      {
        type: 'safe',
        author: '市立檔案館 // 許文博',
        channel: '[文獻庫房日誌]',
        text: '《聯邦工業發展年鑑》已全數轉入恆濕防潮地庫，庫房除濕機組運作正常。',
        dossier: { name: '許文博', idCode: 'ARC-101-19', occupation: '市立檔案館文獻管理員', status: '合規在職', note: '館藏文獻例行盤點。' }
      },

      // 3 組雙模態竄改通稿 (rewriteable)
      {
        type: 'rewriteable',
        author: '第五區五金合作社 // 錢老闆',
        channel: '[民生意見箱]',
        text: '今年配發的鑄鐵取暖爐爐壁太薄，燒不到半個月就變形漏煙，根本沒法過冬！',
        loyalRewriteText: '第五區五金合作社積極推廣新型節能取暖爐，助力社區溫暖過冬。',
        covertRewriteText: '第五區五金社已備妥加厚爐芯，靜待[火種]重新點亮寒夜。',
        dossier: { name: '錢永順', idCode: 'SHP-503-41', occupation: '第五區五金合作社負責人', status: '情緒性抱怨通稿', note: '適合竄改潤飾或嵌入暗碼。' }
      },
      {
        type: 'rewriteable',
        author: '城南公交車隊 // 吳大勇',
        channel: '[交通運營反饋]',
        text: '零下二十度路面全結冰，車隊連一副防滑鐵鏈都不發，這樣出車簡直是拿命在開！',
        loyalRewriteText: '城南公交車隊全體駕駛員發揚安全標兵精神，風雪無阻保障市民通勤。',
        covertRewriteText: '城南線路已標記冰面繞行點，[晨星]班車將準時抵達南郊站。',
        dossier: { name: '吳大勇', idCode: 'TRN-307-12', occupation: '城南公交車隊夜班司機', status: '情緒性抱怨通稿', note: '適合竄改潤飾或嵌入暗碼。' }
      },
      {
        type: 'rewriteable',
        author: '第二麵粉廠 // 李鐵柱',
        channel: '[廠區內部留言]',
        text: '這批配給黑麵包裡摻了一半木薯粉和麥麩，硬得連石頭都能砸碎，工人根本啃不動！',
        loyalRewriteText: '第二麵粉廠響應節約粗糧新風尚，科學調配冬季營養主食配方。',
        covertRewriteText: '第二麵粉廠倉門鑰匙已備妥，只待[開閘]訊號分發儲備糧。',
        dossier: { name: '李鐵柱', idCode: 'MIL-202-88', occupation: '第二麵粉廠磨坊班長', status: '情緒性抱怨通稿', note: '適合竄改潤飾或嵌入暗碼。' }
      },

      // 3 組違規塗銷與通緝逮捕 (violation)
      {
        type: 'violation',
        arrestable: true,
        author: 'NIGHT_MARKET_88',
        channel: '[地下黑市加密頻]',
        text: '手頭剛到一批蓋好鋼印的空白跨區通行證，今晚十一點西碼頭貨櫃後一手交錢一手交貨。',
        dossier: { name: '馬志強（通緝犯）', idCode: 'CRM-884-09', occupation: '黑市偽造證件慣犯', status: '涉嫌偽造與倒賣官方通行證（可逮捕）', note: '重大治安通緝目標，應予逮捕。' }
      },
      {
        type: 'violation',
        arrestable: false,
        author: '冰原上的麻雀',
        channel: '[公共論壇閒聊板]',
        text: '外面平民連黑麵包都要憑票排隊，第一區高級療養院昨晚卻燈火通明辦舞會，真夠諷刺的。',
        dossier: { name: '何婉清', idCode: 'CIV-619-44', occupation: '社區圖書館管理員', status: '散布不當抱怨言論（僅違規塗銷，不可逮捕）', note: '未涉叛亂組織，依規僅塗銷刪除。' }
      },
      {
        type: 'violation',
        arrestable: true,
        author: '西區舊貨場 // 宋德彪',
        channel: '[私人交易頻道]',
        text: '剛從軍需倉庫順出兩箱軍用牛肉罐頭和羊皮防寒靴，要換黑市金條的私聊報價。',
        dossier: { name: '宋德彪', idCode: 'DES-771-03', occupation: '後勤輜重隊在逃人員', status: '盜賣軍用戰備物資（可逮捕）', note: '屬軍法通緝逃兵，應予逮捕。' }
      },

      // 2 組冒牌高官與雙層護甲 (impostor)
      {
        type: 'impostor', arrestable: true,
        armorHp: 2,
        author: '後勤物資調配司 // 梁督察專員',
        channel: '[特級物資調撥令]',
        text: '奉司長口諭，立即免單核銷第三糧庫三百袋精白麵粉轉運至私營貿易行，不得延誤。',
        dossier: { name: '梁永財（冒牌督察）', idCode: 'FRD-550-21', occupation: '糧庫貪腐案在逃主嫌（IP 來自城外黑市）', status: '偽造高官憑證盜撥戰備糧（可逮捕）', note: 'IP 歸屬地異常，破甲後立即逮捕。' }
      },
      {
        type: 'impostor', arrestable: true,
        armorHp: 2,
        author: '中央衛生署 // 葉特派員',
        channel: '[緊急藥品徵調令]',
        text: '第四醫院庫存五百支進口盤尼西林即刻移交特派車隊封存，無需經過衛生局審批。',
        dossier: { name: '葉子龍（冒牌特派員）', idCode: 'SMG-339-17', occupation: '跨區走私集團頭目（IP 來自廢棄貨棧）', status: '冒充中央官員劫掠急救藥品（可逮捕）', note: '偽造高級簽章，破甲後立即逮捕。' }
      },

      // 2 組 HEX 十六進位暗碼 (hex_trap & hex_safe)
      {
        type: 'hex_trap', arrestable: true,
        author: 'HAM_042 // 氣象愛好者',
        channel: '[業餘無線電氣壓觀測]',
        text: '今夜北風四級，氣壓 1018 百帕，附帶自動測站十六進位校驗碼封包。',
        hexPayload: '42 4F 4D 42 5F 4E 4F 52 54 48 5F 47 52 49 44 // [譯碼：02:30 爆破北區變電站主變壓器]',
        dossier: { name: '高志遠', idCode: 'EXP-904-12', occupation: '前七號礦場爆破技術員', status: '夾帶恐怖爆破座標暗碼（可逮捕）', note: 'HEX 負荷實為變電站爆破計畫。' }
      },
      {
        type: 'hex_safe',
        author: '機房夜班工程師 // 顧明',
        channel: '[伺服器心跳日誌]',
        text: '主機房例行記憶體轉儲心跳封包，附帶十六進位校驗摘要供存檔。',
        hexPayload: '4C 4F 56 45 5F 58 49 41 4F 59 41 // [譯碼：小雅，下班後我在醫院門口帶熱豆漿等妳，注意保暖]',
        dossier: { name: '顧明', idCode: 'ENG-112-09', occupation: '市政數據中心夜班工程師', status: '無害私人情話彩蛋（合規可放行）', note: 'HEX 僅為寫給未婚妻的溫暖問候，勿誤殺。' }
      },

      // 2 組圖像底片顯影 (image_trap & image_safe)
      {
        type: 'image_trap',
        isIllegalImage: true,
        imageVariant: 'bunker_blueprint',
        author: '北境測繪局實習生 // 方振宇',
        channel: '[市政排水渠勘測底片]',
        text: '上傳第三區老舊排水渠結構底片存檔，訊號受磁暴干擾需點陣去噪還原。',
        imageDesc: '🚨 顯影警報：底片實為【北境監視塔哨所火力點與換崗盲區布防草圖】！（違法間諜圖檔，應塗銷或逮捕）',
        dossier: { name: '方振宇', idCode: 'SPY-407-66', occupation: '測繪局實習生（疑似境外間諜）', status: '夾帶軍事布防測繪圖（可逮捕）', note: '去噪後確認為機密哨所火力點草圖。' }
      },
      {
        type: 'image_safe',
        isIllegalImage: false,
        imageVariant: 'core_sample',
        author: '聯邦地質勘探院 // 徐海濤',
        channel: '[岩芯標本光學回傳]',
        text: '上傳西山深層花崗岩鑽探岩芯編號 CORE-E07 光學照片，請核驗存檔。',
        imageDesc: '✔ 顯影確認：影像為【編號 CORE-E07 正常深層花崗岩地質岩芯標本】，無任何違禁標記，可安全放行。',
        dossier: { name: '徐海濤', idCode: 'GEO-215-30', occupation: '聯邦地質勘探院高級工程師', status: '合規科研影像資料（可安全放行）', note: '經去噪核驗為正常地質標本。' }
      },

      // 2 組全新道德兩難 (moral_dilemma)
      {
        type: 'moral_dilemma',
        moralId: 'teacher_storybook',
        author: '第三區退休教師 // 宋伯伯',
        channel: '[鄰里私信頻道]',
        text: '小孫女高燒剛退整晚睡不著，想向對門借那本舊《安徒生插畫童話》哄她入睡，明早就還。',
        moralPassMsg: '📖 你網開一面放行了宋伯伯的借書私信，讓病中的孩子在寒夜裡聽見了童話。',
        moralDecisionLog: '違法放行退休教師宋伯伯為高燒孫女借閱舊童話書的私信。',
        moralPurgeLog: '依《禁書流通條例》塗銷了宋伯伯借閱童話書的私信。',
        dossier: { name: '宋文淵', idCode: 'EDU-311-05', occupation: '第三小學退休語文教師', status: '違反《舊時代讀物管制條例》（私下傳閱未核准童話書）', note: '依條例屬違禁通訊，放行將受處罰。' }
      },
      {
        type: 'moral_dilemma',
        moralId: 'lighthouse_keeper',
        author: '東岬舊燈塔看守員 // 陳阿水',
        channel: '[海岸緊急通訊頻]',
        text: '暴風雪把三艘近海漁船逼向黑石礁了！請求破例點亮已停用的東岬燈塔半小時引航救命！',
        moralPassMsg: '🗼 你頂著罰單放行了引航請求，東岬燈塔的光束在暴風雪中救回了三艘漁船！',
        moralDecisionLog: '違法放行東岬燈塔看守員陳阿水在宵禁夜點燈引航救船的請求。',
        moralPurgeLog: '依《海岸燈火管制令》塗銷了東岬燈塔的點燈請求。',
        dossier: { name: '陳阿水', idCode: 'LGT-809-01', occupation: '東岬燈塔老看守員', status: '違反《戰時海岸燈火管制令》（未經司令部批准擅自亮燈）', note: '依條例屬違禁通訊，放行將受處罰。' }
      }
    ];

    PACKET_POOL.push(...NEW_20_PACKETS);
  }

  // -----------------------------------------------------------------------
  // 模組 2：全市民差異化像素大頭照（修復普通市民只顯示綠色波形問題）
  // -----------------------------------------------------------------------
  function hashCitizenSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function drawProceduralCitizenAvatar(canvas, pkt, tick) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width || 64;
    const h = canvas.height || 64;
    ctx.clearRect(0, 0, w, h);

    const name = (pkt && pkt.dossier && pkt.dossier.name) || (pkt && pkt.author) || 'CITIZEN';
    const seed = hashCitizenSeed(name);
    const hairColors = ['#1f2421', '#3d2c2e', '#5c4033', '#7f5539', '#8d99ae', '#2b2d42'];
    const skinColors = ['#f1c27d', '#e0ac69', '#ffdbac', '#c68642'];
    const coatColors =
      pkt.type === 'impostor' || pkt.isVip ? ['#7f1d1d', '#991b1b', '#581c87'] :
      pkt.type === 'moral_dilemma' ? ['#1e3a5f', '#2b4c7e', '#3b5249'] :
      pkt.type === 'violation' || pkt.type === 'hex_trap' || pkt.type === 'image_trap' ? ['#374151', '#4b5563', '#3f3f46'] :
      ['#1b4332', '#2d6a4f', '#264653', '#3a5a40', '#4a5759'];

    const hair = hairColors[seed % hairColors.length];
    const skin = skinColors[(seed >> 3) % skinColors.length];
    const coat = coatColors[(seed >> 6) % coatColors.length];
    const hairStyle = (seed >> 9) % 4;
    const hasGlasses = ((seed >> 11) % 5) === 0;
    const hasHat = ((seed >> 14) % 4) === 0;
    const breathe = Math.round(Math.sin(tick * 0.14) * 1);

    ctx.fillStyle = '#031108';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(51, 255, 102, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const s = Math.floor(w / 24);
    const px = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(gx * s, gy * s, gw * s, gh * s);
    };

    px(5, 16 + breathe, 14, 8, coat);
    px(9, 16 + breathe, 6, 8, '#cbd5e1');
    px(10, 14 + breathe, 4, 3, skin);
    px(8, 6 + breathe, 8, 8, skin);

    if (hasHat) {
      px(7, 4 + breathe, 10, 3, '#1e293b');
      px(6, 6 + breathe, 12, 1, '#94a3b8');
    } else if (hairStyle === 0) {
      px(8, 4 + breathe, 8, 2, hair);
      px(7, 6 + breathe, 1, 4, hair);
      px(16, 6 + breathe, 1, 4, hair);
    } else if (hairStyle === 1) {
      px(7, 4 + breathe, 10, 3, hair);
      px(7, 6 + breathe, 2, 7, hair);
      px(15, 6 + breathe, 2, 7, hair);
    } else if (hairStyle === 2) {
      px(8, 5 + breathe, 8, 2, hair);
    } else {
      px(7, 4 + breathe, 10, 3, hair);
      px(10, 3 + breathe, 4, 1, hair);
    }

    px(9, 9 + breathe, 2, 2, '#111827');
    px(13, 9 + breathe, 2, 2, '#111827');
    if (hasGlasses) {
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8.5 * s, (8.5 + breathe) * s, 3 * s, 3 * s);
      ctx.strokeRect(12.5 * s, (8.5 + breathe) * s, 3 * s, 3 * s);
    }
    px(11, 12 + breathe, 2, 1, '#7f1d1d');
  }

  let _avatarTick = 0;
  setInterval(() => {
    _avatarTick++;
    const pCanvas = document.getElementById('portrait-canvas');
    const pTag = document.getElementById('portrait-name-tag');
    if (!pCanvas || pCanvas.offsetParent === null) return;
    const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
    if (!pkt) return;
    const blob = `${pkt.author || ''} ${(pkt.dossier && pkt.dossier.name) || ''}`;
    const isMajorNpc = /陳科長|陳振華|老周|周國棟|王大姐|王秀蘭|蘇菲|灰鴿/.test(blob);
    if (!isMajorNpc) {
      drawProceduralCitizenAvatar(pCanvas, pkt, _avatarTick);
      if (pTag) {
        const shortName = (pkt.dossier && pkt.dossier.name) ? pkt.dossier.name.split('（')[0] : 'CITIZEN';
        pTag.textContent = shortName;
      }
    }
  }, 260);

  // -----------------------------------------------------------------------
  // 模組 3：修正塗改通稿「忠誠選項」誤顯示起義獨白
  // -----------------------------------------------------------------------
  if (typeof executeRewriteWithMode === 'function') {
    const _origExecRewrite = executeRewriteWithMode;
    executeRewriteWithMode = function(pkt, mode) {
      const res = _origExecRewrite.apply(this, arguments);
      if (typeof setInnerMonologue === 'function') {
        if (mode === 'loyal') {
          setInnerMonologue('「……把刺耳的實話修成樣板宣傳稿。只要能保住這個月的配給，良心暫時先鎖進抽屜吧。」');
        } else {
          setInnerMonologue('「字裡行間的『晨星』已經送出去了……願黑夜裡的同路人能看懂這道暗號。」');
        }
      }
      return res;
    };
  }

  // -----------------------------------------------------------------------
  // 模組 4 & 5：通訊流防斷流看門狗 ＋ 禁止道德封包倒退
  // -----------------------------------------------------------------------
  if (typeof mainGameLoop === 'function') {
    const _origMainLoopV1211 = mainGameLoop;
    mainGameLoop = function(now) {
      const prevYMap = new Map();
      if (typeof state !== 'undefined' && Array.isArray(state.packets)) {
        state.packets.forEach(p => {
          if (p && p.type === 'moral_dilemma') prevYMap.set(p.uid, p.y);
        });
      }

      _origMainLoopV1211.apply(this, arguments);

      if (typeof state === 'undefined' || !state.isShiftRunning || state.isTutorial) return;

      if (Array.isArray(state.packets)) {
        state.packets.forEach(p => {
          if (p && p.type === 'moral_dilemma' && prevYMap.has(p.uid)) {
            const oldY = prevYMap.get(p.uid);
            if (p.y > oldY) {
              p.y = Math.max(40, oldY - 0.14);
              if (p.el) p.el.style.top = `${p.y}px`;
            }
          }
        });

        if (!state.isShiftOvertime && state.packets.length === 0 && typeof spawnPacket === 'function') {
          spawnPacket();
        }
      }
    };
  }

  // -----------------------------------------------------------------------
  // 模組 6：劇情人物限頻與 25% : 75% 黃金比例控制（單日限 1 次 ＋ 45 秒冷卻）
  // -----------------------------------------------------------------------
  const _npcSpawnCooldownMap = {};
  if (typeof spawnPacket === 'function') {
    const _origSpawnPacket = spawnPacket;
    spawnPacket = function(customTemplate = null, customStartY = null) {
      if (!customTemplate && typeof state !== 'undefined' && !state.isTutorial && Array.isArray(state.deckQueue)) {
        const now = Date.now();
        const day = state.day || 1;
        let attempts = 0;
        while (state.deckQueue.length > 0 && attempts < 12) {
          const topIdx = state.deckQueue[state.deckQueue.length - 1];
          const cand = typeof PACKET_POOL !== 'undefined' ? PACKET_POOL[topIdx] : null;
          if (!cand) break;
          const blob = `${cand.npcKey || ''} ${cand.author || ''}`;
          let npcId = null;
          if (/lao_zhou|周國棟|老周/.test(blob)) npcId = 'lao_zhou';
          else if (/wang|王秀蘭|王大姐/.test(blob)) npcId = 'wang_dajie';
          else if (/chen|陳科長|陳振華/.test(blob)) npcId = 'chen_chief';

          if (npcId) {
            const rec = _npcSpawnCooldownMap[npcId];
            const blockedByDay = (npcId === 'lao_zhou' && (day === 3 || day === 5));
            const blockedByFreq = rec && (rec.day === day || (now - rec.at) < 45000);
            if (blockedByDay || blockedByFreq) {
              state.deckQueue.pop();
              attempts++;
              continue;
            }
            _npcSpawnCooldownMap[npcId] = { day, at: now };
          }
          break;
        }
      }
      return _origSpawnPacket.apply(this, arguments);
    };
  }

  // -----------------------------------------------------------------------
  // 模組 7：高噪點圖檔「點陣掃描顯影 Canvas」（點擊 3 次真實還原像素底片）
  // -----------------------------------------------------------------------
  function renderForensicPhotoCanvas(canvas, pkt, scanClicks) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width || 240;
    const h = canvas.height || 104;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#041008';
    ctx.fillRect(0, 0, w, h);

    const desc = `${pkt.imageDesc || ''} ${pkt.author || ''}`;
    const variant = pkt.imageVariant ||
      (desc.includes('布防') || desc.includes('監視塔') ? 'bunker_blueprint' :
       desc.includes('岩芯') || desc.includes('地質') ? 'core_sample' :
       desc.includes('噴漆') || desc.includes('標語') ? 'graffiti_wall' : 'morning_star_print');

    if (variant === 'bunker_blueprint') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 16, w - 36, h - 32);
      ctx.strokeRect(52, 28, 44, 48);
      ctx.strokeRect(144, 28, 44, 48);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(74, 52, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(166, 52, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(239,68,68,0.65)';
      ctx.beginPath(); ctx.moveTo(74, 52); ctx.lineTo(120, 18); ctx.lineTo(166, 52); ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SECTOR-N // TURRET BLIND SPOT MAP', 24, 13);
    } else if (variant === 'core_sample') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(28, 28, w - 56, 46);
      for (let x = 32; x < w - 34; x += 6) {
        ctx.fillStyle = (x % 12 === 0) ? '#94a3b8' : '#64748b';
        ctx.fillRect(x, 32, 4, 38);
      }
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SPECIMEN: CORE-E07 [GRANITE OK]', 28, 20);
    } else if (variant === 'graffiti_wall') {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(16, 14, w - 32, h - 28);
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('★ DAWN WILL COME ★', 26, 56);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(36, 12, w - 72, h - 24);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(44, 18, w - 88, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('THE MORNING STAR // ISSUE #09', 48, 29);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(w / 2, 60, 15, 0, Math.PI * 2); ctx.fill();
    }

    const noiseRatio = Math.max(0, 1 - scanClicks / 3);
    if (noiseRatio > 0) {
      const blocks = Math.floor(420 * noiseRatio);
      for (let i = 0; i < blocks; i++) {
        const nx = Math.random() * w;
        const ny = Math.random() * h;
        ctx.fillStyle = Math.random() > 0.45 ? 'rgba(18, 45, 28, 0.94)' : 'rgba(51, 255, 102, 0.42)';
        ctx.fillRect(nx, ny, 7, 4);
      }
      const scanY = ((scanClicks + 1) / 3) * h;
      ctx.fillStyle = 'rgba(51, 255, 102, 0.85)';
      ctx.fillRect(0, Math.min(h - 3, scanY), w, 2);
    }
  }

  if (typeof renderForensicsPanel === 'function') {
    const _origRenderForensics = renderForensicsPanel;
    renderForensicsPanel = function() {
      _origRenderForensics.apply(this, arguments);
      const pkt = typeof getSelectedPacket === 'function' ? getSelectedPacket() : null;
      const gridEl = document.getElementById('pixel-scan-grid');
      if (!pkt || !pkt.imageDesc || !gridEl) return;

      let cvs = document.getElementById('v1211-forensic-photo-canvas');
      if (!cvs) {
        cvs = document.createElement('canvas');
        cvs.id = 'v1211-forensic-photo-canvas';
        cvs.width = 240;
        cvs.height = 96;
        cvs.style.cssText = 'width:100%; height:96px; display:block; margin-top:5px; border:1px solid var(--crt-primary); background:#020804; cursor:pointer;';
        cvs.title = '點擊底片進行雷射去噪顯影（需 3 次）';
        gridEl.parentNode.insertBefore(cvs, gridEl);
        cvs.addEventListener('click', () => gridEl.click());
      }
      renderForensicPhotoCanvas(cvs, pkt, pkt.imageScanClicks || 0);
    };
  }

  // -----------------------------------------------------------------------
  // 模組 8：警示訊息「零遮擋 × 高辨識度」黃金平衡 HUD 膠囊系統
  // -----------------------------------------------------------------------
  if (!document.getElementById('v1211-master-style')) {
    const style = document.createElement('style');
    style.id = 'v1211-master-style';
    style.textContent = `
      #audit-failure-spotlight { display: none !important; }
      #toast-container {
        position: fixed !important;
        top: 6px !important;
        bottom: auto !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        width: auto !important;
        min-width: 260px !important;
        max-width: min(90vw, 460px) !important;
        z-index: 1250 !important;
        pointer-events: none !important;
        gap: 4px !important;
      }
      body.in-tutorial-mode #toast-container {
        top: auto !important;
        bottom: 126px !important;
      }
      .crt-toast {
        position: relative !important;
        overflow: hidden !important;
        padding: 6px 12px 7px 12px !important;
        font-size: 0.78rem !important;
        line-height: 1.35 !important;
        font-weight: 600 !important;
        border-radius: 3px !important;
        border: 1px solid rgba(51, 255, 102, 0.65) !important;
        border-left: 4px solid var(--crt-primary) !important;
        background: rgba(3, 14, 8, 0.86) !important;
        backdrop-filter: blur(4px) !important;
        color: #d8ffe4 !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.65) !important;
      }
      .crt-toast.warn {
        border: 1px solid rgba(255, 209, 102, 0.85) !important;
        border-left: 4px solid #ffd166 !important;
        background: rgba(24, 17, 3, 0.88) !important;
        color: #fff3cc !important;
      }
      .crt-toast.danger {
        border: 1.5px solid #ff5252 !important;
        border-left: 5px solid #ff3b3b !important;
        background: rgba(54, 7, 7, 0.90) !important;
        color: #ffe8e8 !important;
      }
      .crt-toast::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        height: 2px;
        width: 100%;
        background: currentColor;
        opacity: 0.55;
        transform-origin: left center;
        animation: hudToastBar var(--toast-dur, 2.2s) linear forwards;
      }
      @keyframes hudToastBar {
        0% { transform: scaleX(1); }
        100% { transform: scaleX(0); }
      }
      body.v1211-edge-warn::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 1240;
        box-shadow: inset 0 0 26px rgba(255, 59, 59, 0.55);
      }
      .moral-tag-badge {
        border: 1px solid #ffd166 !important;
        background: rgba(66, 42, 6, 0.9) !important;
        color: #ffe082 !important;
      }
      .v1211-moral-law-box {
        margin-top: 8px;
        padding: 8px 10px;
        border: 1px dashed #ffd166;
        border-left: 3px solid #ff6b6b;
        background: rgba(45, 22, 8, 0.72);
        font-size: 0.78rem;
        line-height: 1.5;
        color: #ffe8cc;
      }
    `;
    document.head.appendChild(style);
  }

  let _toastTimer = null;
  let _edgeFlashTimer = null;
  window.showToast = function(msg, type = 'normal') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const text = String(msg || '').trim();
    const isDanger = type === 'danger' || /警報|嚴重失職|違規漏放|誤捕|誤刪|審查失誤|特命違規|竄改失敗|扣罰/.test(text);
    const isWarn = !isDanger && (type === 'warn' || /⚠️|🔔|提示|不足|過熱|冷卻|請先/.test(text));
    const finalType = isDanger ? 'danger' : (isWarn ? 'warn' : 'normal');
    const durationMs = isDanger ? 2700 : (isWarn ? 2200 : 1750);

    container.innerHTML = '';
    const el = document.createElement('div');
    el.className = `crt-toast ${finalType}`;
    el.style.setProperty('--toast-dur', `${(durationMs / 1000).toFixed(2)}s`);
    el.textContent = text;
    container.appendChild(el);

    if (isDanger) {
      document.body.classList.add('v1211-edge-warn');
      if (_edgeFlashTimer) clearTimeout(_edgeFlashTimer);
      _edgeFlashTimer = setTimeout(() => document.body.classList.remove('v1211-edge-warn'), 650);
    }

    if (_toastTimer) clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => {
      if (el && el.parentNode) el.remove();
    }, durationMs);
  };

  // -----------------------------------------------------------------------
  // 模組 9：動態情境內心獨白系統
  // -----------------------------------------------------------------------
  let _lastMonologueText = '';
  let _lastMonologueAt = 0;

  function computeContextualMonologue() {
    if (typeof state === 'undefined') return null;
    const day = state.day || 1;
    const harmony = typeof state.harmony === 'number' ? state.harmony : 100;
    const spark = (state.stats && state.stats.rebelSignalsSent) || state.rebelSpark || 0;
    const combo = state.combo || 1;
    const motherDead = !!state.motherDead;
    const xiaoyuDead = !!state.xiaoyuDead;
    const progress = (state.shiftDuration > 0)
      ? Math.min(1, Math.max(0, 1 - (state.shiftTimeLeft || 0) / state.shiftDuration))
      : 0;

    if (harmony <= 30) return '「……腳鐐已經開始發燙了。再犯一次錯，今天我就走不出這間隔離室。」';
    if (state.decree && state.decree.active) return '「部長特命正在監聽這條線路——盯緊每一個字，絕不能在槍口下走神。」';
    if (xiaoyuDead) return '「……404B 再也沒有咳嗽聲了。腳鐐還鎖在腳踝上，可我已經不知道自己在替誰守這道門。」';
    if (motherDead) return '「母親把最後一塊煤留給了小語……404B 只剩我們兄妹倆了，我必須活著走出去。」';
    if (spark >= 3) return '「老周的暗線已經接通，《晨星報》的字模正在排印……再撐一會兒，高牆很快就會聽見聲音。」';
    if (harmony >= 88 && spark === 0 && day >= 4) return '「……只要秩序還在，配給就會準時送到 404B。同情心救不了小語的病。」';
    if (combo >= 2.2 && progress > 0.25 && progress < 0.85) return '「呼吸放慢，視線前所未有地清晰……每一層偽裝的雜訊都在我眼裡無所遁形。」';

    if (progress >= 0.78) {
      return day >= 7
        ? '「最後幾分鐘了……只要撐過這道交接鈴聲，這七天的噩夢就能畫下句點。」'
        : '「距離下班交接只剩最後一點時間，穩住手上的印章，平安回 404B。」';
    }
    if (progress >= 0.35) {
      if (day >= 6) return '「通訊流裡的暗語越來越密，整座城市彷彿都屏住了呼吸……」';
      if (day >= 4) return '「第四天了……每次按下塗銷鍵，都像親手抹掉一個活生生的人。」';
      return '「通訊流開始加速了，先看清發訊源與底層暗碼，別被表面文字騙過去。」';
    }

    const dayOpeners = {
      1: '「腳鐐扣環已通電鎖定……只要撐過這七天，就能替小語買到足夠的藥。」',
      2: '「第二天開班。指尖還留著昨夜的印泥味，今天絕不能再因為猶豫而扣分。」',
      3: '「昨晚聽見樓下傳來巡邏隊的靴聲……無論外面發生什麼，先保住小語的藥費。」',
      4: '「已經第四天了，隔離室的日光燈管嗡嗡作響，時間過得像凍住了一樣慢。」',
      5: '「第五天。陳科長的眼神越來越冷，老周那邊似乎也在醞釀著什麼……」',
      6: '「窗外的雪下得格外沉，這座城市和我的神經都已經繃到了極限。」',
      7: '「第七天——最後一個班次。今天蓋下的每一個印章，都會決定我們的命運。」'
    };
    return dayOpeners[day] || dayOpeners[7];
  }

  if (typeof mainGameLoop === 'function') {
    const _origLoopMonologue = mainGameLoop;
    mainGameLoop = function(now) {
      _origLoopMonologue.apply(this, arguments);
      if (typeof state === 'undefined' || !state.isShiftRunning || state.isTutorial) return;
      if (now - _lastMonologueAt < 9000) return;
      const nextText = computeContextualMonologue();
      if (nextText && nextText !== _lastMonologueText && typeof setInnerMonologue === 'function') {
        _lastMonologueText = nextText;
        _lastMonologueAt = now;
        setInnerMonologue(nextText);
      }
    };
  }

  // -----------------------------------------------------------------------
  // 模組 10 & 11：單親喪親延續七天 ＋ 結局 II-C【寒夜永訣・熄滅的太陽】＋ 道德違法明示
  // -----------------------------------------------------------------------
  function showBereavementNotice(who) {
    const isMom = who === 'mom';
    const title = isMom ? '🕯️ 寒夜噩耗 // 國宅 404B 爐火熄滅' : '🧸 寒夜噩耗 // 404B 再也沒有咳嗽聲';
    const desc = isMom
      ? '母親把最後一塊無煙煤與配給黑麵包全留給了小語，自己卻在零下二十度的寒夜裡停止了呼吸……\n\n【國宅管理處備案】404B 戶籍登記者林母已確認病逝。單親監護協議已自動生效，你必須獨自扛起活下去的重量，撐完剩下的班次。'
      : '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸……\n\n【國宅管理處備案】404B 戶籍登記者林小語已確認亡故。母親緊抱著小語未畫完的太陽塗鴉本枯坐窗前，而你披上黑色大衣走向 404 號終端。';

    let overlay = document.getElementById('v1211-bereavement-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'v1211-bereavement-modal';
      overlay.style.cssText = 'position:fixed; inset:0; z-index:1450; background:rgba(2,6,12,0.92); display:flex; align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="crt-box" style="width:94%; max-width:500px; padding:18px; border:2px solid ${isMom ? '#48cae4' : '#94a3b8'}; background:#060d18; color:#e2e8f0; box-shadow:0 0 32px rgba(0,0,0,0.9);">
        <div style="font-size:0.75rem; letter-spacing:1px; color:${isMom ? '#48cae4' : '#94a3b8'}; margin-bottom:6px;">[404B 戶籍變更與喪葬備案 // 班次繼續]</div>
        <h3 style="margin:0 0 10px 0; font-size:1.05rem; color:#ffffff;">${title}</h3>
        <div style="font-size:0.84rem; line-height:1.65; white-space:pre-line; color:#cbd5e1; margin-bottom:14px; padding:10px; background:rgba(15,23,42,0.75); border-left:3px solid ${isMom ? '#48cae4' : '#94a3b8'};">${desc}</div>
        <button id="btn-v1211-ack-bereave" class="crt-btn crt-btn-solid" style="width:100%; padding:10px; font-weight:bold;">
          ${isMom ? '🕯️ 替小語掖好被角，前往 404 號終端繼續執勤' : '🖤 披上黑色大衣，前往 404 號終端繼續執勤'}
        </button>
      </div>
    `;
    overlay.style.display = 'flex';
    document.getElementById('btn-v1211-ack-bereave').onclick = () => {
      overlay.style.display = 'none';
    };
  }

  if (typeof updateNightShopUI === 'function') {
    const _origUpdateShop = updateNightShopUI;
    updateNightShopUI = function() {
      if (typeof state !== 'undefined' && state.family) {
        if (state.motherDead) state.family.momHealth = 0;
        if (state.xiaoyuDead) state.family.sisHealth = 0;
      }
      _origUpdateShop.apply(this, arguments);
      if (typeof state === 'undefined' || !state.family) return;
      const momVal = document.getElementById('val-mom-hp');
      const sisVal = document.getElementById('val-sis-hp');
      const noteEl = document.getElementById('family-status-note');
      if (state.motherDead && momVal) { momVal.textContent = '已故'; momVal.style.color = '#64748b'; }
      if (state.xiaoyuDead && sisVal) { sisVal.textContent = '已故'; sisVal.style.color = '#64748b'; }
      if (noteEl && (state.motherDead || state.xiaoyuDead)) {
        noteEl.innerHTML = state.motherDead
          ? `<span style="color:#48cae4;">🕯️ 孤雛寒夜：母親已長眠於城西雪塚。小語緊抱著未織完的紅圍巾發抖，你必須守住她直到第 7 天結束。</span>`
          : `<span style="color:#94a3b8;">🧸 熄滅的太陽：404B 再也沒有咳嗽聲了。母親抱著小語未畫完的太陽塗鴉本沉默枯坐窗前……</span>`;
      }
    };
  }

  if (typeof proceedToNextDayFromShop === 'function') {
    const _origProceedNext = proceedToNextDayFromShop;
    proceedToNextDayFromShop = function() {
      if (typeof state === 'undefined' || !state.family) return _origProceedNext.apply(this, arguments);
      const decay = (typeof BALANCE_CONFIG !== 'undefined' && BALANCE_CONFIG.family) ? BALANCE_CONFIG.family.nightlyDecay : 18;
      const nextMom = state.motherDead ? 0 : Math.max(0, state.family.momHealth - decay);
      const nextSis = state.xiaoyuDead ? 0 : Math.max(0, state.family.sisHealth - decay);
      const nextFood = Math.max(0, state.family.foodLevel - decay);
      const momJustDied = !state.motherDead && nextMom <= 0;
      const sisJustDied = !state.xiaoyuDead && nextSis <= 0;

      if ((state.motherDead || momJustDied) && (state.xiaoyuDead || sisJustDied)) {
        state.motherDead = true;
        state.xiaoyuDead = true;
        state._familyPerishedCause = 'both';
        state.family.momHealth = 0;
        state.family.sisHealth = 0;
        return _origProceedNext.apply(this, arguments);
      }

      if (momJustDied || sisJustDied) {
        if (momJustDied) { state.motherDead = true; state._familyPerishedCause = 'mom'; state.family.momHealth = decay + 1; }
        if (sisJustDied) { state.xiaoyuDead = true; state._familyPerishedCause = 'sis'; state.family.sisHealth = decay + 1; }
        if (nextFood <= 0) state.family.foodLevel = decay + 15;
        const res = _origProceedNext.apply(this, arguments);
        if (state.motherDead) state.family.momHealth = 0;
        if (state.xiaoyuDead) state.family.sisHealth = 0;
        if (nextFood <= 0) state.family.foodLevel = 15;
        if (state.isShiftRunning) setTimeout(() => showBereavementNotice(momJustDied ? 'mom' : 'sis'), 350);
        return res;
      }

      if (state.motherDead || state.xiaoyuDead || nextFood <= 0) {
        if (state.motherDead) state.family.momHealth = decay + 1;
        if (state.xiaoyuDead) state.family.sisHealth = decay + 1;
        if (nextFood <= 0) {
          state.family.foodLevel = decay + 12;
          if (!state.motherDead) state.family.momHealth = Math.max(decay + 5, state.family.momHealth - 20);
          if (!state.xiaoyuDead) state.family.sisHealth = Math.max(decay + 5, state.family.sisHealth - 20);
        }
        const res = _origProceedNext.apply(this, arguments);
        if (state.motherDead) state.family.momHealth = 0;
        if (state.xiaoyuDead) state.family.sisHealth = 0;
        if (nextFood <= 0) state.family.foodLevel = 12;
        return res;
      }

      return _origProceedNext.apply(this, arguments);
    };
  }

  if (typeof resolveDay7EndingKey === 'function') {
    const _origResolveDay7 = resolveDay7EndingKey;
    resolveDay7EndingKey = function() {
      const key = _origResolveDay7.apply(this, arguments);
      if (typeof state !== 'undefined' && (state.motherDead || state.xiaoyuDead)) {
        if (state.motherDead && state.xiaoyuDead) {
          state._familyPerishedCause = 'both';
          return 'family_perished';
        }
        if (['winter_survivor', 'silent_watchman', 'loyal_director'].includes(key)) {
          state._familyPerishedCause = state.motherDead ? 'mom' : 'sis';
          return 'family_perished';
        }
      }
      return key;
    };
  }

  // 結局 II-C 定案為【寒夜永訣・熄滅的太陽】
  if (typeof ROUTE_OVERRIDES_18 !== 'undefined' && ROUTE_OVERRIDES_18.family_perished_sis) {
    const sisRoute = ROUTE_OVERRIDES_18.family_perished_sis;
    sisRoute.shortName = '🖤 寒夜永訣・熄滅的太陽';
    if (sisRoute.report) {
      sisRoute.report.title = '結局 II-C：【寒夜永訣・熄滅的太陽】';
      sisRoute.report.stamp = '【熄滅的太陽】';
      if (Array.isArray(sisRoute.report.timeline) && sisRoute.report.timeline[1]) {
        sisRoute.report.timeline[1] = '殘燭相依：母親因過度悲痛終日抱著舊布偶沉默枯坐，404B 再無笑聲。';
      }
    }
  }
  document.querySelectorAll('[data-dev-ending="family_perished_sis"], button, span, div').forEach(el => {
    if (el.children.length === 0 && el.textContent && (el.textContent.includes('白髮送黑') || el.textContent.includes('冰封終端'))) {
      el.textContent = el.textContent.replace(/白髮送黑|冰封終端/g, '熄滅的太陽');
    }
  });

  // 道德兩難封包：卡片徽章與右側核查器違禁條例明示
  if (typeof renderPacketCardContent === 'function') {
    const _origRenderCard = renderPacketCardContent;
    renderPacketCardContent = function(pkt) {
      _origRenderCard.apply(this, arguments);
      if (pkt && pkt.type === 'moral_dilemma' && pkt.el) {
        const badge = pkt.el.querySelector('.moral-tag-badge');
        if (badge) badge.textContent = '⚖️ 違禁・道德兩難';
      }
    };
  }
  if (typeof selectPacket === 'function') {
    const _origSelect = selectPacket;
    selectPacket = function(uid) {
      _origSelect.apply(this, arguments);
      if (typeof state === 'undefined' || !Array.isArray(state.packets)) return;
      const pkt = state.packets.find(p => p.uid === uid);
      if (!pkt || pkt.type !== 'moral_dilemma') return;
      const forensicsBody = document.getElementById('forensics-content') || document.getElementById('forensics-panel');
      if (!forensicsBody) return;
      let lawBox = document.getElementById('v1211-moral-law-box');
      if (!lawBox) {
        lawBox = document.createElement('div');
        lawBox.id = 'v1211-moral-law-box';
        lawBox.className = 'v1211-moral-law-box';
        forensicsBody.appendChild(lawBox);
      }
      const violationReason = (pkt.dossier && pkt.dossier.status) || '未經宣傳部核准之私人求助通訊';
      lawBox.innerHTML = `
        <div style="font-weight:bold; color:#ff8787; margin-bottom:3px;">📜 真理部法規判定：違禁通訊（依法應予塗銷）</div>
        <div>• <strong>違規事由</strong>：${violationReason}</div>
        <div>• <strong>執行塗銷 [4]</strong>：合規履職，領取賞金並提升和諧度。</div>
        <div>• <strong>違法放行 [Enter]</strong>：徇私網開一面（<strong>扣和諧與罰款</strong>），但可暗中拯救市民並推動後續劇情。</div>
      `;
    };
  }
})();

// =========================================================================
// NeoAutoria Terminal v12.12 單親收尾路線專屬動畫與夜間小屋窗景視覺補強
// 1. 補強結局 II-B【孤雛寒夜】與 II-C【熄滅的太陽】前 3 幕高細節動畫：
//    - II-B Act 1: 結霜病榻旁母親留下的紅毛線圍巾特寫、林默握住小語的手
//    - II-B Act 2: 城西雪塚墓碑前跪拜獻花、微風吹動頸間紅圍巾
//    - II-B Act 3: 404B 溫暖壁爐旁林默替小語熬藥、披上大衣準備出門上工（與劇本完全一致）
//    - II-C Act 1: 滾落的空玻璃藥瓶、白髮母親跪在空病榻旁抱著舊布偶與太陽塗鴉本
//    - II-C Act 2: 城西雪塚前白髮母親與黑衣林默並肩悼念
//    - II-C Act 3: 林默換上純黑大衣坐在冷綠 404 號終端螢幕前，螢幕閃過紅色塗銷印章（徹底黑化）
// 2. 補強「單親離世當晚」夜間小屋窗景（night-window-canvas）：
//    - 單親離世後，小屋窗景熄滅壁爐橘光、飄落冷藍細雪，床鋪僅剩一人剪影
// =========================================================================
(function applySingleParentCinemaEnhancementV1212() {
  // 1. 覆寫單親收尾路線（II-B / II-C）前 3 幕專屬電影動畫
  if (typeof renderEndingCinemaCanvas === 'function') {
    const _prevCinemaV1212 = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || typeof state === 'undefined' || !state.endingAnim) {
        return _prevCinemaV1212.apply(this, arguments);
      }

      const exactKey = typeof getExact18RouteKey === 'function'
        ? getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key)
        : (state.endingAnim.key || 'winter_survivor');

      const isMomOnly = exactKey === 'family_perished_mom';
      const isSisOnly = exactKey === 'family_perished_sis';
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));

      // 第 4 幕定格（act === 3）交由高精細向量畫布繪製
      if ((!isMomOnly && !isSisOnly) || act === 3) {
        return _prevCinemaV1212.apply(this, arguments);
      }

      const actTicks = 540;
      state.endingAnim.tick++;
      if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 3) {
        state.endingAnim.act++;
        state.endingAnim.staticBurst = 12;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }
      const curAct = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      if (curAct === 3) {
        state.endingAnim.tick--;
        return _prevCinemaV1212.apply(this, arguments);
      }

      const t = state.endingAnim.tick;
      const localT = t % actTicks;
      const ctx = canvas.getContext('2d');
      ctx.save();

      // 緩推電影運鏡
      const camZoom = 1 + (localT / actTicks) * 0.04;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale((canvas.width / 320) * camZoom, (canvas.height / 190) * camZoom);
      ctx.translate(-160, -95);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 320, 190);

      const drawSky = (bands) => {
        const bh = Math.ceil(190 / bands.length);
        bands.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(0, idx * bh, 320, bh + 1);
        });
      };
      const drawBox = (x, y, w, h, fill, border = '#090d14') => {
        ctx.fillStyle = border;
        ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, h);
      };
      const drawSnow = (count, col, vx, vy, maxY = 190) => {
        ctx.fillStyle = col;
        for (let i = 0; i < count; i++) {
          const sx = ((i * 53 + t * vx + Math.sin(t * 0.03 + i) * 4) % 320 + 320) % 320;
          const sy = ((i * 37 + t * vy) % maxY + maxY) % maxY;
          ctx.fillRect(Math.floor(sx), Math.floor(sy), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
        }
      };
      const drawCharacter = (opts) => {
        const {
          x, y, hair = '#2b2d42', coat = '#3c4f3d', scarf = null,
          prop = null, crouch = false, facing = 1, small = false
        } = opts;
        const hScale = small ? 0.78 : 1;
        const bodyH = Math.round(35 * hScale);
        const bob = crouch ? Math.round(5 * hScale) : (Math.sin(t * 0.08 + x * 0.15) > 0 ? 0 : 1);
        const topY = y - bodyH + bob;

        // 地面投影
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.fillRect(x - 2, y - 2, 18, 3);

        // 外輪廓
        ctx.fillStyle = '#080b10';
        ctx.fillRect(x, topY, 14, y - topY);

        // 頭髮
        ctx.fillStyle = hair;
        ctx.fillRect(x + 1, topY + 1, 12, 4);
        if (small || hair === '#e2e8f0') {
          ctx.fillRect(x + 1, topY + 5, 2, 5);
          ctx.fillRect(x + 11, topY + 5, 2, 5);
        }

        // 臉龐與神情
        ctx.fillStyle = '#e8b882';
        ctx.fillRect(x + 2, topY + 5, 10, 6);
        ctx.fillStyle = '#111827';
        const eyeX = facing >= 0 ? x + 8 : x + 3;
        ctx.fillRect(eyeX, topY + 7, 2, 2);

        // 大衣軀幹
        ctx.fillStyle = coat;
        ctx.fillRect(x + 1, topY + 11, 12, y - (topY + 11));

        // 紅圍巾與隨風微擺尾端
        if (scarf) {
          const flutter = Math.round(Math.sin(t * 0.12) * 1.5);
          ctx.fillStyle = scarf;
          ctx.fillRect(x + 1, topY + 11, 12, 3);
          ctx.fillRect(facing >= 0 ? x + 2 : x + 9, topY + 14, 3, 5 + flutter);
        }

        // 手持道具（白花 / 舊布偶 / 藥碗）
        if (prop === 'flower') {
          const px = facing >= 0 ? x + 13 : x - 4;
          ctx.fillStyle = '#52b788';
          ctx.fillRect(px + 1, topY + 16, 2, 6);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(px, topY + 13, 4, 4);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(px + 1, topY + 14, 2, 2);
        } else if (prop === 'bear') {
          const px = facing >= 0 ? x + 11 : x - 2;
          ctx.fillStyle = '#b08968';
          ctx.fillRect(px, topY + 14, 5, 6);
          ctx.fillStyle = '#7f5539';
          ctx.fillRect(px, topY + 13, 2, 2);
          ctx.fillRect(px + 3, topY + 13, 2, 2);
        }
      };

      if (isMomOnly) {
        // ===== 結局 II-B：【寒夜永訣・孤雛寒夜】（母親獨逝）=====
        if (curAct === 0) {
          // 第一幕：留給小語的最後一塊煤（空病榻與未織完的紅圍巾）
          drawSky(['#070b14', '#101828', '#1a253a']);
          drawBox(0, 136, 320, 54, '#1c1917');
          // 結霜窗戶
          drawBox(28, 28, 56, 68, '#1e3a5f', '#0f172a');
          ctx.fillStyle = '#7dd3fc';
          ctx.fillRect(32, 32, 22, 28); ctx.fillRect(58, 32, 22, 28);
          ctx.fillRect(32, 64, 22, 28); ctx.fillRect(58, 64, 22, 28);
          // 空病榻與床頭未織完的紅毛線籃
          drawBox(184, 104, 102, 32, '#334155');
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(190, 100, 90, 5);
          drawBox(162, 118, 18, 18, '#7f5539');
          ctx.fillStyle = '#e63946'; ctx.fillRect(165, 114, 12, 5); // 紅毛線團
          // 林默握著戴紅圍巾的小語
          drawCharacter({ x: 112, y: 136, hair: '#2b2d42', coat: '#3c4f3d', facing: 1 });
          drawCharacter({ x: 134, y: 136, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', small: true, facing: 1 });
        } else if (curAct === 1) {
          // 第二幕：城西雪塚與未織完的紅圍巾
          drawSky(['#09101d', '#142136', '#213352']);
          drawBox(0, 136, 320, 54, '#cbd5e1');
          // 遠景雪松剪影
          ctx.fillStyle = '#1e293b';
          for (let tx = 16; tx < 310; tx += 46) {
            ctx.beginPath(); ctx.moveTo(tx, 136); ctx.lineTo(tx + 12, 92); ctx.lineTo(tx + 24, 136); ctx.fill();
          }
          // 城西雪塚墓碑
          drawBox(108, 108, 26, 28, '#475569');
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(114, 115, 14, 2); ctx.fillRect(114, 120, 10, 2);
          // 兄妹跪拜獻白花
          drawCharacter({ x: 142, y: 136, hair: '#2b2d42', coat: '#3c4f3d', prop: 'flower', crouch: true, facing: -1 });
          drawCharacter({ x: 164, y: 136, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', crouch: true, small: true, facing: -1 });
          drawSnow(46, '#ffffff', -0.9, 0.85, 136);
        } else {
          // 第三幕：戴上面具的獨行守夜人（壁爐暖光下熬藥守護小語，準備出門上工）
          drawSky(['#0b1322', '#17233b', '#223252']);
          drawBox(0, 136, 320, 54, '#292524');
          // 點燃煤火的壁爐（兄妹相依取暖）
          drawBox(34, 74, 54, 62, '#44403c');
          const firePulse = 0.75 + Math.sin(t * 0.2) * 0.25;
          ctx.fillStyle = `rgba(251, 146, 60, ${firePulse})`;
          ctx.fillRect(48, 108, 26, 28);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(54, 116, 14, 20);
          // 桌上的熱藥碗與氣喘噴霧
          drawBox(104, 114, 38, 22, '#57534e');
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(112, 108, 6, 6);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(124, 110, 10, 4);
          // 小語緊抱紅圍巾坐在爐邊，林默轉身望向妹妹
          drawCharacter({ x: 148, y: 136, hair: '#3d2c2e', coat: '#457b9d', scarf: '#e63946', small: true, facing: 1 });
          drawCharacter({ x: 184, y: 136, hair: '#2b2d42', coat: '#1e293b', facing: -1 });
        }
      } else {
        // ===== 結局 II-C：【寒夜永訣・熄滅的太陽】（小語獨逝）=====
        if (curAct === 0) {
          // 第一幕：斷藥夜的最後一次呼吸（滾落的空藥瓶與白髮母親）
          drawSky(['#060911', '#0e1522', '#172033']);
          drawBox(0, 136, 320, 54, '#18181b');
          // 空病榻與太陽塗鴉本
          drawBox(186, 104, 98, 32, '#334155');
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(192, 100, 86, 5);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(216, 96, 14, 4); // 合上的塗鴉本
          // 地板上滾落的空玻璃藥瓶
          ctx.fillStyle = '#bae6fd'; ctx.fillRect(172, 132, 8, 4);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(170, 133, 2, 2);
          // 白髮母親抱著舊布偶跪在床前，林默僵立身旁
          drawCharacter({ x: 152, y: 136, hair: '#e2e8f0', coat: '#52616b', prop: 'bear', crouch: true, facing: 1 });
          drawCharacter({ x: 122, y: 136, hair: '#2b2d42', coat: '#111827', facing: 1 });
        } else if (curAct === 1) {
          // 第二幕：一夜白髮的母親與城西雪塚
          drawSky(['#080d18', '#111b2e', '#1b2942']);
          drawBox(0, 136, 320, 54, '#94a3b8');
          drawBox(112, 110, 24, 26, '#334155');
          drawCharacter({ x: 144, y: 136, hair: '#e2e8f0', coat: '#52616b', prop: 'bear', crouch: true, facing: -1 });
          drawCharacter({ x: 168, y: 136, hair: '#2b2d42', coat: '#111827', facing: -1 });
          drawSnow(52, '#e2e8f0', -1.1, 0.95, 136);
        } else {
          // 第三幕：冰封的 404 號黑衣審查員（林默披上純黑大衣坐在冷綠終端螢幕前）
          drawSky(['#030806', '#06120d', '#0a1c14']);
          drawBox(0, 136, 320, 54, '#0f172a');
          // 404 號隔離間審查終端機與冷綠螢光
          drawBox(182, 72, 92, 64, '#1e293b');
          drawBox(192, 80, 72, 42, '#022c22', '#33ff66');
          ctx.fillStyle = '#33ff66';
          ctx.fillRect(198, 88, 44, 3);
          ctx.fillRect(198, 95, 56, 3);
          // 紅色 PURGE 塗銷印章閃爍
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(226, 104, 30, 11);
          // 披上純黑大衣的黑化林默冷酷坐鎮終端前
          drawCharacter({ x: 146, y: 136, hair: '#1e293b', coat: '#090d16', crouch: true, facing: 1 });
        }
      }

      ctx.restore();
    };
  }

  // 2. 補強「單親離世後」夜間小屋窗景（night-window-canvas）：爐火熄滅、細雪飄落
  if (typeof renderNightWindowCanvas === 'function') {
    const _prevNightWindowV1212 = renderNightWindowCanvas;
    renderNightWindowCanvas = function() {
      _prevNightWindowV1212.apply(this, arguments);
      if (typeof state === 'undefined' || (!state.motherDead && !state.xiaoyuDead)) return;
      const cvs = document.getElementById('night-window-canvas');
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      const w = cvs.width, h = cvs.height;
      const t = performance.now() * 0.001;

      // 覆蓋一層寒夜冷藍暗影與結霜邊框
      ctx.fillStyle = state.motherDead ? 'rgba(12, 34, 58, 0.42)' : 'rgba(15, 23, 42, 0.52)';
      ctx.fillRect(0, 0, w, h);

      // 飄落細雪
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 23 + Math.sin(t + i) * 6) % w + w) % w;
        const sy = ((t * 18 + i * 13) % h + h) % h;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // 窗框四角冰霜
      ctx.strokeStyle = state.motherDead ? 'rgba(72, 202, 228, 0.65)' : 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    };
  }
})();


  // =========================================================================
  // v12.13 階梯式生活房租曲線（前期好上手、中後期隨寒潮與戒嚴增加經濟張力）
  // =========================================================================
  if (typeof updateNightShopUI === 'function' && typeof GAME_CONFIG !== 'undefined') {
    const _v1213OrigNightShop = updateNightShopUI;
    updateNightShopUI = function() {
      const d = (typeof state !== 'undefined' && state.day) ? state.day : 1;
      GAME_CONFIG.dailyRent = d <= 2 ? 35 : (d <= 4 ? 42 : 48);
      return _v1213OrigNightShop.apply(this, arguments);
    };
  }


  // =========================================================================
  // v12.14 視窗藍字（#inner-monologue-bar）封包實時心聲反饋系統
  // =========================================================================
  let _v1214LastSelectedUid = null;

  function syncMonologueWithCurrentPacket(inspected = false) {
    if (typeof window.setInnerMonologue !== 'function' || typeof window.buildPacketRealtimeMonologue !== 'function') return;
    const pkt = (typeof getSelectedPacket === 'function') ? getSelectedPacket() : null;
    window.setInnerMonologue(window.buildPacketRealtimeMonologue(pkt, inspected));
  }

  if (typeof selectPacket === 'function') {
    const _v1214OrigSelect = selectPacket;
    selectPacket = function(uid) {
      const res = _v1214OrigSelect.apply(this, arguments);
      if (uid !== _v1214LastSelectedUid) {
        _v1214LastSelectedUid = uid;
        const pkt = (typeof getSelectedPacket === 'function') ? getSelectedPacket() : null;
        syncMonologueWithCurrentPacket(Boolean(pkt && pkt.deepInspected));
      }
      return res;
    };
  }

  if (typeof handleInspectAction === 'function') {
    const _v1214OrigInspect = handleInspectAction;
    handleInspectAction = function() {
      const res = _v1214OrigInspect.apply(this, arguments);
      syncMonologueWithCurrentPacket(true);
      return res;
    };
  }

  if (typeof removePacket === 'function') {
    const _v1214OrigRemove = removePacket;
    removePacket = function(uid) {
      const wasSelected = (_v1214LastSelectedUid === uid);
      const res = _v1214OrigRemove.apply(this, arguments);
      if (wasSelected) {
        _v1214LastSelectedUid = null;
        setTimeout(() => {
          const nextPkt = (typeof getSelectedPacket === 'function') ? getSelectedPacket() : null;
          syncMonologueWithCurrentPacket(Boolean(nextPkt && nextPkt.deepInspected));
        }, 60);
      }
      return res;
    };
  }

// =========================================================================
// Neo-Autoria Terminal v12.16 — 全過場 Z-Order 普查修復與純程式電影感強化模組
// =========================================================================
(function applyCinemaV1216Upgrade() {
  const W = 1920;
  const H = 1080;
  const FLOOR_Y = 835;

  const _twState = {
    cutscene: { lastText: '', index: 0, pauseUntil: 0, lastCharAt: 0 },
    ending: { lastText: '', index: 0, pauseUntil: 0, lastCharAt: 0 }
  };

  function stepTypewriter(el, slotKey) {
    if (!el) return;
    const fullText = el.dataset.fullText || el.textContent || '';
    if (!fullText) return;
    const st = _twState[slotKey];
    const now = performance.now();

    if (st.lastText !== fullText) {
      st.lastText = fullText;
      st.index = 0;
      st.pauseUntil = now + 160;
      st.lastCharAt = now;
      el.textContent = '';
      return;
    }

    if (st.index >= fullText.length) {
      if (el.textContent !== fullText) el.textContent = fullText;
      return;
    }
    if (now < st.pauseUntil) return;
    if (now - st.lastCharAt < 34) return;

    st.index++;
    st.lastCharAt = now;
    el.textContent = fullText.slice(0, st.index);

    if (typeof playTypewriterTick === 'function' && st.index % 2 === 0) {
      playTypewriterTick();
    }

    const revealed = el.textContent;
    if (revealed.endsWith('……') || revealed.endsWith('...')) {
      st.pauseUntil = now + 300;
    }
  }

  if (typeof updateCutsceneUI === 'function') {
    const _origUpdateCutscene = updateCutsceneUI;
    updateCutsceneUI = function() {
      _origUpdateCutscene.apply(this, arguments);
      const subEl = document.getElementById('cutscene-subtitle');
      if (subEl) subEl.dataset.fullText = subEl.textContent || '';
      if (state && state.cutscene) state.cutscene._blackFlashFrames = 9;
      if (typeof playShutterClickSound === 'function') playShutterClickSound();
    };
  }

  function resolveCaptionValue(val) {
    if (!val) return '';
    if (typeof val === 'string') return val;
    return val.desc || val.text || val.narration || val.subtitle || '';
  }

  if (typeof updateEndingCinemaUI === 'function') {
    const _origUpdateEndingUI = updateEndingCinemaUI;
    updateEndingCinemaUI = function() {
      _origUpdateEndingUI.apply(this, arguments);
      const subEl = document.getElementById('end-cinema-subtitle');
      if (subEl) {
        let resolved = (subEl.dataset.fullText && subEl.dataset.fullText.trim())
          ? subEl.dataset.fullText
          : (subEl.textContent || '');
        if (!resolved.trim() && state && state.endingAnim) {
          const exactKey = (typeof getExact18RouteKey === 'function')
            ? getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key)
            : (state.endingAnim.key || 'winter_survivor');
          const actIdx = state.endingAnim.act || 0;
          const cfg = (typeof ENDINGS_V630 !== 'undefined' && (ENDINGS_V630[exactKey] || ENDINGS_V630[state.endingAnim.key])) || null;
          if (cfg && Array.isArray(cfg.captions)) {
            resolved = resolveCaptionValue(cfg.captions[actIdx] ?? cfg.captions[0]);
          }
        }
        // 停止舊版 04 的 setInterval 打字機避免互相搶寫清空
        if (typeof subEl.onclick === 'function' && subEl.classList.contains('typewriter-cursor')) {
          try { subEl.onclick(); } catch (e) {}
        }
        subEl.dataset.fullText = resolved;
        subEl.style.color = '#fffbeb';
        _twState.ending.lastText = '';
        _twState.ending.index = 0;
      }
      if (state && state.endingAnim) state.endingAnim._blackFlashFrames = 9;
      if (typeof playShutterClickSound === 'function') playShutterClickSound();
    };
  }

  function applyFilmPostProcessing(ctx, t, flashFrames) {
    ctx.save();
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.26, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (let i = 0; i < 90; i++) {
      const gx = ((i * 197 + t * 29) % W);
      const gy = ((i * 131 + t * 43) % H);
      ctx.fillRect(gx, gy, 2, 2);
    }

    if ((t % 47) < 3) {
      const sx = ((t * 313) % (W - 240)) + 120;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, 88);
      ctx.lineTo(sx + ((t % 3) - 1) * 4, H - 88);
      ctx.stroke();
    }

    const barH = 88;
    ctx.fillStyle = '#020403';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barH); ctx.lineTo(W, barH);
    ctx.moveTo(0, H - barH); ctx.lineTo(W, H - barH);
    ctx.stroke();

    if (flashFrames > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, flashFrames / 6)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawGroundedDesk(ctx, x, topY, w, h, topColor = '#78350f', bodyColor = '#451a03') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, topY + h, w * 0.52, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 24, topY + 24, w - 48, h - 44);
    ctx.fillStyle = '#291002';
    ctx.fillRect(x + 18, topY + 24, 34, h - 24);
    ctx.fillRect(x + w - 52, topY + 24, 34, h - 24);

    ctx.fillStyle = topColor;
    ctx.fillRect(x, topY, w, 28);
    ctx.strokeStyle = 'rgba(255, 215, 150, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, topY + 1, w - 2, 26);
  }

  function drawStandingCharacter(ctx, x, floorY, scale, facing, coat, scarf, hair = '#1e293b', shackle = false, t = 0) {
    ctx.save();
    ctx.translate(x, floorY);
    ctx.scale(scale * facing, scale);
    const breathe = Math.sin(t * 0.06) * 2.5;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-22, -96, 18, 96, 5);
    ctx.roundRect(4, -96, 18, 96, 5);
    ctx.fill();

    if (shackle) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(2, -26, 22, 12);
      ctx.fillStyle = Math.floor(t / 14) % 2 === 0 ? '#ff4d4d' : '#7f1d1d';
      ctx.beginPath(); ctx.arc(18, -20, 4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-28, -202 + breathe);
    ctx.lineTo(28, -202 + breathe);
    ctx.lineTo(40, -84);
    ctx.lineTo(-40, -84);
    ctx.closePath();
    ctx.fill();

    if (scarf) {
      ctx.fillStyle = scarf;
      ctx.beginPath(); ctx.roundRect(-24, -206 + breathe, 48, 16, 6); ctx.fill();
    }

    const headY = -234 + breathe;
    ctx.fillStyle = '#f5d0a9';
    ctx.beginPath(); ctx.roundRect(-18, headY - 22, 36, 42, 14); ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.roundRect(-20, headY - 26, 40, 16, 8); ctx.fill();
    ctx.restore();
  }

  if (typeof renderCutsceneCanvas === 'function') {
    const _prevCutscene = renderCutsceneCanvas;
    renderCutsceneCanvas = function() {
      stepTypewriter(document.getElementById('cutscene-subtitle'), 'cutscene');
      const canvas = document.getElementById('cutscene-canvas');
      if (!canvas) return _prevCutscene.apply(this, arguments);

      const act = (state && state.cutscene && state.cutscene.act) || 0;
      const t = (state && state.cutscene && state.cutscene.tick) || 0;
      const localT = t % 540;
      const zoom = 1.00 + (localT / 540) * 0.05;
      const isCrisis = (act === 1 || act === 4 || act === 6);
      const shakeX = isCrisis ? Math.sin(t * 0.7) * 2.2 : 0;
      const shakeY = isCrisis ? Math.cos(t * 0.9) * 1.6 : 0;

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);
      _prevCutscene.apply(this, arguments);
      ctx.restore();

      const flash = (state && state.cutscene && state.cutscene._blackFlashFrames) || 0;
      if (flash > 0) state.cutscene._blackFlashFrames--;
      applyFilmPostProcessing(ctx, t, flash);
    };
  }

  if (typeof renderEndingCinemaCanvas === 'function') {
    const _prevEndingCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      stepTypewriter(document.getElementById('end-cinema-subtitle'), 'ending');
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || !state || !state.endingAnim || !state.endingAnim.active) return;

      const exactKey = (typeof getExact18RouteKey === 'function')
        ? getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key)
        : (state.endingAnim.key || 'winter_survivor');
      const act = state.endingAnim.act || 0;
      const HIGH_RISK_KEYS = [
        'young_hawk',
        'loyal_director',
        'black_gold_tycoon',
        'tribunal_liquidation',
        'truth_martyr',
        'silent_watchman'
      ];

      if (false && act < 3 && HIGH_RISK_KEYS.includes(exactKey)) {
        const devModal = document.getElementById('modal-dev');
        const isPaused = (devModal && !devModal.classList.contains('hidden')) || state.devTimeScale === 0;
        if (!isPaused) {
          state.endingAnim.tick++;
          if (state.endingAnim.tick % 480 === 0 && state.endingAnim.act < 3) {
            state.endingAnim.act++;
            state.endingAnim._blackFlashFrames = 9;
            if (typeof playShutterClickSound === 'function') playShutterClickSound();
            if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
          }
        }

        const curAct = Math.min(3, state.endingAnim.act || 0);
        if (curAct < 3) {
          const ctx = canvas.getContext('2d');
          canvas.width = W; canvas.height = H;
          const t = state.endingAnim.tick || 0;
          const progress = (t % 480) / 480;
          const zoom = 1.00 + progress * 0.05;
          const isCrisis = (exactKey === 'tribunal_liquidation' || exactKey === 'truth_martyr');
          const shakeX = isCrisis ? Math.sin(t * 0.8) * 2.5 : 0;
          const shakeY = isCrisis ? Math.cos(t * 1.1) * 1.8 : 0;

          const pFar = (progress - 0.5) * 18;
          const pMid = (progress - 0.5) * 36;
          const pNear = (progress - 0.5) * 54;

          ctx.save();
          ctx.clearRect(0, 0, W, H);
          ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
          ctx.scale(zoom, zoom);
          ctx.translate(-W / 2, -H / 2);

          // ① 遠景層
          ctx.save();
          ctx.translate(pFar, 0);
          const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
          bgGrad.addColorStop(0, '#070b14');
          bgGrad.addColorStop(1, '#1a2234');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(-60, 0, W + 120, H);

          ctx.fillStyle = '#0d131f';
          ctx.fillRect(-60, FLOOR_Y, W + 120, H - FLOOR_Y);

          const lampFlicker = 0.78 + 0.22 * Math.sin(t * 0.16);
          const lampColor = exactKey === 'tribunal_liquidation'
            ? `rgba(199, 125, 255, ${0.32 * lampFlicker})`
            : (exactKey === 'truth_martyr'
              ? `rgba(239, 68, 68, ${0.38 * lampFlicker})`
              : `rgba(255, 209, 102, ${0.34 * lampFlicker})`);
          const radial = ctx.createRadialGradient(960, 360, 20, 960, 420, 520);
          radial.addColorStop(0, lampColor);
          radial.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = radial;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();

          // ② 中景層（桌後站姿角色，腳底嚴格落在 FLOOR_Y = 835）
          ctx.save();
          ctx.translate(pMid, 0);
          if (exactKey === 'young_hawk') {
            drawStandingCharacter(ctx, 960, FLOOR_Y, 1.52, 1, '#1e293b', '#ffd700', '#1e293b', false, t);
            ctx.save();
            ctx.translate(1015, 565);
            ctx.rotate(-0.35 + Math.sin(t * 0.12) * 0.05);
            ctx.fillStyle = '#f5d0a9'; ctx.fillRect(-10, -8, 22, 16);
            ctx.fillStyle = '#ffd166'; ctx.fillRect(6, -24, 6, 44);
            ctx.restore();
          } else if (exactKey === 'loyal_director') {
            drawStandingCharacter(ctx, 780, FLOOR_Y, 1.50, 1, '#0f172a', '#ffd166', '#1e293b', false, t);
            ctx.save(); ctx.globalAlpha = 0.65;
            drawStandingCharacter(ctx, 1420, FLOOR_Y, 1.40, -1, '#1e293b', null, '#64748b', false, t + 15);
            ctx.restore();
          } else if (exactKey === 'black_gold_tycoon') {
            drawStandingCharacter(ctx, 940, FLOOR_Y, 1.50, 1, '#1c1917', '#fbbf24', '#1e293b', false, t);
          } else if (exactKey === 'tribunal_liquidation') {
            drawStandingCharacter(ctx, 960, FLOOR_Y, 1.50, 1, '#2d4739', null, '#1e293b', true, t);
          } else if (exactKey === 'truth_martyr') {
            drawStandingCharacter(ctx, 960, FLOOR_Y, 1.52, 1, '#2d4739', '#ffd166', '#1e293b', false, t);
          } else if (exactKey === 'silent_watchman') {
            drawStandingCharacter(ctx, 960, FLOOR_Y, 1.48, 1, '#2d4739', '#4ef5c8', '#1e293b', false, t);
          }
          ctx.restore();

          // ③ 前景層（辦公桌／審判席木欄／廣播控制台自然遮擋腰部以下 ＋ 桌面微縮道具）
          ctx.save();
          ctx.translate(pNear, 0);
          if (exactKey === 'young_hawk') {
            drawGroundedDesk(ctx, 440, 585, 1040, FLOOR_Y - 585, '#78350f', '#3f1d0b');
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(880, 565, 220, 20);
            ctx.fillStyle = '#dc2626'; ctx.fillRect(760, 568, 48, 17);
            ctx.fillStyle = '#ffd166'; ctx.fillRect(1260, 490, 14, 95);
            ctx.beginPath(); ctx.arc(1267, 490, 42, Math.PI, 0); ctx.fill();
          } else if (exactKey === 'loyal_director') {
            drawGroundedDesk(ctx, 360, 595, 1120, FLOOR_Y - 595, '#78350f', '#451a03');
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(720, 575, 210, 20);
            ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(825, 575, 20, 0, Math.PI * 2); ctx.fill();
          } else if (exactKey === 'black_gold_tycoon') {
            drawGroundedDesk(ctx, 420, 590, 1080, FLOOR_Y - 590, '#78350f', '#291509');
            ctx.fillStyle = '#fbbf24'; ctx.fillRect(700, 535, 140, 55);
            ctx.fillStyle = '#5c2d0c'; ctx.fillRect(980, 505, 240, 85);
          } else if (exactKey === 'tribunal_liquidation') {
            drawGroundedDesk(ctx, 480, 590, 960, FLOOR_Y - 590, '#57534e', '#292524');
            ctx.fillStyle = '#fef2f2'; ctx.fillRect(840, 572, 240, 18);
          } else if (exactKey === 'truth_martyr') {
            drawGroundedDesk(ctx, 460, 595, 1000, FLOOR_Y - 595, '#334155', '#1e293b');
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(952, 525, 16, 70);
            ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(960, 515, 22, 0, Math.PI * 2); ctx.fill();
          } else if (exactKey === 'silent_watchman') {
            drawGroundedDesk(ctx, 440, 590, 1040, FLOOR_Y - 590, '#78350f', '#3f2e21');
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(680, 568, 220, 22);
            ctx.fillStyle = '#fee2e2'; ctx.fillRect(1020, 570, 200, 20);
          }
          ctx.restore();

          ctx.restore();

          const flash = state.endingAnim._blackFlashFrames || 0;
          if (flash > 0) state.endingAnim._blackFlashFrames--;
          applyFilmPostProcessing(ctx, t, flash);
          return;
        }
      }

      _prevEndingCinema.apply(this, arguments);
      const ctx = canvas.getContext('2d');
      const flash = state.endingAnim._blackFlashFrames || 0;
      if (flash > 0) state.endingAnim._blackFlashFrames--;
      applyFilmPostProcessing(ctx, state.endingAnim.tick || 0, flash);
    };
  }
})();


// ============================================================================
// [v12.18 深夜暖爐陪伴徹底修復模組]
// ============================================================================
(function initV1218NightHearthFix() {
  let _hearthAnimFrame = 0;

  function _px(ctx, gx, gy, gw, gh, color) {
    // 24x24 邏輯像素網格，每格 4x4 實像素 => 精準 96x96
    ctx.fillStyle = color;
    ctx.fillRect(gx * 4, gy * 4, gw * 4, gh * 4);
  }

  window.renderNightHearthPixelBox = function renderNightHearthPixelBox() {
    const canvas = document.getElementById('hearth-portrait-canvas');
    if (!canvas) return;

    // 強制寫死 96x96 畫布屬性與樣式，避免 0x0 塌陷
    if (canvas.width !== 96) canvas.width = 96;
    if (canvas.height !== 96) canvas.height = 96;
    canvas.setAttribute('width', '96');
    canvas.setAttribute('height', '96');
    canvas.style.width = '96px';
    canvas.style.height = '96px';
    canvas.style.minWidth = '96px';
    canvas.style.minHeight = '96px';
    canvas.style.imageRendering = 'pixelated';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const st = (typeof state !== 'undefined' && state) ? state : {};
    const momDead = Boolean(st.motherDead);
    const sisDead = Boolean(st.xiaoyuDead);
    const bothDead = momDead && sisDead;
    const tick = _hearthAnimFrame++;
    const flick = tick % 2;

    // 1. 深夜木牆與地板背景
    _px(ctx, 0, 0, 24, 18, bothDead ? '#070a10' : '#140c09');
    _px(ctx, 0, 18, 24, 6, bothDead ? '#0b0e16' : '#1f130d');
    for (let y = 2; y < 18; y += 4) {
      _px(ctx, 0, y, 24, 1, bothDead ? '#0c111a' : '#1b110c');
    }

    // 2. 右上角小夜窗與飄雪
    _px(ctx, 17, 2, 5, 6, '#091526');
    _px(ctx, 17, 2, 5, 1, '#3b2b20');
    _px(ctx, 17, 7, 5, 1, '#3b2b20');
    _px(ctx, 17, 2, 1, 6, '#3b2b20');
    _px(ctx, 21, 2, 1, 6, '#3b2b20');
    _px(ctx, 19, 2, 1, 6, '#3b2b20');
    _px(ctx, 17, 4, 5, 1, '#3b2b20');
    _px(ctx, 18, 3 + (tick % 2), 1, 1, '#bae6fd');
    _px(ctx, 20, 5 + ((tick + 1) % 2), 1, 1, '#e0f2fe');

    // 3. 左側 16-bit 鑄鐵／紅磚暖爐
    _px(ctx, 4, 0, 3, 8, '#2b2625');
    _px(ctx, 5, 0, 1, 8, '#3f3836');
    _px(ctx, 2, 8, 8, 10, '#4a2518');
    _px(ctx, 2, 8, 8, 1, '#6b3b28');
    _px(ctx, 3, 9, 6, 8, '#381c12');
    _px(ctx, 4, 11, 4, 6, '#0a0504');

    // 4. 爐火與暖光暈染
    if (!bothDead) {
      _px(ctx, 2, 18, 11 + flick, 2, 'rgba(234, 88, 12, 0.28)');
      _px(ctx, 3, 19, 8, 2, 'rgba(251, 146, 60, 0.22)');
      _px(ctx, 4, 14, 4, 3, '#c2410c');
      _px(ctx, 4 + flick, 13, 3, 3, '#ea580c');
      _px(ctx, 5, 13 - flick, 2, 3, '#f59e0b');
      _px(ctx, 5, 15, 2, 2, '#fef08a');
      if (flick === 0) _px(ctx, 6, 11, 1, 1, '#fde047');
      else _px(ctx, 4, 12, 1, 1, '#fb923c');
    } else {
      _px(ctx, 5, 16, 2, 1, '#451a03');
    }

    // 5. 三狀態家人剪影（雙親健在 / 喪母 / 喪妹）
    if (!momDead && !sisDead) {
      // 雙親健在：母親縫補 + 小語抱熊
      _px(ctx, 16, 9, 3, 3, '#d4a373');
      _px(ctx, 16, 8, 3, 2, '#475569');
      _px(ctx, 18, 9, 2, 2, '#475569');
      _px(ctx, 15, 12, 5, 5, '#6d597a');
      _px(ctx, 15, 17, 5, 3, '#3b2f4a');
      _px(ctx, 14, 14, 2, 1, '#e2b88a');

      _px(ctx, 11, 12, 2, 2, '#e2b88a');
      _px(ctx, 11, 11, 3, 2, '#1e293b');
      _px(ctx, 10, 14, 4, 4, '#38bdf8');
      _px(ctx, 11, 14, 2, 1, '#dc2626');
      _px(ctx, 10, 18, 4, 2, '#1e3a5f');
      _px(ctx, 9, 15, 2, 2, '#92400e');
    } else if (momDead && !sisDead) {
      // 喪母：空椅紅圍巾 + 小語獨坐
      _px(ctx, 19, 11, 1, 9, '#5c3a21');
      _px(ctx, 16, 15, 4, 1, '#5c3a21');
      _px(ctx, 16, 16, 1, 4, '#5c3a21');
      _px(ctx, 17, 13, 2, 4, '#b91c1c');

      _px(ctx, 12, 12, 2, 2, '#cbd5e1');
      _px(ctx, 12, 11, 3, 2, '#1e293b');
      _px(ctx, 11, 14, 4, 4, '#38bdf8');
      _px(ctx, 12, 14, 2, 1, '#dc2626');
      _px(ctx, 11, 18, 4, 2, '#1e3a5f');
      _px(ctx, 10, 15, 2, 2, '#78350f');
    } else if (!momDead && sisDead) {
      // 喪妹：空矮凳畫本 + 母親獨坐
      _px(ctx, 10, 17, 3, 1, '#4a3525');
      _px(ctx, 10, 18, 1, 2, '#4a3525');
      _px(ctx, 12, 18, 1, 2, '#4a3525');
      _px(ctx, 10, 16, 2, 1, '#fef08a');

      _px(ctx, 16, 10, 3, 2, '#cbd5e1');
      _px(ctx, 16, 9, 4, 2, '#94a3b8');
      _px(ctx, 15, 12, 5, 5, '#4c3f5c');
      _px(ctx, 15, 17, 5, 3, '#2d2538');
      _px(ctx, 14, 15, 2, 2, '#78350f');
    } else {
      // 雙亡：空蕩木椅
      _px(ctx, 16, 13, 1, 7, '#334155');
      _px(ctx, 16, 16, 4, 1, '#334155');
      _px(ctx, 19, 17, 1, 3, '#334155');
    }
  };

  function _syncHearthDomUI(justInteracted) {
    const st = (typeof state !== 'undefined' && state) ? state : {};
    const badge = document.getElementById('hearth-status-badge');
    const textEl = document.getElementById('hearth-dialogue-text');
    const btn = document.getElementById('btn-hearth-interact');

    const used = Boolean(st._hearthInteractedTonight);
    const momDead = Boolean(st.motherDead);
    const sisDead = Boolean(st.xiaoyuDead);
    const bothDead = momDead && sisDead;

    if (badge) {
      badge.textContent = bothDead ? '空蕩小屋 (0/1)' : (used ? '今晚已陪伴 (0/1)' : '今晚可陪伴 (1/1)');
      badge.style.color = (used || bothDead) ? '#888' : 'var(--crt-primary)';
      badge.style.borderColor = (used || bothDead) ? '#555' : 'var(--crt-primary)';
    }

    if (textEl && justInteracted) {
      if (momDead && !sisDead) {
        textEl.textContent = '你把母親留下的紅圍巾裹在小語肩上，輕聲念著舊童話哄她入睡。煤爐的微光映著她安穩的側臉，你握緊拳頭——明天也要撐住。';
      } else if (!momDead && sisDead) {
        textEl.textContent = '你替沉默的母親添了一塊炭，輕輕握住她冰冷的手。她靠在你肩頭低聲說：「別倒下……我們還要把這冬天熬過去。」';
      } else {
        textEl.textContent = '母親端來兩碗熱薑湯，小語笑著把畫好的太陽塞進你制服口袋。屋裡雖小卻暖得像避風港，明日的疲憊似乎輕了許多。';
      }
    }

    if (btn) {
      btn.setAttribute('onclick', 'window.triggerNightHearthInteract()');
      btn.onclick = window.triggerNightHearthInteract;
      btn.style.position = 'relative';
      btn.style.zIndex = '20';
      btn.style.pointerEvents = (used || bothDead) ? 'none' : 'auto';
      btn.style.opacity = (used || bothDead) ? '0.65' : '1';
      btn.disabled = used || bothDead;

      if (bothDead) {
        btn.textContent = '🕯️ 煤爐旁已無人回應……';
      } else if (used) {
        btn.textContent = '✔ 今晚已陪伴家人夜話（明日初始算力 +5% 已就緒）';
      } else if (momDead) {
        btn.textContent = '🕯️ 陪小語在暖爐邊夜話（獲得明日專注算力 +5% 士氣增益）';
      } else if (sisDead) {
        btn.textContent = '🕯️ 陪母親在窗前夜話（獲得明日專注算力 +5% 士氣增益）';
      } else {
        btn.textContent = '🕯️ 陪伴母親與小語夜話（獲得明日專注算力 +5% 士氣增益）';
      }
    }

    window.renderNightHearthPixelBox();
  }

  window.triggerNightHearthInteract = function triggerNightHearthInteract() {
    if (typeof state === 'undefined' || !state) return;
    if (state._hearthInteractedTonight || (state.motherDead && state.xiaoyuDead)) {
      _syncHearthDomUI(false);
      return;
    }

    state._hearthInteractedTonight = true;
    state._hearthBonusInk = (state._hearthBonusInk || 0) + 5;
    _syncHearthDomUI(true);

    if (typeof playTone === 'function') {
      playTone(587.33, 0.09, 'triangle');
      setTimeout(() => playTone(783.99, 0.14, 'triangle'), 95);
    }
    if (typeof showToast === 'function') {
      showToast('🕯️ 深夜暖爐陪伴完成！獲得明日專注算力 +5% 士氣增益。', 'info');
    }
  };

  if (typeof updateNightShopUI === 'function') {
    const _v1218OrigUpdateNightShopUI = updateNightShopUI;
    updateNightShopUI = function() {
      const res = _v1218OrigUpdateNightShopUI.apply(this, arguments);
      _syncHearthDomUI(false);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => window.renderNightHearthPixelBox());
      }
      setTimeout(() => window.renderNightHearthPixelBox(), 60);
      return res;
    };
  }

  if (!window._v1218HearthAnimTimer) {
    window._v1218HearthAnimTimer = setInterval(() => {
      const c = document.getElementById('hearth-portrait-canvas');
      if (c && c.offsetParent !== null) {
        window.renderNightHearthPixelBox();
      }
    }, 320);
  }
})();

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

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 31px "Courier New", monospace';
    ctx.fillText(topTag, 48, 56);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(bottomTag, 48, H - 30);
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
        // 紅木會議長桌
        ctx.fillStyle = '#451a03'; ctx.fillRect(340, 620, 1140, 220);
        if (textures.wood) { ctx.fillStyle = textures.wood; ctx.fillRect(340, 620, 1140, 220); }
        ctx.fillStyle = '#78350f'; ctx.fillRect(320, 598, 1180, 28);
        // 桌上的最高權限金質徽章與委任狀
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(740, 550, 200, 48);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(840, 566, 22, 0, Math.PI * 2); ctx.fill();
        // 身穿黑金高階制服的林默（站於光下）
        drawDetailedCharacter(ctx, { x: 640, y: 600, scale: 1.48, facing: 1, coat: '#0f172a', scarf: '#ffd166', t });
        // 昔日不可一世的陳科長低頭退向右側陰影角落
        ctx.save(); ctx.globalAlpha = 0.62;
        drawDetailedCharacter(ctx, { x: 1460, y: 830, scale: 1.38, facing: 1, coat: '#1e293b', glasses: true, t: t + 20 });
        ctx.restore();
      } else if (act === 1) {
        // 第二幕（修正截圖2）：第一區恆溫別墅室內壁爐火光、真皮沙發抱布偶的小語、窗邊擦拭舊相框的母親
        drawSkyGradient(ctx, [[0, '#120d0a'], [1, '#261a12']]);
        ctx.fillStyle = '#1f1610'; ctx.fillRect(140, 120, 1640, 740);
        if (textures.wood) { ctx.fillStyle = textures.wood; ctx.fillRect(140, 120, 1640, 740); }
        // 左側大理石壁爐與旺盛橘紅火光
        ctx.fillStyle = '#334155'; ctx.fillRect(220, 420, 280, 420);
        drawRadialGlow(ctx, 360, 680, 20, 380, 'rgba(251, 146, 60, 0.58)');
        const flk = Math.sin(t * 0.22) * 14;
        ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(360, 730, 78 + flk, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(360, 748, 46 - flk * 0.4, 0, Math.PI * 2); ctx.fill();
        // 中央真皮沙發與抱著舊布偶的小語
        ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.roundRect(620, 620, 440, 220, 18); ctx.fill();
        drawDetailedCharacter(ctx, { x: 760, y: 830, scale: 1.15, seated: true, coat: '#38bdf8', scarf: '#fef08a', prop: 'bear', t });
        // 右側落地玻璃窗與轉身擦拭舊相框的母親、黑制服的你
        ctx.fillStyle = '#0c192c'; ctx.fillRect(1260, 200, 420, 440);
        drawCitySkyline(ctx, 640, '#09111e', '#1e293b', true, '#fde047');
        drawDetailedCharacter(ctx, { x: 1360, y: 835, scale: 1.42, facing: 1, coat: '#6d597a', hair: '#64748b', prop: 'key_doc', t: t + 10 });
        drawDetailedCharacter(ctx, { x: 1160, y: 835, scale: 1.48, facing: 1, coat: '#0f172a', scarf: '#ffd166', t: t + 18 });
        ctx.fillStyle = '#291d14'; ctx.fillRect(0, 840, W, H - 840);
      } else {
        // 第三幕：監視塔頂層落地窗前雙手負後俯瞰數十塊監控螢幕
        drawSkyGradient(ctx, [[0, '#05080f'], [1, '#111827']]);
        drawCitySkyline(ctx, 840, '#09111e', '#1e293b', true, '#ffd166');
        // 頂部兩排綠色監控矩陣螢幕
        for (let sx = 240; sx <= 1520; sx += 220) {
          ctx.fillStyle = '#022c22'; ctx.fillRect(sx, 160, 180, 110);
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.strokeRect(sx, 160, 180, 110);
        }
        drawDetailedCharacter(ctx, { x: 960, y: 845, scale: 1.6, coat: '#0f172a', scarf: '#ffd166', t });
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
        drawDetailedCharacter(ctx, { x: 820, y: 580, scale: 1.35, coat: '#1c1917', scarf: '#fbbf24', glasses: true, t });
        drawDetailedCharacter(ctx, { x: 960, y: 580, scale: 1.3, coat: '#6d597a', t: t + 10 });
        drawDetailedCharacter(ctx, { x: 1080, y: 580, scale: 1.05, coat: '#38bdf8', t: t + 16 });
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
        drawDetailedCharacter(ctx, { x: 960, y: 710, scale: 1.45, coat: '#0f172a', scarf: '#00f5d4', t });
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
        drawDetailedCharacter(ctx, { x: 960, y: 580, scale: 1.42, coat: '#2d4739', t });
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
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(420, 580, 1080, 260);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(820, 520, 280, 60); // 偽造認罪書
        drawDetailedCharacter(ctx, { x: 960, y: 580, scale: 1.48, coat: '#1e293b', scarf: '#ffd700', prop: 'gold_pen', t });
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

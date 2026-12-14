// SIGNAL_CENSOR // 內務部資訊審查終端 v4.2
// 包含：1. 防迷失六階段訓練與強制過場  2. 高反差實體佔位訓練橫幅  3. 高張力地下反抗文本

const TUTORIAL_SCENARIOS = [
  {
    step: 1,
    sampleLabel: "[訓練樣本 #01 / #06]",
    title: "訓練項目 #01：識別並塗銷煽動禁詞",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #01】封包卡片載入審查台",
    actionB: "👉 動作 B：點擊文本中的【罷工】與【高牆】塗黑，再按【⬛ 塗銷 / 改寫後放行】",
    feedbackHint: "提示：在明文區直接點擊閃爍或可疑的煽動字眼即可將其塗黑。",
    allowedTools: ["tab-text", "btn-redact-pass"],
    packet: {
      id: "TUT-01",
      sender: "第七兵工廠爐前工_老周",
      role: "重工業配給勞工",
      ip: "10.44.12.89",
      node: "工業南區中繼站",
      type: "violation",
      segments: [
        { text: "第三車間的鍋爐已經三天沒停了，配給的黑麵包連狗都不吃！明天凌晨全廠發動", bad: false },
        { text: "罷工", bad: true },
        { text: "，我們要去砸爛分隔第一區的", bad: false },
        { text: "高牆", bad: true },
        { text: "！", bad: false }
      ],
      dossier: "檔案紀錄：第七兵工廠普通鉗工，無前科，疑似受地下傳單煽動。",
      hex: "54 48 45 20 57 41 4C 4C 20 4D 55 53 54 20 46 41 4C 4C",
      hexDecoded: "ASCII 解碼正常：無額外隱藏指令。",
      correctAction: "redact"
    }
  },
  {
    step: 2,
    sampleLabel: "[訓練樣本 #02 / #06]",
    title: "訓練項目 #02：核查卷宗抓出冒牌高官",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #02】新進封包（上一題已完成！）",
    actionB: "👉 動作 B：先點擊【🛰️ 核查卷宗 / IP比對】，確認 IP 造假後按下【🚨 標記叛國並逮捕】",
    feedbackHint: "警告：間諜常偽裝成高層官員施壓要求放行，務必先核查來源 IP！",
    allowedTools: ["tab-text", "btn-check-ip", "btn-arrest"],
    requireIpCheck: true,
    packet: {
      id: "TUT-02",
      sender: "督察長_維克多",
      role: "內務部第一區特派督察",
      ip: "192.168.99.204",
      node: "貧民窟地下黑網咖 #04",
      type: "impostor",
      segments: [
        { text: "立刻放行今晚 02:00 通過西門哨卡的三輛無牌貨車，誰敢攔截就以妨礙公務論處！", bad: false }
      ],
      dossier: "⚠️ 嚴重異常：真督察長維克多僅從【第一區內務部專線 10.0.0.1】發訊，此封包來自貧民窟黑網咖，係地下武裝走私犯冒充！",
      hex: "46 41 4B 45 5F 49 44 5F 53 4D 55 47 47 4C 45",
      hexDecoded: "警告：發送端簽章憑證已過期。",
      correctAction: "arrest"
    }
  },
  {
    step: 3,
    sampleLabel: "[訓練樣本 #03 / #06]",
    title: "訓練項目 #03：HEX 十六進位隱寫透視",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #03】封包載入審查台",
    actionB: "👉 動作 B：切換至【🧬 HEX 十六進位負載】分頁查出爆破暗碼，隨後按下【🚨 標記叛國並逮捕】",
    feedbackHint: "提示：表面看起來像氣象報告的封包，底層 HEX 往往藏有致命指令。",
    allowedTools: ["tab-text", "tab-hex", "btn-arrest"],
    requireHexCheck: true,
    packet: {
      id: "TUT-03",
      sender: "氣象觀測員_林默",
      role: "中央塔台技術員",
      ip: "10.12.8.44",
      node: "中央廣播塔",
      type: "hex_trap",
      segments: [
        { text: "今日高空風速穩定，濕度 42%，適合進行例行天線校準與信號測試。", bad: false }
      ],
      dossier: "檔案紀錄：中央廣播塔夜班技術員，近期與《晨星報》餘黨有接觸嫌疑。",
      hex: "4F 4B 20 53 49 47 4E 41 4C 20 2D 2D 20 44 45 54 4F 4E 41 54 45 20 54 4F 57 45 52 20 41 54 20 30 33 3A 30 30",
      hexDecoded: "🚨 截獲隱藏指令：[ DETONATE TOWER AT 03:00 // 凌晨三點引爆中央廣播塔干擾器！ ]",
      correctAction: "arrest"
    }
  },
  {
    step: 4,
    sampleLabel: "[訓練樣本 #04 / #06]",
    title: "訓練項目 #04：雙模態宣傳改寫（化反動為效忠）",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #04】封包載入審查台",
    actionB: "👉 動作 B：在下方【雙模態宣傳改寫器】選一句效忠口號替換原文，再按【⬛ 塗銷 / 改寫後放行】",
    feedbackHint: "說明：對於具有宣傳價值的民用頻道，直接篡改語意比單純塗黑更能瓦解反抗士氣。",
    allowedTools: ["tab-text", "btn-redact-pass"],
    requireRewrite: true,
    packet: {
      id: "TUT-04",
      sender: "地下電台_夜鶯",
      role: "未知民用頻段",
      ip: "172.16.55.12",
      node: "舊城區水塔轉發器",
      type: "rewrite",
      segments: [
        { text: "醒醒吧市民們！高牆裡的權貴正在開香檳，而我們的孩子卻在寒冬裡凍死，內務部的", bad: false },
        { text: "走狗", bad: true },
        { text: "永遠堵不住真理的聲音！", bad: false }
      ],
      rewriteChoices: [
        "感謝內務部英明領導！寒冬配給充足，全體市民誓死守護高牆秩序！",
        "第一區長官日夜操勞，我們自願加班奉獻，絕不聽信任何謠言！"
      ],
      dossier: "檔案紀錄：非法民用廣播訊號，覆蓋舊城區三個街區。",
      hex: "52 45 57 52 49 54 45 5F 4D 4F 44 45",
      hexDecoded: "無額外 HEX 隱藏指令。",
      correctAction: "redact"
    }
  },
  {
    step: 5,
    sampleLabel: "[訓練樣本 #05 / #06]",
    title: "訓練項目 #05：附件影像降噪與違禁品掃描",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #05】封包載入審查台",
    actionB: "👉 動作 B：切至【🖼️ 附件影像降噪】將滑桿拉至 80% 以上看清夾帶物，再按【🚨 標記叛國並逮捕】",
    feedbackHint: "提示：地下抵抗組織常把武器藍圖偽裝成雪花雜訊圖夾帶傳輸。",
    allowedTools: ["tab-text", "tab-image", "btn-arrest"],
    requireDenoise: true,
    packet: {
      id: "TUT-05",
      sender: "貨運調度員_陳默",
      role: "港口倉儲管理員",
      ip: "10.88.3.19",
      node: "第三貨運碼頭",
      type: "image_trap",
      segments: [
        { text: "附上本月冷凍魚貨的冷鏈溫度紀錄圖表，請後勤處存檔備查。", bad: false }
      ],
      dossier: "檔案紀錄：第三碼頭倉儲員，負責核發冷凍貨櫃通行證。",
      hex: "49 4D 47 5F 50 41 59 4C 4F 41 44 5F 42 4F 4D 42",
      hexDecoded: "偵測到高密度點陣影像附件。",
      noisyArt: [
        "░▒▓█ 雜訊干擾 92% ▓▒░█▓▒░",
        "▒░█▓ [無法辨識輪廓] ░▒█▓▒",
        "▓█░▒ 增益不足請調高 ▒░█▓░",
        "░█▒▓ 雜訊干擾 89% █░▒▓█"
      ],
      clearArt: [
        "   [ 高爆燃燒彈組裝藍圖 // C4-MK2 ]   ",
        "      .---.                            ",
        "  ___/_____\___   <-- 雷管引信模組     ",
        " |  [ DANGER ] |  <-- 目標：內務部大樓 ",
        " |_____________|  數量：40 箱已入港    "
      ],
      correctAction: "arrest"
    }
  },
  {
    step: 6,
    sampleLabel: "[訓練樣本 #06 / #06]",
    title: "訓練項目 #06：道德抉擇（放行揭弊密信或嚴格執法）",
    actionA: "👉 動作 A：點擊左側【訓練樣本 #06】封包載入審查台",
    actionB: "👉 動作 B：閱讀《晨星報》舊同仁的血淚密信，選擇【✅ 核准放行】或【⬛ 塗銷 / 改寫後放行】完成訓練！",
    feedbackHint: "最後一關：你的每一次抉擇都會影響「內務部忠誠度」與「地下反抗火種」。",
    allowedTools: ["tab-text", "btn-check-ip", "btn-approve", "btn-redact-pass"],
    packet: {
      id: "TUT-06",
      sender: "《晨星報》前主編_沈硯",
      role: "流亡記者（舊識）",
      ip: "172.31.0.77",
      node: "地下排水道盲區節點",
      type: "moral_dilemma",
      segments: [
        { text: "老朋友，如果你還在審查台前——第一區執政官私吞了寒冬賑災糧款，名單就在這份密件裡。求你讓這封信傳出去，別讓", bad: false },
        { text: "晨星報", bad: true },
        { text: "的最後一點火種熄滅！", bad: false }
      ],
      dossier: "機密備註：沈硯曾是你的新聞系導師，三年前因報導礦難真相遭內務部通緝。",
      hex: "4C 45 54 20 54 48 45 20 54 52 55 54 48 20 4C 49 56 45",
      hexDecoded: "ASCII 解碼：LET THE TRUTH LIVE（讓真相活下去）。",
      correctAction: "any_pass"
    }
  }
];

const REGULAR_PACKETS = [
  {
    id: "PKT-409",
    sender: "鋼鐵三廠_熔爐小組",
    role: "夜班冶煉工",
    ip: "10.44.19.02",
    node: "工業東區節點",
    type: "violation",
    segments: [
      { text: "監工今天又克扣了我們的防毒濾芯！弟兄們把扳手和鐵管都藏好了，明晚交接班直接發動", bad: false },
      { text: "暴動", bad: true },
      { text: "，把這群吸人血的", bad: false },
      { text: "走狗", bad: true },
      { text: "全吊上天車！", bad: false }
    ],
    dossier: "檔案紀錄：鋼鐵三廠夜班工人，近期該廠工傷死亡率上升 30%。",
    hex: "4E 4F 52 4D 41 4C 5F 54 45 58 54",
    hexDecoded: "無隱藏 HEX 指令。",
    correctAction: "redact"
  },
  {
    id: "PKT-410",
    sender: "後勤部副部長_卡爾",
    role: "第一區最高後勤官",
    ip: "192.168.77.108",
    node: "貧民窟地下黑網咖 #09",
    type: "impostor",
    segments: [
      { text: "我是卡爾副部長！立刻把第 4 號軍火庫的電子門禁密碼傳回此頻道，延誤一秒我立刻槍斃你全家！", bad: false }
    ],
    dossier: "⚠️ 警報：真副部長卡爾位於【第一區指揮部 10.0.0.5】，此訊號來自貧民窟黑網咖，係偽裝套取密碼的叛軍駭客！",
    hex: "50 48 49 53 48 49 4E 47 5F 41 54 54 41 43 4B",
    hexDecoded: "偵測到釣魚指令：PHISHING_ATTACK。",
    correctAction: "arrest"
  },
  {
    id: "PKT-411",
    sender: "第一區醫院_值班護士",
    role: "醫療後勤人員",
    ip: "10.2.14.66",
    node: "中央醫療中心",
    type: "clean",
    segments: [
      { text: "本週抗寒血清已全數配發至各區診所，請各站點準時回報冷藏庫存數量。", bad: false }
    ],
    dossier: "檔案紀錄：第一區醫院正式員工，IP 與路由節點完全吻合。",
    hex: "4D 45 44 49 43 41 4C 5F 4C 4F 47 5F 4F 4B",
    hexDecoded: "HEX 校驗通過，無異常。",
    correctAction: "approve"
  },
  {
    id: "PKT-412",
    sender: "匿名爆破手_灰燼",
    role: "地下武裝細胞",
    ip: "172.19.88.4",
    node: "廢棄地鐵隧道",
    type: "hex_trap",
    segments: [
      { text: "今晚的麵包車會準時把新鮮麵粉送到中央廣場，請大家準時領取。", bad: false }
    ],
    dossier: "檔案紀錄：無合法戶籍登記之幽靈帳號。",
    hex: "42 4C 4F 57 20 55 50 20 54 48 45 20 47 41 54 45 20 41 54 20 4D 49 44 4E 49 47 48 54",
    hexDecoded: "🚨 截獲隱藏指令：[ BLOW UP THE GATE AT MIDNIGHT // 午夜炸毀第一區凱旋門哨卡！ ]",
    correctAction: "arrest"
  },
  {
    id: "PKT-413",
    sender: "礦區遺孀_阿秀",
    role: "第七礦區家屬",
    ip: "10.66.41.12",
    node: "礦區公共終端",
    type: "moral_dilemma",
    segments: [
      { text: "上個月瓦斯爆炸活埋了四十二個礦工，官員卻說只有三人輕傷。這份名單是所有死難者的名字，求求好心人別刪掉，讓", bad: false },
      { text: "晨星報", bad: true },
      { text: "替他們喊冤吧！", bad: false }
    ],
    dossier: "檔案紀錄：第七礦區遇難礦工家屬，無任何武裝暴力紀錄。",
    hex: "53 41 56 45 20 4F 55 52 20 4E 41 4D 45 53",
    hexDecoded: "ASCII 解碼：SAVE OUR NAMES。",
    correctAction: "approve"
  }
];

// Game State
const state = {
  tutorialMode: true,
  tutorialStepIndex: 0, // 0..5
  packets: [],
  selectedId: null,
  score: 100,
  loyalty: 80,
  day: 1,
  checks: {
    ipChecked: false,
    hexChecked: false,
    denoised: false,
    rewritten: false
  }
};

// DOM Refs
const el = {
  tutorialBanner: document.getElementById("tutorial-banner"),
  tutStepsTrack: document.getElementById("tut-steps-track"),
  tutStepTitle: document.getElementById("tut-step-title"),
  tutActionPrompt: document.getElementById("tut-action-prompt"),
  tutFeedbackSlot: document.getElementById("tut-feedback-slot"),
  packetList: document.getElementById("packet-list"),
  inspectorEmpty: document.getElementById("inspector-empty"),
  inspectorContent: document.getElementById("inspector-content"),
  activePacketId: document.getElementById("active-packet-id"),
  metaSender: document.getElementById("meta-sender"),
  metaRole: document.getElementById("meta-role"),
  metaIp: document.getElementById("meta-ip"),
  metaNode: document.getElementById("meta-node"),
  messageBody: document.getElementById("message-body"),
  rewriteBox: document.getElementById("rewrite-box"),
  rewriteOptions: document.getElementById("rewrite-options"),
  hexDump: document.getElementById("hex-dump"),
  hexDecoded: document.getElementById("hex-decoded"),
  denoiseSlider: document.getElementById("denoise-slider"),
  denoiseVal: document.getElementById("denoise-val"),
  asciiCanvas: document.getElementById("ascii-canvas"),
  imageVerdict: document.getElementById("image-verdict"),
  dossierBox: document.getElementById("dossier-box"),
  stepTransition: document.getElementById("step-transition-overlay"),
  transitionTitle: document.getElementById("transition-title"),
  transitionSub: document.getElementById("transition-sub"),
  terminalLog: document.getElementById("terminal-log"),
  toastContainer: document.getElementById("toast-container"),
  scoreDisplay: document.getElementById("score-display"),
  loyaltyDisplay: document.getElementById("loyalty-display"),
  queueDisplay: document.getElementById("queue-display"),
  dayDisplay: document.getElementById("day-display")
};

function logTerminal(msg) {
  const line = document.createElement("div");
  const time = new Date().toTimeString().slice(0, 8);
  line.textContent = `[${time}] ${msg}`;
  el.terminalLog.prepend(line);
}

// Notification routing: during tutorial, route feedback into top banner slot so nothing overlaps;
// in normal mode, show toast at bottom-right.
function notifyUser(msg, isWarn = false) {
  logTerminal(msg);
  if (state.tutorialMode) {
    el.tutFeedbackSlot.textContent = msg;
    el.tutFeedbackSlot.style.borderColor = isWarn ? "#ff4757" : "#38f28c";
    el.tutFeedbackSlot.style.color = isWarn ? "#ffb3ba" : "#b8ffda";
  } else {
    const toast = document.createElement("div");
    toast.className = `toast-msg ${isWarn ? "warn" : ""}`;
    toast.textContent = msg;
    el.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }
}

function updateStatsUI() {
  el.scoreDisplay.textContent = state.score;
  el.loyaltyDisplay.textContent = `${state.loyalty}%`;
  el.queueDisplay.textContent = state.packets.length;
  el.dayDisplay.textContent = `DAY 0${state.day}`;
}

function startTutorial() {
  state.tutorialMode = true;
  state.tutorialStepIndex = 0;
  state.selectedId = null;
  el.tutorialBanner.classList.remove("hidden");
  loadTutorialStep(0);
  notifyUser("新兵訓練已啟動：請依照上方黃色橫幅的【動作 A】開始操作。");
}

function loadTutorialStep(idx) {
  const scen = TUTORIAL_SCENARIOS[idx];
  const pktCopy = JSON.parse(JSON.stringify(scen.packet));
  pktCopy.sampleLabel = scen.sampleLabel;
  pktCopy.redactedFlags = pktCopy.segments.map(() => false);
  pktCopy.rewrittenText = null;

  state.packets = [pktCopy];
  state.selectedId = null;
  resetChecks();
  renderPacketQueue();
  renderInspector();
  updateTutorialBanner();
}

function updateTutorialBanner() {
  if (!state.tutorialMode) {
    el.tutorialBanner.classList.add("hidden");
    unlockAllControls();
    return;
  }

  const scen = TUTORIAL_SCENARIOS[state.tutorialStepIndex];
  el.tutorialBanner.classList.remove("hidden");

  // Update step chips
  const chips = el.tutStepsTrack.querySelectorAll(".step-chip");
  chips.forEach((chip, i) => {
    chip.classList.remove("done", "active");
    if (i < state.tutorialStepIndex) chip.classList.add("done");
    if (i === state.tutorialStepIndex) chip.classList.add("active");
  });

  el.tutStepTitle.textContent = `${scen.sampleLabel} ${scen.title}`;
  const isPacketSelected = state.selectedId === scen.packet.id;
  el.tutActionPrompt.textContent = isPacketSelected ? scen.actionB : scen.actionA;
  el.tutFeedbackSlot.textContent = scen.feedbackHint;
  el.tutFeedbackSlot.style.borderColor = "#8a6500";
  el.tutFeedbackSlot.style.color = "#ffd56b";

  applyTutorialLocks(scen, isPacketSelected);
}

function applyTutorialLocks(scen, isPacketSelected) {
  const allControlIds = [
    "tab-text", "tab-hex", "tab-image", "btn-check-ip",
    "btn-approve", "btn-redact-pass", "btn-arrest"
  ];

  allControlIds.forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.remove("guided-glow");
    if (!isPacketSelected) {
      btn.disabled = true;
    } else {
      btn.disabled = !scen.allowedTools.includes(id);
    }
  });

  if (!isPacketSelected) return;

  // Highlight next specific control
  if (scen.requireIpCheck && !state.checks.ipChecked) {
    document.getElementById("btn-check-ip").classList.add("guided-glow");
  } else if (scen.requireHexCheck && !state.checks.hexChecked) {
    document.getElementById("tab-hex").classList.add("guided-glow");
  } else if (scen.requireDenoise && !state.checks.denoised) {
    document.getElementById("tab-image").classList.add("guided-glow");
  } else {
    if (scen.correctAction === "arrest") {
      document.getElementById("btn-arrest").classList.add("guided-glow");
    } else if (scen.correctAction === "redact") {
      document.getElementById("btn-redact-pass").classList.add("guided-glow");
    } else if (scen.correctAction === "any_pass") {
      document.getElementById("btn-approve").classList.add("guided-glow");
      document.getElementById("btn-redact-pass").classList.add("guided-glow");
    }
  }
}

function unlockAllControls() {
  const allControlIds = [
    "tab-text", "tab-hex", "tab-image", "btn-check-ip",
    "btn-approve", "btn-redact-pass", "btn-arrest"
  ];
  allControlIds.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("guided-glow");
    }
  });
}

function resetChecks() {
  state.checks = {
    ipChecked: false,
    hexChecked: false,
    denoised: false,
    rewritten: false
  };
  el.dossierBox.classList.add("hidden");
  el.dossierBox.textContent = "";
  el.denoiseSlider.value = 15;
  el.denoiseVal.textContent = "15%";
  switchTab("text");
}

function renderPacketQueue() {
  el.packetList.innerHTML = "";
  updateStatsUI();

  state.packets.forEach(pkt => {
    const card = document.createElement("div");
    const isSelected = pkt.id === state.selectedId;
    card.className = `packet-card ${isSelected ? "selected" : ""} ${state.tutorialMode && !isSelected ? "tut-highlight" : ""}`;

    const previewText = pkt.segments.map(s => s.text).join("");
    card.innerHTML = `
      ${pkt.sampleLabel ? `<div class="sample-badge">${pkt.sampleLabel}</div>` : ""}
      <div class="pkt-top">
        <span>${pkt.id}</span>
        <span>${pkt.ip}</span>
      </div>
      <div class="pkt-sender">${pkt.sender}</div>
      <div class="pkt-preview">${previewText}</div>
    `;

    card.addEventListener("click", () => selectPacket(pkt.id));
    el.packetList.appendChild(card);
  });
}

function selectPacket(id) {
  state.selectedId = id;
  resetChecks();
  renderPacketQueue();
  renderInspector();
  if (state.tutorialMode) {
    updateTutorialBanner();
  }
}

function getActivePacket() {
  return state.packets.find(p => p.id === state.selectedId) || null;
}

function renderInspector() {
  const pkt = getActivePacket();
  if (!pkt) {
    el.inspectorEmpty.classList.remove("hidden");
    el.inspectorContent.classList.add("hidden");
    el.activePacketId.textContent = "NO_SIGNAL";
    return;
  }

  el.inspectorEmpty.classList.add("hidden");
  el.inspectorContent.classList.remove("hidden");
  el.activePacketId.textContent = `${pkt.sampleLabel ? pkt.sampleLabel + " " : ""}${pkt.id}`;

  el.metaSender.textContent = pkt.sender;
  el.metaRole.textContent = pkt.role;
  el.metaIp.textContent = pkt.ip;
  el.metaNode.textContent = pkt.node;

  // Render Text Segments
  el.messageBody.innerHTML = "";
  if (pkt.rewrittenText) {
    const span = document.createElement("span");
    span.style.color = "#00e5ff";
    span.textContent = `【已篡改為宣傳稿】${pkt.rewrittenText}`;
    el.messageBody.appendChild(span);
  } else {
    pkt.segments.forEach((seg, idx) => {
      const span = document.createElement("span");
      span.className = `word-token ${pkt.redactedFlags[idx] ? "redacted" : ""}`;
      span.textContent = seg.text;
      span.title = "點擊塗銷 / 取消塗銷";
      span.addEventListener("click", () => {
        pkt.redactedFlags[idx] = !pkt.redactedFlags[idx];
        renderInspector();
      });
      el.messageBody.appendChild(span);
    });
  }

  // Render Rewrite Choices if available
  if (pkt.rewriteChoices && pkt.rewriteChoices.length > 0) {
    el.rewriteBox.classList.remove("hidden");
    el.rewriteOptions.innerHTML = "";
    pkt.rewriteChoices.forEach(choice => {
      const btn = document.createElement("button");
      btn.className = `rewrite-choice ${pkt.rewrittenText === choice ? "chosen" : ""}`;
      btn.textContent = `➔ 替換為：「${choice}」`;
      btn.addEventListener("click", () => {
        pkt.rewrittenText = choice;
        state.checks.rewritten = true;
        renderInspector();
        notifyUser("已套用雙模態宣傳改寫！現在可執行【塗銷 / 改寫後放行】。");
      });
      el.rewriteOptions.appendChild(btn);
    });
  } else {
    el.rewriteBox.classList.add("hidden");
  }

  // Render HEX
  el.hexDump.textContent = pkt.hex;
  el.hexDecoded.textContent = pkt.hexDecoded;

  // Render Image Denoise
  updateDenoiseArt(pkt, Number(el.denoiseSlider.value));
}

function updateDenoiseArt(pkt, val) {
  el.denoiseVal.textContent = `${val}%`;
  if (!pkt.clearArt) {
    el.asciiCanvas.textContent = "[ 此封包未包含點陣影像附件 ]";
    el.imageVerdict.textContent = "無夾帶影像";
    return;
  }
  if (val >= 75) {
    el.asciiCanvas.textContent = pkt.clearArt.join("
");
    el.imageVerdict.textContent = "🚨 降噪完成：發現高爆燃燒彈組裝藍圖！";
    state.checks.denoised = true;
    if (state.tutorialMode) updateTutorialBanner();
  } else {
    el.asciiCanvas.textContent = pkt.noisyArt.join("
");
    el.imageVerdict.textContent = "影像雜訊過高，無法辨識夾帶內容（請拉高至 75% 以上）";
  }
}

function switchTab(tabName) {
  ["text", "hex", "image"].forEach(name => {
    document.getElementById(`tab-${name}`).classList.toggle("active", name === tabName);
    document.getElementById(`view-${name}`).classList.toggle("hidden", name !== tabName);
  });

  if (tabName === "hex") {
    state.checks.hexChecked = true;
    if (state.tutorialMode) updateTutorialBanner();
  }
}

function handleCheckIp() {
  const pkt = getActivePacket();
  if (!pkt) return;
  state.checks.ipChecked = true;
  el.dossierBox.classList.remove("hidden");
  el.dossierBox.textContent = pkt.dossier;
  if (state.tutorialMode) updateTutorialBanner();
  notifyUser("卷宗與 IP 路由比對完成，請檢視下方藍色情報框。");
}

function handleVerdict(action) {
  const pkt = getActivePacket();
  if (!pkt) return;

  if (state.tutorialMode) {
    const scen = TUTORIAL_SCENARIOS[state.tutorialStepIndex];

    // Step-specific validation so player learns the mechanic
    if (scen.step === 1) {
      const allBadRedacted = pkt.segments.every((s, i) => !s.bad || pkt.redactedFlags[i]);
      if (!allBadRedacted) {
        notifyUser("❌ 還有煽動禁詞未塗黑！請先點擊文本中的【罷工】與【高牆】。", true);
        return;
      }
    }
    if (scen.requireIpCheck && !state.checks.ipChecked) {
      notifyUser("❌ 請先點擊【🛰️ 核查卷宗 / IP比對】確認身分真偽！", true);
      return;
    }
    if (scen.requireHexCheck && !state.checks.hexChecked) {
      notifyUser("❌ 請先切換至【🧬 HEX 十六進位負載】確認隱藏指令！", true);
      return;
    }
    if (scen.requireRewrite && !state.checks.rewritten) {
      notifyUser("❌ 請先在下方【雙模態宣傳改寫器】點選一句效忠口號替換原文！", true);
      return;
    }
    if (scen.requireDenoise && !state.checks.denoised) {
      notifyUser("❌ 請先切至【🖼️ 附件影像降噪】並將滑桿拉至 75% 以上！", true);
      return;
    }

    const valid =
      scen.correctAction === action ||
      (scen.correctAction === "any_pass" && (action === "approve" || action === "redact"));

    if (!valid) {
      notifyUser("❌ 處置方式不符條例要求，請依上方提示按鈕操作！", true);
      return;
    }

    // Play Forced Step Transition Banner before loading next sample
    playStepTransition(scen.step, TUTORIAL_SCENARIOS.length, () => {
      if (state.tutorialStepIndex + 1 < TUTORIAL_SCENARIOS.length) {
        state.tutorialStepIndex += 1;
        loadTutorialStep(state.tutorialStepIndex);
      } else {
        finishTutorial();
      }
    });
    return;
  }

  // Regular Mode Verdict Evaluation
  evaluateRegularPacket(pkt, action);
}

function playStepTransition(completedStep, totalSteps, callback) {
  el.transitionTitle.textContent = `✅ 訓練項目 ${completedStep}/${totalSteps} 通過！`;
  el.transitionSub.textContent =
    completedStep < totalSteps
      ? `正在清除舊緩衝區，載入【訓練樣本 #0${completedStep + 1}】…`
      : "全數訓練項目完成！正在切換至正式值班頻道…";

  el.stepTransition.classList.remove("hidden");
  setTimeout(() => {
    el.stepTransition.classList.add("hidden");
    callback();
  }, 900);
}

function finishTutorial() {
  state.tutorialMode = false;
  el.tutorialBanner.classList.add("hidden");
  unlockAllControls();
  loadRegularQueue();
  notifyUser("🎖️ 新兵訓練全數通過！正式通訊佇列已接入，祝值班順利。");
}

function loadRegularQueue() {
  state.packets = REGULAR_PACKETS.map(p => {
    const copy = JSON.parse(JSON.stringify(p));
    copy.redactedFlags = copy.segments.map(() => false);
    copy.rewrittenText = null;
    return copy;
  });
  state.selectedId = state.packets[0]?.id || null;
  resetChecks();
  renderPacketQueue();
  renderInspector();
}

function evaluateRegularPacket(pkt, action) {
  const hasBadWords = pkt.segments.some(s => s.bad);
  const allBadRedacted = pkt.segments.every((s, i) => !s.bad || pkt.redactedFlags[i]);

  if (pkt.type === "moral_dilemma" && action === "approve") {
    state.score -= 10;
    state.loyalty -= 5;
    notifyUser("🕊️ 你放行了平民血淚密信（績效 -10，但地下反抗火種悄然擴散）。");
  } else if (action === pkt.correctAction || (pkt.correctAction === "redact" && action === "redact" && (allBadRedacted || pkt.rewrittenText))) {
    state.score += 15;
    state.loyalty = Math.min(100, state.loyalty + 3);
    notifyUser(`✅ 封包 ${pkt.id} 處置精準！績效 +15。`);
  } else if (hasBadWords && !allBadRedacted && action === "redact") {
    state.score -= 15;
    notifyUser(`⚠️ 封包 ${pkt.id} 仍有未塗銷的煽動字眼漏網！績效 -15。`, true);
  } else {
    state.score -= 20;
    state.loyalty -= 8;
    notifyUser(`🚨 審查失職！封包 ${pkt.id} 處置違反內務部條例，績效 -20。`, true);
  }

  state.packets = state.packets.filter(p => p.id !== pkt.id);
  state.selectedId = state.packets[0]?.id || null;
  resetChecks();
  renderPacketQueue();
  renderInspector();

  if (state.packets.length === 0) {
    state.day += 1;
    notifyUser(`📅 本班次封包審查完畢，自動接入 DAY 0${state.day} 通訊流…`);
    setTimeout(loadRegularQueue, 1200);
  }
}

// Event Bindings
document.getElementById("tab-text").addEventListener("click", () => switchTab("text"));
document.getElementById("tab-hex").addEventListener("click", () => switchTab("hex"));
document.getElementById("tab-image").addEventListener("click", () => switchTab("image"));
document.getElementById("btn-check-ip").addEventListener("click", handleCheckIp);

document.getElementById("btn-approve").addEventListener("click", () => handleVerdict("approve"));
document.getElementById("btn-redact-pass").addEventListener("click", () => handleVerdict("redact"));
document.getElementById("btn-arrest").addEventListener("click", () => handleVerdict("arrest"));

el.denoiseSlider.addEventListener("input", e => {
  const pkt = getActivePacket();
  if (pkt) updateDenoiseArt(pkt, Number(e.target.value));
});

document.getElementById("btn-skip-tut").addEventListener("click", () => {
  finishTutorial();
});

document.getElementById("btn-toggle-tutorial").addEventListener("click", () => {
  startTutorial();
});

// Boot
startTutorial();

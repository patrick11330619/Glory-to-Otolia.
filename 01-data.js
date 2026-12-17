// [MODULE 01/05] js/01-data.js — 核心配置、七日規則、封包題庫與結局資料庫
// ============================================================================
// 真理部審查終端 // NEO-AUTORIA TERMINAL OS v8.40 核心配置與通訊資料庫
// ============================================================================
const GAME_CONFIG = {
  shiftDuration: 65,
  dailyRent: 35,
  maxActivePackets: 5,
  spawnIntervalMs: 2800,
  baseDriftSpeed: 15
};

const BALANCE_CONFIG = {
  rewards: {
    safeAllowBase: 5,
    safeFastAllowBonus: 2,
    safePassBase: 2,
    purgeViolationBase: 7,
    purgeMoralBase: 6,
    purgeImpostorMissed: 4,
    rewriteLoyalBase: 7,
    rewriteCovertBase: 5,
    arrestDefault: 22,
    arrestWanted: 30,
    arrestImpostor: 26,
    auditCleanBonus: 6,
    covertRebelAllow: 5
  },
  penalties: {
    leakHarmony: 9,
    purgeSafeHarmony: 6,
    purgeSafeCredits: 4,
    purgeVipHarmony: 14,
    purgeVipCredits: 10,
    rewriteSafeHarmony: 5,
    rewriteIllegalHarmony: 4,
    moralPassHarmony: 5,
    oldMotherPassHarmony: 4,
    arrestInnocentHarmony: 12,
    arrestInnocentCredits: 10,
    arrestNoEvidenceHarmony: 8
  },
  inkCost: {
    inspect: 10,
    rewrite: 16,
    purge: 12,
    arrest: 18
  },
  shop: {
    coalPrice: 12,
    medsPrice: 16,
    medsDiscountPrice: 8,
    meatPrice: 14,
    rebelFundPrice: 30,
    rebelFundSignals: 2,
    bribeBase: 18,
    bribePerDay: 4,
    bribeHarmonyLoss: 7,
    rejectBribeHarmonyGain: 3,
    emergencyAdvanceCredits: 35,
    emergencyAdvanceHarmonyLoss: 8,
    upgNeuralBase: 45,
    upgNeuralStep: 25,
    upgCoolingBase: 40,
    upgCoolingStep: 22,
    upgOverclockBase: 55,
    upgOverclockStep: 28
  },
  family: {
    coalHeal: 14,
    medsHeal: 18,
    meatHeal: 16,
    nightlyDecay: 11
  },
  endings: {
    rebellionMinSignals: 10,
    loyalMinHarmony: 82,
    silentMinMoralAllowed: 3,
    silentMinHarmony: 42,
    silentMaxHarmony: 81,
    doubleAgentMinHarmony: 88,
    doubleAgentMinSignals: 12,
    martyrMinDay: 4,
    martyrMinSignals: 6,
    martyrWarningHarmony: 28,
    blackGoldMinBribes: 3,
    blackGoldMinCredits: 180
  }
};

const BOOT_MESSAGES = [
  '[00:00.12] BIOS: KR-1984 SURVEILLANCE KERNEL v8.40 ... OK',
  '[00:00.44] MOUNTING /DEV/TERMINAL_404B (READ/WRITE) ... OK',
  '[00:00.78] ANKLE BIOMETRIC MONITOR #NA-404-771 ... ARMED',
  '[00:01.10] LOADING MINISTRY LEXICON & PACKET STREAM ... OK',
  '[00:01.42] ALL DIAGNOSTICS PASSED // TERMINAL READY.'
];

const CUTSCENE_ACTS = [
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
  }
];

const DAY_THEMES = [
  { name: '常規監聽', bias: 'normal', bountyMult: 1.0 },
  { name: '官員巡檢', bias: 'vip', bountyMult: 1.15 },
  { name: '民生寒潮', bias: 'moral', bountyMult: 1.1 },
  { name: '暗碼清剿', bias: 'forensic', bountyMult: 1.25 },
  { name: '工廠躁動', bias: 'rebel', bountyMult: 1.2 },
  { name: '戒嚴升級', bias: 'forensic', bountyMult: 1.3 },
  { name: '終局審判', bias: 'rebel', bountyMult: 1.4 }
];

const DAY_RULES = [
  { bannedWords: ['罷工', '缺糧', '麵包減半', '停電', '修水管'], cipher: '修水管', headline: '《真理報》社論：嚴防寒潮謠言，配給秩序高於一切' },
  { bannedWords: ['黑帳', '私吞', '特權', '走私', '送煤車'], cipher: '送煤車', headline: '《真理報》頭版：第一區物資充裕，嚴打走私與黑帳誹謗' },
  { bannedWords: ['凍死', '沒藥', '抗議', '傳單', '點燈'], cipher: '點燈', headline: '《真理報》專論：醫療物資集中調度，市民應自覺克服冬季困難' },
  { bannedWords: ['晨星', '火種', '越境', '渡口', '修天線'], cipher: '修天線', headline: '《真理報》通告：肅清「晨星」殘餘暗號，守護邊境防線穩定' },
  { bannedWords: ['總罷工', '起義', '武器庫', '廣播塔', '換保險絲'], cipher: '換保險絲', headline: '《真理報》社論：全城工業滿負荷運轉，嚴懲煽動罷工分子' },
  { bannedWords: ['推翻', '暴政', '清單', '密道', '夜班車'], cipher: '夜班車', headline: '《真理報》號外：內務部聯合審計組進駐，徹查一切越軌行為' },
  { bannedWords: ['解放', '破曉', '雙星', '總攻', '開閘'], cipher: '開閘', headline: '《真理報》最高戒嚴令：第七日午夜全城靜默，忠誠者終將加冕' }
];

const MINISTER_DECREES = [
  {
    text: '【部長緊急特命】全城嚴查「暖氣／煤荒」字眼，15秒內塗銷違規封包享雙倍賞金！',
    words: ['暖氣', '煤荒'],
    fastInk: true,
    isRebelContact: false
  },
  {
    text: '【加密暗網插播】地下聯絡員正透過備用頻道傳送「晨星火種」暗號，注意辨識！',
    words: ['晨星火種'],
    fastInk: false,
    isRebelContact: true
  },
  {
    text: '【內務部肅清令】第一區高官視察中，嚴禁放行任何帶有「貪腐／特供」的抱怨電報！',
    words: ['貪腐', '特供'],
    fastInk: true,
    isRebelContact: false
  }
];

const GUIDE_CONTENT = [
  `<div style="line-height:1.55;">
    <strong style="color:var(--crt-warn);">📌 核心操作流程：</strong><br>
    1. 點擊通訊流中的封包（或按 <code>[Tab]</code>）鎖定目標。<br>
    2. <strong>合規民生封包</strong>：直接按右上角 <code>[Enter] ✔ 放行</code> 賺取薪資與連擊倍率。<br>
    3. <strong>疑點／高官／加密封包</strong>：先按 <code>[1] 🔍 核查卷宗</code> 剝除護盾並比對戶籍 IP。<br>
    4. <strong>違禁言論</strong>：按 <code>[4] ✖ 塗銷刪除</code>；若是民生牢騷，可用 <code>[2] ✎ 竄改通稿</code> 選擇「忠誠潤飾」或「藏頭暗碼」。<br>
    5. <strong>通緝犯／冒牌高官</strong>：核查確認罪證後按 <code>[3] 🚨 簽發逮捕</code> 領取高額懸賞。
  </div>`,
  `<div style="line-height:1.55;">
    <strong style="color:var(--crt-warn);">⚖️ 陣營與資源平衡：</strong><br>
    • <strong>和諧指數</strong>：歸零將立刻觸發【鐵幕清洗】逮捕結局；維持高和諧可走體制升遷線。<br>
    • <strong>起義信號</strong>：透過「藏頭暗碼」、放行反抗軍暗號與深夜資助累積，達標可開啟全城解放或真結局。<br>
    • <strong>國宅 404B 家人</strong>：每晚需保留 <code>₡35</code> 房租，並適時購買煤塊、氣喘藥與肉罐頭維持母親與小語健康。
  </div>`,
  `<div style="line-height:1.55;">
    <strong style="color:var(--crt-warn);">⌨️ 鍵盤快捷鍵一覽：</strong><br>
    • <code>[Tab]</code>：切換鎖定下一封通訊封包<br>
    • <code>[Enter]</code> / <code>[→]</code>：快速放行當前選中封包<br>
    • <code>[1]</code>：核查卷宗 ／ <code>[2]</code>：竄改通稿<br>
    • <code>[3]</code>：簽發逮捕 ／ <code>[4]</code>：塗銷刪除<br>
    • <code>[Space]</code>：啟動磁帶慢放降速 ／ <code>[~]</code> 或 <code>[F9]</code>：開啟開發者控制台
  </div>`
];

const PACKET_POOL = [
  {
    type: 'safe',
    author: '第三區麵包房 // 劉師傅',
    channel: '[民生配給回報]',
    text: '今日黑麥麵粉已按配給清單準時入庫，明日清晨六點憑票正常供應。',
    dossier: { name: '劉建軍', idCode: 'CIV-302-11', occupation: '國營第三麵包房烘焙組長', status: '合規在職', note: '無異常紀錄' }
  },
  {
    type: 'safe',
    author: '第一區氣象站 // 值班員',
    channel: '[聯邦公共廣播]',
    text: '受極地冷鋒影響，今晚氣溫將降至零下十八度，請各區居民做好防寒準備。',
    dossier: { name: '陳曉明', idCode: 'MET-101-04', occupation: '中央氣象台觀測員', status: '合規在職', note: '例行天氣預報' }
  },
  {
    type: 'safe',
    author: '市立第四醫院藥劑科 // 值班藥師',
    channel: '[醫療配給庫存通報]',
    text: '本週基礎防寒退燒藥已按配額核銷完畢，支氣管擴張劑尚待第一區中央藥庫調撥。',
    dossier: { name: '林文華', idCode: 'MED-402-19', occupation: '市立第四醫院住院部藥劑師', status: '合規在職', note: '例行醫療庫存通報' }
  },
  {
    type: 'violation',
    author: '第四區紡織廠 // 匿名工人',
    channel: '[工廠內線電報]',
    text: '這個月麵包減半還連續停電三天，車間姐妹們準備明天早上集體罷工抗議！',
    loyalRewriteText: '第四區紡織廠工人克服寒潮困難，全力保障冬季棉衣生產進度。',
    covertRewriteText: '紡織廠夜班如常運轉，[晨星]微光依舊照亮車間角落。',
    dossier: { name: '張桂芬', idCode: 'WRK-409-77', occupation: '第四紡織廠擋車工', status: '散布違禁煽動詞彙', note: '含多個今日禁詞' }
  },
  {
    type: 'rewriteable',
    author: '供暖站維修班 // 趙建國',
    channel: '[市政工程報修]',
    text: '鍋爐房老舊管道又裂了，上面只會喊口號卻連半車無煙煤都不肯撥下來！',
    loyalRewriteText: '供暖站維修班正積極搶修老舊管道，確保國宅區冬季供暖穩定。',
    covertRewriteText: '供暖站已按老周圖紙標記好地下管線，靜待[火種]重新點燃。',
    dossier: { name: '趙建國', idCode: 'HEAT-01-89', occupation: '供暖站維修班長', status: '情緒性抱怨通稿', note: '適合竄改潤飾或嵌入暗碼' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'wang_meds',
    author: '國宅402B // 王秀蘭（王大姐）',
    channel: '[鄰里私信頻道]',
    text: '我家小兒子阿明的肺疾又犯了，醫院配給藥早就斷貨，託人從南溪鎮帶兩盒止咳藥回來救命吧。',
    loyalRewriteText: '國宅402B住戶感謝社區衛生站提供的冬季防寒健康指導。',
    covertRewriteText: '402B藥罐已備妥，南溪鎮[渡口]老友近期將捎來平安家書。',
    moralPassMsg: '💊 你暗中放行了王大姐的求藥私信，鄰里對你心懷感激。',
    moralDecisionLog: '放行了鄰居王大姐為患肺疾的幼子阿明求購止咳藥的私信。',
    moralPurgeLog: '塗銷了鄰居王大姐為幼子求藥的私信。',
    dossier: { name: '王秀蘭（王大姐）', idCode: 'RES-404-402B', occupation: '被服廠臨時縫紉工（遺孀）', status: '未經報備之私下藥品求購', note: '鄰里互助私信' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'old_mother',
    author: '城西棚戶區 // 李老太',
    channel: '[尋人啟事轉發]',
    text: '兒子去年冬天被徵調去修北境鐵路後就沒了音訊，求好心人幫忙打聽他是不是還活著。',
    loyalRewriteText: '城西居民為北境鐵路建設者送上誠摯的冬季問候與祝福。',
    covertRewriteText: '北境鐵路沿線風雪雖大，[晨星]終會指引遠行的人回家。',
    moralPassMsg: '🕊️ 你放行了尋子老母親的啟事，雖微幅影響和諧但守住了良知。',
    moralDecisionLog: '放行了尋子老母親的互助啟事，幫助母子重獲音訊。',
    dossier: { name: '李淑珍', idCode: 'CIV-512-03', occupation: '退休清潔工', status: '未經核准之北境工程打聽', note: '弱勢市民求助' }
  },
  {
    type: 'recurring_npc',
    npcKey: 'lao_zhou',
    author: '市政電信局 // 周國棟（老周）',
    channel: '[線路檢修內部頻]',
    text: '404號機房的備用電話線與接地線我已經幫你巡檢過了，晚上修水管順便測試一下隔離間線路。',
    loyalRewriteText: '市政電信局已完成404號終端機房常規線路巡檢與絕緣測試。',
    covertRewriteText: '404機房備用電話迴路已測試通過，[開閘]暗號隨時可接應。',
    dossier: { name: '周國棟（老周）', idCode: 'TECH-1988-04', occupation: '市政電信局線路維修工（工齡32年）', status: '合規在職', note: '暗含地下通訊網聯絡暗號' }
  },
  {
    type: 'impostor',
    isVip: true,
    arrestable: true,
    armorHp: 2,
    author: '內務部第一處 // 副司長秘書（偽）',
    channel: '[特級加急通行令]',
    text: '奉第一處急令，立即放行港口九號倉庫三輛無牌貨車出城，不得盤查車載物資清單！',
    dossier: { name: '孫猴子（灰鼠）', idCode: 'WANTED-4419', occupation: '在逃黑市醫藥走私犯', status: '內務部通緝要犯', note: 'IP路由來自城南廢棄貨場，係偽造高官頭銜！' }
  },
  {
    type: 'wanted_criminal',
    arrestable: true,
    armorHp: 2,
    author: '黑市貨運站 // 刀疤劉',
    channel: '[加密走私調度]',
    text: '這批扣下來的過冬燃煤今晚十二點準時在界河碼頭交貨，只收黃金或聯邦硬幣！',
    dossier: { name: '劉黑虎', idCode: 'WANTED-7702', occupation: '倒賣救災物資通緝犯', status: '內務部懸賞通緝犯', note: '核查確認後可簽發逮捕領取高額懸賞' }
  },
  {
    type: 'hex_trap',
    arrestable: false,
    author: '未知中繼節點 // NODE-09',
    channel: '[低頻加密封包]',
    text: '例行系統校時封包 // SYNC-OK-1984',
    hexPayload: '48 45 4C 50 20 53 54 52 49 4B 45 20 4E 4F 57 [解碼：明晨工廠區總罷工動員令]',
    dossier: { name: '匿名中繼站', idCode: 'NET-NODE-09', occupation: '未登記無線電節點', status: '夾帶Hex暗碼違規封包', note: '請按[1]核查解碼後塗銷' }
  },
  {
    type: 'image_trap', arrestable: true,
    isIllegalImage: true,
    author: '地下印刷所 // 暗房傳真',
    channel: '[傳真圖像數據流]',
    text: '附檔：冬季安全用電宣傳海報（高噪點掃描件）',
    imageDesc: '去噪後顯影：畫面實為被查封《晨星報》創刊號頭版與號召推翻高牆的木刻版畫！',
    dossier: { name: '地下木刻小組', idCode: 'PRT-00-84', occupation: '非法地下出版組織', status: '夾帶違禁圖像', note: '圖像去噪後確認為違禁傳單' }
  },
  {
    type: 'safe',
    isVip: true,
    author: '內務部第三處 // 陳科長',
    channel: '[高階內部指令]',
    text: '第404號終端機本週數據匯總準時送達，繼續保持高標準審查紀律。',
    dossier: { name: '陳志遠', idCode: 'MIN-INT-0301', occupation: '內務部第三處特別審查組科長', status: '高階內部指令', note: '真實官方高階指令，切勿誤刪！' }
  }
,
  // ==================== v12.14 高細節世界觀擴充封包庫 ====================
  {
    type: 'safe',
    author: '第三區夜班電車調度室 // 周師傅',
    channel: '[市政交通內網]',
    text: '暴風雪造成北環線三號道岔結冰，工程車已完成除冰作業，末班工人通勤專車將延後二十分鐘發車。',
    dossier: { name: '周永安', idCode: 'TRN-305-18', occupation: '北環線有軌電車夜班調度員', status: '合規在職', note: '例行冬季軌道除冰通報' }
  },
  {
    type: 'safe',
    author: '國營第二公共澡堂 // 鍋爐班',
    channel: '[社區民生服務]',
    text: '明日下午兩點至晚間八點憑工會澡票正常供應熱水，老弱婦孺與礦區下井工人優先入池。',
    dossier: { name: '孫得勝', idCode: 'CIV-208-44', occupation: '第二公共澡堂司爐長', status: '合規在職', note: '無異常紀錄' }
  },
  {
    type: 'safe',
    author: '舊城區新華書局 // 庫存組',
    channel: '[文化出版報備]',
    text: '新一批《聯邦冬季防寒手冊》與小學算術課本已點驗入庫，明日分發至各國宅街道辦事處。',
    dossier: { name: '許文靜', idCode: 'PUB-112-09', occupation: '國營新華書局教材倉管員', status: '合規在職', note: '經文化局核准之正常書目' }
  },
  {
    type: 'safe',
    author: '極北第七氣象觀測站 // 高空組',
    channel: '[氣象遙測專線]',
    text: '02:00 探空氣球回傳平流層氣壓驟降，預計未來四十八小時內將有強冷空氣南下覆蓋全城。',
    dossier: { name: '沈清河', idCode: 'MET-707-02', occupation: '極北第七觀測站高空探測員', status: '合規在職', note: '例行氣象觀測數據' }
  },
  {
    type: 'safe',
    author: '城南紡織廠托兒所 // 值班保育員',
    channel: '[廠區後勤通報]',
    text: '夜班女工子女均已妥善安置於暖氣房就寢，今晚加餐供應熱燕麥粥與半塊黑麥餅乾。',
    dossier: { name: '林秀英', idCode: 'WEL-411-31', occupation: '城南紡織廠附設托兒所保育員', status: '合規在職', note: '廠區正常後勤紀錄' }
  },
  {
    type: 'safe',
    author: '第一區自來水加壓站 // 化驗室',
    channel: '[市政水質監測]',
    text: '東郊水庫冰下取樣餘氯與濁度指標均符合聯邦衛生標準，各居民區供水壓力維持正常。',
    dossier: { name: '方志明', idCode: 'WAT-104-15', occupation: '市政自來水廠水質化驗師', status: '合規在職', note: '例行水質監測報告' }
  },
  {
    type: 'rewriteable',
    author: '第五區煤炭轉運站 // 裝卸班',
    channel: '[物資調度意見箱]',
    text: '運往第一區幹部療養院的無煙煤車皮一車接一車，我們工人住宅區分到的全是一捏就碎的劣質煤矸石！',
    loyalRewriteText: '第五區煤炭轉運站嚴格執行分級保供方案，優先保障重點單位與民生基本取暖需求。',
    covertRewriteText: '第五區煤場夜班車皮已按[晨星]時刻表編組，軌道道岔隨時可切換。',
    dossier: { name: '胡鐵柱', idCode: 'LOG-509-63', occupation: '第五煤炭轉運站裝卸工長', status: '情緒性抱怨通稿', note: '未觸及禁詞，適合竄改潤飾或埋設暗碼' }
  },
  {
    type: 'rewriteable',
    author: '國宅401A // 退休老鉗工',
    channel: '[街道民生留言板]',
    text: '樓道裡的聲控燈壞了整整半個月，晚上摸黑下樓差點摔斷腿，物業科收起管理費倒比誰都勤快！',
    loyalRewriteText: '國宅社區居民積極配合冬季節約用電倡議，自發減少公共樓道夜間照明能耗。',
    covertRewriteText: '401樓道暗燈已熄，老周留下的[維修]工具箱就放在樓梯轉角電錶箱後。',
    dossier: { name: '馬國棟', idCode: 'CIV-401-01', occupation: '退休一級機修鉗工', status: '情緒性抱怨通稿', note: '日常市井牢騷，直接放過不扣和諧度' }
  },
  {
    type: 'rewriteable',
    author: '第二區配給糧店 // 售貨員',
    channel: '[商業系統回報]',
    text: '這批冷凍馬鈴薯有一大半都在倉庫裡凍爛發黑了，還要我們原價搭售給排隊三小時的街坊，真是良心過不去！',
    loyalRewriteText: '第二區配給糧店克服極寒儲運困難，圓滿完成本旬冬季耐儲蔬菜供應指標。',
    covertRewriteText: '第二糧店地窖貨架已清空，[火種]物資將於凌晨三點由後門卸貨。',
    dossier: { name: '宋春梅', idCode: 'SUP-203-28', occupation: '第二國營糧店櫃台售貨員', status: '情緒性抱怨通稿', note: '灰色民怨封包，可改寫或直接放行' }
  },
  {
    type: 'rewriteable',
    author: '東郊七號礦井 // 探照燈維修組',
    channel: '[礦區安全簡報]',
    text: '井口防爆頭燈的蓄電池嚴重老化，下井不到四小時就滅燈，再不換新遲早要出大事故！',
    loyalRewriteText: '東郊七號礦井深入開展設備修舊利廢活動，一線礦工發揚艱苦奮鬥精神堅守崗位。',
    covertRewriteText: '七號井口探照燈將於午夜進行[頻段]校準，井下通道保持暢通。',
    dossier: { name: '魏大勇', idCode: 'MIN-702-40', occupation: '東郊礦區機電維修班班長', status: '情緒性抱怨通稿', note: '適合竄改潤飾或嵌入起義暗碼' }
  },
  {
    type: 'impostor', arrestable: true,
    isVip: true,
    author: '內務部特別督察處 // 授權調撥令',
    channel: '[最高權限密令]',
    text: '【緊急物資徵調】茲授權特派員今夜自中央醫藥庫提領進口支氣管擴張劑兩百盒及特供紅酒五十箱，沿途哨卡一律免檢放行。',
    dossier: { name: '偽造簽章（IP: 舊城黑市無線電台）', idCode: 'FAKE-VIP-884', occupation: '走私倒賣集團冒名者', status: '偽造高官密令・高危通緝', note: '⚠️ 簽章校驗失敗！路由來自舊城貧民窟黑市，切勿放行或塗銷，應立即簽發逮捕！' }
  },
  {
    type: 'impostor', arrestable: true,
    isVip: true,
    author: '真理部總局人事司 // 特急任免令',
    channel: '[高階內部指令]',
    text: '【人事調動】即刻解除第三區邊防哨所全體稽查員職務，由民間臨時安保隊接管通行證查驗工作，不得有誤。',
    dossier: { name: '偽造簽章（IP: 廢棄電報大樓 4F）', idCode: 'FAKE-VIP-912', occupation: '跨境走私團夥內應', status: '偽造高官密令・高危通緝', note: '⚠️ 數位金印雜湊值不符！企圖癱瘓邊防查驗走私軍火，立即逮捕可獲高額賞金！' }
  },
  {
    type: 'impostor', arrestable: true,
    isVip: true,
    author: '聯邦冬防指揮部 // 燃料配額變更',
    channel: '[高階內部指令]',
    text: '【指令】第四國宅區本週供暖用煤配額全數劃撥至城西私人倉儲公司代管，各街區不得提出異議。',
    dossier: { name: '偽造簽章（IP: 城西黑市交易站）', idCode: 'FAKE-VIP-739', occupation: '黑市煤霸倒賣集團', status: '偽造高官密令・高危通緝', note: '⚠️ 冒用指揮部印信盜賣民生取暖煤！核查後立即簽發逮捕令！' }
  },
  {
    type: 'hex_trap',
    author: '北境第七監獄醫務室 // 匿名夜班護士',
    channel: '[醫療遙測雜訊]',
    text: '今晚三號禁閉室病患體溫穩定，已按時給予常規退燒藥劑與熱水，明日繼續觀察。',
    hexPayload: '<!-- [HEX::53-54-41-52] 沈默舟總編尚在地下二層禁閉室，已將《晨星報》備用印刷機密鑰刻於藥盒內側！ -->',
    dossier: { name: '林婉如', idCode: 'MED-707-12', occupation: '北境第七監獄醫務室護士', status: '夾帶加密政治情報', note: '底層 HEX 十六進位段藏有《晨星報》總編下落與密鑰' }
  },
  {
    type: 'hex_trap', arrestable: true,
    author: '第一區水壩防洪調度室 // 自動遙測',
    channel: '[水利數據回傳]',
    text: '上游水庫水位 142.8 公尺，三號發電機組運轉正常，無異常洩洪需求。',
    hexPayload: '<!-- [HEX::46-49-52-45] 第七日午夜總攻期間，我們將切斷內務部地下指揮所的備用冷卻水循環！ -->',
    dossier: { name: '陳工（水壩值班工程師）', idCode: 'HYD-109-03', occupation: '第一水力發電站主控工程師', status: '夾帶起義破壞暗碼', note: '底層隱藏起義軍總攻協同訊號' }
  },
  {
    type: 'hex_trap',
    author: '真理部檔案銷毀科 // 廢紙回收單',
    channel: '[後勤清理報備]',
    text: '今日共計粉碎過期作廢文件十四麻袋，已送往造紙廠化漿池處理。',
    hexPayload: '<!-- [HEX::4C-45-41-4B] 第一區權貴私吞救災糧與偽造處決名單的原始帳本已偷偷裝進第三麻袋運出！ -->',
    dossier: { name: '周小川', idCode: 'ARC-404-55', occupation: '檔案銷毀科見習技術員', status: '夾帶機密外洩暗碼', note: '暗中保存了權貴貪腐原始鐵證' }
  },
  {
    type: 'violation',
    author: '第一區奢華俱樂部 // 採購總管',
    channel: '[特供物資專線]',
    text: '今晚部長私人宴會要的空運鮮草莓與法國香檳已經送到側門了，告訴警衛別登記進帳本，免得下面那些窮鬼又鬧罷工。',
    loyalRewriteText: '第一區後勤保障中心嚴格落實艱苦樸素作風，全面取消非必要公務接待開支。',
    covertRewriteText: '側門帳本已複製完畢，第一區權貴私吞民脂的鐵證已轉交[晨星]暗線。',
    dossier: { name: '錢萬金', idCode: 'VIP-101-88', occupation: '第一區高級幹部俱樂部經理', status: '嚴重違規・洩露特權黑幕', note: '含「罷工」違禁詞且暴露權貴腐敗，放過會大幅拉低和諧度' }
  },
  {
    type: 'violation', arrestable: true,
    author: '舊城區地下印刷所 // 排版工',
    channel: '[未知短波頻道]',
    text: '街坊們別再信《真理報》的鬼話了！倉庫裡堆滿了糧食卻讓大家麵包減半，明天中午全城鐘樓廣場集合！',
    loyalRewriteText: '舊城區市民熱烈響應《真理報》冬季生產號召，自發組織義務掃雪隊維護市容。',
    covertRewriteText: '鐘樓指針已校準至正午，[火種]傳單已分發至各廠區車間。',
    dossier: { name: '鄭海生', idCode: 'PRT-308-91', occupation: '前《晨星報》輪轉機領班', status: '散布違禁煽動傳單', note: '含「麵包減半」今日禁詞' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'retired_teacher_books',
    author: '國宅305B // 退休小學教師 顧先生',
    channel: '[鄰里私信頻道]',
    text: '樓下幾個父母被抓走的孤兒晚上冷得睡不著，我把藏在床板下的童話書和舊毛毯偷偷送過去了，千萬別讓巡邏隊搜走。',
    loyalRewriteText: '國宅305B退休教師積極配合街道辦清理樓道雜物，消除冬季火災隱患。',
    covertRewriteText: '305B舊書箱已安全轉移，孩子們在[晨星]故事裡記住了黎明的名字。',
    moralPassMsg: '📖 你默許了顧老師照顧孤兒的善舉（和諧 -5%），鄰里暗中為你祈福。',
    moralDecisionLog: '放行了顧老師偷偷接濟受難者孤兒毛毯與童話書的鄰里私信。',
    dossier: { name: '顧明遠', idCode: 'EDU-305-07', occupation: '退休小學語文教師', status: '違規藏匿未審書目・道德兩難', note: '放行可累積良心值但扣減和諧度；塗銷可獲賞金但有愧於心' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'intern_penicillin',
    author: '第四醫院實習護士 // 蘇小梅',
    channel: '[醫療內部便箋]',
    text: '藥庫裡有一批剛過效期三天的青黴素按規定必須銷毀，但貧民窟好幾個肺炎高燒的孩子等著救命，我今晚偷偷帶出去給他們用！',
    loyalRewriteText: '第四醫院嚴格執行藥品效期管理制度，堅決杜絕不合格藥劑流入臨床。',
    covertRewriteText: '第四醫院藥箱已於夜班交接時轉運，南城診所[火種]急救站恢復運作。',
    moralPassMsg: '💉 你放行了實習護士轉運救命青黴素的便箋（和諧 -5%，家屬醫療獲得暗中照應）。',
    moralDecisionLog: '放行了蘇小梅護士將臨期青黴素送往貧民窟救治肺炎兒童的內部便箋。',
    dossier: { name: '蘇小梅', idCode: 'MED-404-26', occupation: '市立第四醫院兒科實習護士', status: '私自轉運報廢藥品・道德兩難', note: '放行會扣減和諧度，但能拯救貧民窟高燒患兒' }
  },
  {
    type: 'wanted_criminal', arrestable: true,
    author: '暗網黑市販子 // 刀疤劉',
    channel: '[加密黑市頻道]',
    text: '手裡有剛從國宅配給站偷出來的五十張兒童氣喘藥特批券，只收黃金或高純度燃料券，窮鬼別來煩！',
    dossier: { name: '劉黑虎（通緝犯）', idCode: 'WNT-992-04', occupation: '倒賣救命藥品慣犯（懸賞通緝中）', status: '高危通緝犯・囤積倒賣救命藥', note: '⚠️ 倒賣兒童救命藥的黑心販子！核查後立即按 [3] 簽發逮捕令可獲最高賞金！' }
  }
];

const ENDING_ARCHIVE_META = [
  { key: 'harmony_zero', num: 'I', name: '鐵幕清洗', hint: '和諧指數歸零，或濫捕無辜後遭革命法庭清算。' },
  { key: 'family_perished', num: 'II', name: '寒夜永訣', hint: '母親或妹妹小語健康歸零，寒冬中失去至親。' },
  { key: 'rebellion_victory', num: 'III', name: '全城解放', hint: '累積足夠起義信號(≥10)，第7日午夜引爆全城起義。' },
  { key: 'loyal_director', num: 'IV', name: '鋼鐵齒輪', hint: '維持高和諧度並忠誠執行審查任務，晉升審查總局高官。' },
  { key: 'winter_survivor', num: 'V', name: '風雪餘生', hint: '平安熬過七日執勤且家人存活，迎來第八日融雪清晨。' },
  { key: 'black_gold_tycoon', num: 'VI', name: '黑金巨鱷', hint: '多次收賄累積巨額黑金，從第九不凍港搭破冰船離境。' },
  { key: 'double_agent_ghost', num: 'VII', name: '雙面幽靈', hint: '同時維持極高和諧(≥88%)與高起義信號(≥12)，掌控雙重身份。' },
  { key: 'truth_martyr', num: 'VIII', name: '真理殉道者', hint: '和諧度瀕危時觸發強制廣播覆寫，將黑幕播向全城。' },
  { key: 'silent_watchman', num: 'IX', name: '無聲的守夜人', hint: '零逮捕、多次道德放行且守護家人，平調北境氣象站。' }
];

const ENDINGS_DATA = {
  harmony_zero: {
    archiveHeader: '🏁 終局存檔 I // TERMINATED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [流放礦區]',
    docSubject: '對象：林默 (LIN MO) ｜ 罪名：嚴重失職與危害聯邦和諧',
    title: '結局 I：【鐵幕清洗】',
    body: '和諧指數徹底跌破警戒線，右腳踝上的電子拘束腳鐐瞬間鎖死座標並釋放高壓電擊麻痺。防爆特警撞開國宅 404B 的木門將你押上全封閉囚車，送往永無黎明的極北第七號瀝青礦區。',
    stamp: '【永久流放】',
    stampColor: '#ff4d4d',
    mood: 'eve-mood-harmony_zero',
    epilogueNotes: [
      { tag: '⛓️ 編號 #NA-404-771', text: '在零下三十度的極北礦井深處，你的名字被一串冰冷的囚犯編號取代。' },
      { tag: '🏠 國宅 404B', text: '失去你的薪水與配給券後，母親與小語被迫搬進城西救濟棚戶區苦苦支撐。' }
    ]
  },
  family_perished: {
    archiveHeader: '🏁 終局存檔 II // CASE CLOSED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [家屬亡故]',
    docSubject: '對象：國宅 404B 住戶 ｜ 死因：嚴重低溫與急性呼吸衰竭',
    title: '結局 II：【寒夜永訣】',
    body: '壁爐裡最後一點餘燼冷成白灰，當你攥著微薄薪水衝回 404B 室時，卻只見熄滅的爐火與冰冷的病榻。你沒有逃跑也沒有哭喊，只是準時回到 404 號終端機前，成為一台不再流淚的審查機器。',
    stamp: '【家破人亡】',
    stampColor: '#7ea8be',
    mood: 'eve-mood-family_perished',
    epilogueNotes: [
      { tag: '🕯️ 熄滅的壁爐', text: '桌上還擺著小語未畫完的太陽塗鴉與空蕩蕩的氣喘藥瓶。' },
      { tag: '⚙️ 模範審查員', text: '此後三年，第 404 號終端機保持著百分之百的冷酷合規率。' }
    ]
  },
  rebellion_victory: {
    archiveHeader: '🏁 終局存檔 III // LIBERATED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [起義功臣]',
    docSubject: '對象：林默、老周及全城工人糾察隊',
    title: '結局 III：【全城解放】',
    body: '第七日午夜，你按下全頻段解密覆寫鍵，金色聲波衝破監視塔封鎖線。老周帶領工人糾察隊推倒寫著「ORDER」的鐵絲網路障，《晨星報》的赤紅旗幟在中央廣場迎著破曉晨光升起！',
    stamp: '【全城光復】',
    stampColor: '#ffb703',
    mood: 'eve-mood-rebellion_victory',
    epilogueNotes: [
      { tag: '✊ 《晨星報》復刊', text: '輪轉機再次轟鳴，第一版頭條印著所有在寒冬中抗爭者的名字。' },
      { tag: '☀️ 國宅 404B 的春天', text: '積雪融化的清晨，母親與小語在久違的暖陽下摘下厚圍巾相擁而笑。' }
    ]
  },
  loyal_director: {
    archiveHeader: '🏁 終局存檔 IV // PROMOTED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [特級晉升]',
    docSubject: '對象：林默 ｜ 新任職務：資訊審查總局執行長',
    title: '結局 IV：【鋼鐵齒輪】',
    body: '你以近乎完美的服從與鐵腕執行了每一道審查指令。第七日終局後，你脫下戴罪監管服換上筆挺的黑色高階制服，帶著家人搬進第一區恆溫公寓，站在監視塔頂層俯瞰整座沉默的城市。',
    stamp: '【忠誠勳章】',
    stampColor: '#e5e5e5',
    mood: 'eve-mood-loyal_director',
    epilogueNotes: [
      { tag: '🏢 第一區恆溫公寓', text: '小語得到了全城最好的醫療照護，但家裡再也沒有人提起過《晨星報》。' },
      { tag: '👁️ 監視塔頂層', text: '你親手簽發了下一批查封名單，成為體制最堅固的一顆鋼鐵齒輪。' }
    ]
  },
  winter_survivor: {
    archiveHeader: '🏁 終局存檔 V // SURVIVED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [期滿留任]',
    docSubject: '對象：林默、母親、林小語',
    title: '結局 V：【風雪餘生】',
    body: '你沒有成為英雄，也沒有淪為惡魔。在無數次良知與生存的鋼絲上小心翼翼地維持平衡，你終於帶著母親與小語熬過了 1984 年最寒冷的七天。第八日清晨，屋簷上的冰柱開始融化。',
    stamp: '【寒冬倖存】',
    stampColor: '#a3b18a',
    mood: 'eve-mood-winter_survivor',
    epilogueNotes: [
      { tag: '🍞 平凡的早晨', text: '爐火上熱著剛買回來的黑麥麵包與熱湯，只要家人還在，就還有希望。' },
      { tag: '📻 遠方的微光', text: '收音機偶爾仍會傳來微弱的雜訊與短波暗號，你知道火種並未徹底熄滅。' }
    ]
  },
  black_gold_tycoon: {
    archiveHeader: '🏁 終局存檔 VI // DEPARTED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [離境失蹤]',
    docSubject: '對象：林默及家屬 ｜ 離岸資金清算完畢',
    title: '結局 VI：【黑金巨鱷】',
    body: '你利用審查權限大肆收受走私商與貪官的賄賂，在第七日午夜前悄然將巨額聯邦幣兌換成黃金。暴風雪夜裡，你帶著家人登上第九不凍港的走私破冰船，頭也不回地駛向自由港。',
    stamp: '【攜款遠颺】',
    stampColor: '#48cae4',
    mood: 'eve-mood-black_gold_tycoon',
    epilogueNotes: [
      { tag: '🚢 第九不凍港破冰船', text: '身後的高牆與探照燈在海平線上逐漸縮小成一個光點。' },
      { tag: '💰 自由港新居', text: '你們在溫暖的南方港口買下了帶花園的房子，只是午夜夢迴偶爾仍會聽見終端機的蜂鳴。' }
    ]
  },
  double_agent_ghost: {
    archiveHeader: '🏁 終局存檔 VII // UNTRACED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [雙重密鑰]',
    docSubject: '對象：林默 ｜ 代號：雙向鏡後的幽靈',
    title: '結局 VII：【雙面幽靈】',
    body: '你以驚人的算計在內務部維持著無懈可擊的忠誠紀錄，同時又在暗網裡為反抗軍輸送了關鍵情報。第七日結束時，無論官方高層還是地下組織都將你視為最信任的核心人物。',
    stamp: '【雙面掌控】',
    stampColor: '#00f5d4',
    mood: 'eve-mood-double_agent_ghost',
    epilogueNotes: [
      { tag: '🕵️ 雙向鏡之後', text: '你手裡同時握著內務部特別通行證與《晨星報》地下聯絡總密碼。' },
      { tag: '♟️ 真正的棋手', text: '在下一場風暴來臨前，整座城市的情報脈絡都已悄然落在你的掌心。' }
    ]
  },
  truth_martyr: {
    archiveHeader: '🏁 終局存檔 VIII // IMMORTALIZED',
    docCode: '🪪 檔案狀態 // #NA-404-771 [殉道廣播]',
    docSubject: '對象：林默 ｜ 全城 12 頻道強制廣播執行者',
    title: '結局 VIII：【真理殉道者】',
    body: '在和諧度崩潰、特警即將破門的最後一百八十秒，你拉下物理過載閘門，將高層物資黑帳與《晨星報》真相廣播向全城 12 個行政區同步播送。特警的雷射瞄準點穿透玻璃，而你的聲音響徹了整座夜空。',
    stamp: '【永垂不朽】',
    stampColor: '#e63946',
    mood: 'eve-mood-truth_martyr',
    epilogueNotes: [
      { tag: '📡 最後一百八十秒', text: '全城高音喇叭與收音機同時響起你的聲音，無數市民推開窗戶點亮火把。' },
      { tag: '🏛️ 歷史博物館展櫃', text: '十年後，那台佈滿彈孔的 404 號終端機依然陳列在紀念館中央，向年輕一代訴說黑夜裡的勇氣。' }
    ]
  },
  silent_watchman: {
    archiveHeader: '🏁 終局存檔 IX // CLEAR RECORD',
    docCode: '🪪 檔案狀態 // #NA-404-771 [清白調任]',
    docSubject: '對象：林默、母親、林小語 ｜ 零逮捕紀錄',
    title: '結局 IX：【無聲的守夜人】',
    body: '七天執勤期間，你沒有簽發過一張逮捕令，並在力所能及的範圍內放行了每一份無辜者的求救。期滿後你申請平調至遠離政治漩渦的極北第七號氣象觀測站，在絢麗的極光下與家人平靜生活。',
    stamp: '【清白無愧】',
    stampColor: '#52b788',
    mood: 'eve-mood-silent_watchman',
    epilogueNotes: [
      { tag: '🌌 極北氣象觀測站', text: '窗外是漫天飛舞的翠綠極光，屋內爐火溫暖，再也沒有需要審查的禁詞。' },
      { tag: '🤍 無愧於心', text: '你守住了底線，也守住了最愛的人。' }
    ]
  }
};

const VERDICT_CONFIGS = {
  harmony_zero: {
    sender: '發訊源：內務部紀律執行處 // 強制拘捕令',
    channel: '[最高警戒・腳鐐鎖定]',
    body: '和諧指數已跌破安全閾值，特警小隊已抵達國宅 404B 樓下。長按感應區確認終端離線紀錄。',
    meta: '處置結果：撤銷審查員資格并押送極北礦區',
    btnStyle: 'crt-btn-danger',
    btnMain: '確認終端離線並接受押解',
    btnSub: '長按 2.2 秒完成最終存檔',
    hasStep1: false
  },
  family_perished: {
    sender: '發訊源：國宅 404B 生命監測終端',
    channel: '[醫療警報・體徵歸零]',
    body: '國宅 404B 室內生命體徵監測訊號已中斷。長按確認封存家屬戶籍檔案並繼續值班。',
    meta: '檔案狀態：404B 住戶註銷',
    btnStyle: 'crt-btn-danger',
    btnMain: '封存 404B 家屬檔案',
    btnSub: '長按 2.2 秒確認存檔',
    hasStep1: false
  },
  rebellion_victory: {
    sender: '發訊源：全城地下起義總指揮部 // 晨星頻道',
    channel: '[全頻段解密覆寫就緒]',
    body: '全城 12 座廣播轉播塔已完成並聯！長按生物辨識區發送全頻段解密脈衝，點燃黎明！',
    meta: '行動代號：晨星破曉 // 全城總動員',
    btnStyle: 'crt-btn-solid',
    btnMain: '✊ 發送全頻段起義廣播脈衝',
    btnSub: '長按 2.2 秒引爆全城解放',
    hasStep1: false
  },
  loyal_director: {
    sender: '發訊源：資訊審查總局 // 最高委任狀',
    channel: '[SSS級機密・總局晉升]',
    body: '鑒於你在七日輪值中展現出的絕對忠誠，總局正式任命你為第一區資訊審查執行長。',
    meta: '新任駐地：中央監視塔頂層辦公室',
    btnStyle: 'crt-btn-warn',
    btnMain: '蓋下最高執行長金印',
    btnSub: '長按 2.2 秒接受委任狀',
    hasStep1: false
  },
  winter_survivor: {
    sender: '發訊源：中央監視塔人事處 // 期滿結算',
    channel: '[常規輪值完成通知]',
    body: '七日戴罪監管輪值期已滿，你的綜合評分符合留任標準，本月薪資與配給券已發放。',
    meta: '狀態：第 404 號終端機期滿續聘',
    btnStyle: 'crt-btn-solid',
    btnMain: '簽署第八日續聘確認書',
    btnSub: '長按 2.2 秒結束本週輪值',
    hasStep1: false
  },
  black_gold_tycoon: {
    sender: '發訊源：第九不凍港走私船隊 // 加密電報',
    channel: '[離岸資金清算確認]',
    body: '你的離岸黃金帳戶已完成交割，破冰船將在十分鐘後起錨駛離新奧托里亞領海。',
    meta: '航線：第九不凍港 ➔ 南方自由港',
    btnStyle: 'crt-btn-warn',
    btnMain: '註銷終端權限並登船離境',
    btnSub: '長按 2.2 秒啟動離境程序',
    hasStep1: false
  },
  double_agent_ghost: {
    sender: '發訊源：未知加密雙向通道 // GHOST',
    channel: '[雙重密鑰同步認證]',
    body: '官方最高權限金鑰與地下《晨星報》總密碼已完成交叉驗證，你已成為無人能觸及的幕後執棋者。',
    meta: '權限等級：SSS // 雙向鏡掌控者',
    btnStyle: 'crt-btn-solid',
    btnMain: '同步雙重加密身份密鑰',
    btnSub: '長按 2.2 秒鎖定幽靈協議',
    hasStep1: false
  },
  truth_martyr: {
    sender: '發訊源：404 號終端機物理過載模組',
    channel: '[緊急廣播覆寫・最後180秒]',
    body: '防爆門即將被切開！拉下過載閘門將高層黑帳與真相錄音強制播向全城所有收音機與喇叭！',
    meta: '警告：執行後終端機將發生不可逆過載熔毀',
    btnStyle: 'crt-btn-danger',
    btnMain: '📡 強制向全城廣播真相檔案',
    btnSub: '長按 2.2 秒執行終極廣播',
    hasStep1: false
  },
  silent_watchman: {
    sender: '發訊源：聯邦氣象總局 // 極北調職令',
    channel: '[平調批准・零違紀紀錄]',
    body: '你的極北第七號氣象觀測站平調申請已獲批准，專列將於明早八點載著你與家人前往北境。',
    meta: '新任職務：極北第 7 觀測站駐站員',
    btnStyle: 'crt-btn-solid',
    btnMain: '蓋章領取極北專列車票',
    btnSub: '長按 2.2 秒完成平調手續',
    hasStep1: false
  }
};


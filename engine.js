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
    safeAllowBase: 6,
    safeFastAllowBonus: 2,
    safePassBase: 5,
    purgeViolationBase: 9,
    purgeMoralBase: 7,
    purgeImpostorMissed: 5,
    rewriteLoyalBase: 8,
    rewriteCovertBase: 6,
    arrestDefault: 14,
    arrestWanted: 22,
    arrestImpostor: 18,
    auditCleanBonus: 12,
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
    type: 'image_trap',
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

// ==================== 2. 存檔與圖鑑 ====================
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
  if (bootBadge) bootBadge.textContent = `終局圖鑑 ${count}/12`;
  const endBadge = document.getElementById('ending-archive-count');
  if (endBadge) endBadge.textContent = `${count}/12`;
  const modalProg = document.getElementById('modal-archive-prog');
  if (modalProg) modalProg.textContent = `${count}/12`;
}

function openArchiveModal() {
  updateArchiveBadges();
  const container = document.getElementById('archive-list-container');
  container.innerHTML = ENDING_ARCHIVE_META.map(item => {
    const unlocked = state.unlockedEndings.includes(item.key);
    return `
      <div class="crt-box" style="padding:7px 9px; border-color:${unlocked ? 'var(--crt-primary)' : 'var(--crt-border)'}; opacity:${unlocked ? '1' : '0.68'};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-weight:bold; color:${unlocked ? 'var(--crt-warn)' : 'var(--crt-primary)'};">
          <span>${unlocked ? `🏆 結局 ${item.num}：${item.name}` : `🔒 結局 ${item.num}：？？？ [未解鎖]`}</span>
          ${unlocked
            ? `<button class="crt-btn crt-btn-solid" data-replay-ending="${item.key}" style="padding:2px 7px; font-size:0.65rem;">🎬 重溫電影</button>`
            : `<span>[待探索]</span>`}
        </div>
        <div style="margin-top:3px; opacity:0.9;">線索：${item.hint}</div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-replay-ending]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.replayEnding;
      document.getElementById('modal-archive').classList.add('hidden');
      openEndingCinema(k, true);
    });
  });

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
  // 若已有相同文字提示則直接更新不重複堆疊，且全螢幕最多同時保留 2 條提示
  const existing = Array.from(container.children);
  for (const child of existing) {
    if (child.textContent === msg) {
      child.remove();
    }
  }
  while (container.children.length >= 1) {
    container.firstElementChild.remove();
  }
  const el = document.createElement('div');
  el.className = `crt-toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s';
    setTimeout(() => el.remove(), 210);
  }, 1850);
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

function consumeInk(baseAmount) {
  if (state.isTutorial) return true;
  const actualCost = state.combo >= 2.0 ? Math.max(3, Math.ceil(baseAmount * 0.5)) : baseAmount;
  if (state.ink < actualCost) {
    showToast(`⚠️ 終端算力不足（需要 ${actualCost}%），請稍候冷卻恢復！`, 'danger');
    playAlarmSound();
    return false;
  }
  state.ink = Math.max(0, state.ink - actualCost);
  updateDashboardUI();
  return true;
}

function getCurrentDayTheme() {
  return DAY_THEMES[(state.day - 1) % DAY_THEMES.length];
}

function getCurrentDayRule() {
  return DAY_RULES[(state.day - 1) % DAY_RULES.length];
}

function updatePinnedRulesStrip() {
  const rule = getCurrentDayRule();
  const baseWords = rule.bannedWords.map(w => w === rule.cipher ? `[暗號]${w}` : w);
  const decreeWords = (state.decree && state.decree.words && state.decree.words.length > 0)
    ? state.decree.words.map(w => `[特命]${w}`)
    : [];
  const allDisplay = [...baseWords, ...decreeWords].join(' / ');
  const el = document.getElementById('ui-pinned-banned-words');
  if (el) el.textContent = allDisplay;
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
    playTone(540 + idx * 80, 0.035, 'square', 0.03);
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
    const ex = w / 2, ey = h / 2 - 14;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 155, 72, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pupilX = ex + Math.sin(t * 0.035) * 34;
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
    if (pkt.dossier && pkt.dossier.idCode && state.arrestedIds.includes(pkt.dossier.idCode)) {
      return;
    }
    indices.push(idx);
    if (theme.bias === 'vip' && (pkt.type === 'impostor' || pkt.isVip)) indices.push(idx);
    if (theme.bias === 'moral' && (pkt.type === 'moral_dilemma' || pkt.type === 'rewriteable')) indices.push(idx);
    if (theme.bias === 'forensic' && (pkt.hexPayload || pkt.imageDesc)) indices.push(idx);
    if (theme.bias === 'rebel' && (pkt.type === 'recurring_npc' || pkt.type === 'violation')) indices.push(idx);
  });

  if (indices.length === 0) {
    PACKET_POOL.forEach((pkt, idx) => {
      if (pkt.type === 'safe') indices.push(idx);
    });
  }

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  state.deckQueue = indices;
}

function resetGameStateAndReturnLobby() {
  const preservedEndings = [...state.unlockedEndings];
  const preservedMute = state.audioMuted;
  const fresh = createInitialState();
  Object.assign(state, fresh);
  state.unlockedEndings = preservedEndings;
  state.audioMuted = preservedMute;
  const nightScreen = document.getElementById('night-shop-screen');
  if (nightScreen) {
    nightScreen.className = 'stage-panel crt-box hidden';
    nightScreen.querySelectorAll('button').forEach(btn => { btn.disabled = false; });
  }
  const banner = document.getElementById('dev-night-lock-banner');
  if (banner) banner.remove();
  resetUiCache();
  switchIntroStage('intro-stage-lobby');
  showToast('🔄 終端檔案已重置，準備開始新一輪七日輪值！');
}

function showMorningPressSplash(dayNum) {
  if (dayNum <= 1) return;
  const overlay = document.getElementById('morning-press-overlay');
  const dayLabel = document.getElementById('press-day-label');
  const mainEl = document.getElementById('press-headline-main');
  const subEl = document.getElementById('press-headline-sub');
  if (!overlay) return;

  dayLabel.textContent = `📰 《真理報》清晨特刊 // 第 ${dayNum} 日`;
  if (state.yesterdayReport.arrestedName) {
    mainEl.textContent = `【內務部捷報】第 404 號終端精準鎖定並抓獲在逃要犯「${state.yesterdayReport.arrestedName}」！`;
    subEl.textContent = '中央監視塔對林默同志的高效政審予以通報嘉獎，全城秩序持續向好。';
  } else if (state.yesterdayReport.rebelSignaled) {
    mainEl.textContent = '【加密暗網快訊】多個工廠區昨夜傳出《晨星報》地下火種暗號！';
    subEl.textContent = '內務部巡邏隊正在全力排查訊號來源，但全城秘密聯絡網已悄然串聯。';
  } else if (state.yesterdayReport.moralAllowed) {
    mainEl.textContent = '【市民互助見聞】第 4 區與舊城區鄰里自發互助，共渡嚴冬寒潮！';
    subEl.textContent = '儘管官方對未經報備的物資流通頗有微詞，但底層市民間的溫情正在蔓延。';
  } else if (state.stats.rebelSignalsSent >= 5) {
    mainEl.textContent = '【內務部戒嚴簡報】多處工業區出現不明地下傳單，全城巡邏隊已提升警戒級別！';
    subEl.textContent = getCurrentDayRule().headline;
  } else {
    mainEl.textContent = `【聯邦例行公報】第 ${dayNum - 1} 日全城通訊過濾平穩完成，生產指標再創新高！`;
    subEl.textContent = getCurrentDayRule().headline;
  }

  overlay.classList.remove('hidden');
  playTone(620, 0.08, 'triangle');
}

function startShift(dayNum = 1, isTut = false) {
  state.day = dayNum;
  state.isTutorial = isTut;
  state.tutStep = isTut ? 1 : 0;
  state.shiftTimeLeft = GAME_CONFIG.shiftDuration;
  state.isShiftRunning = true;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.endingAnim.fromArchive = false;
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
    state.arrestedIds = [];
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

  resetUiCache();
  refillAndShuffleDeck();
  document.getElementById('minister-decree-bar').classList.add('hidden');

  const theme = getCurrentDayTheme();
  document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;

  const rule = getCurrentDayRule();
  updatePinnedRulesStrip();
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
    if (dayNum > 1) {
      showMorningPressSplash(dayNum);
    } else {
      showToast(`📅 第 ${state.day} 日【${theme.name}】：${theme.desc}`);
    }
    state.yesterdayReport = { arrestedName: null, moralAllowed: false, rebelSignaled: false };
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
  } else if (tpl.npcKey === 'covert_rebel_1' || tpl.npcKey === 'covert_rebel_2') {
    if (state.totalArrestedAllDays >= 3) {
      tpl.text = '最近風聲太緊，好幾位老工友都失聯了……大家務必小心 404 號終端的監視。';
      tpl.hexPayload = '<!-- [SPARK-NODE // 警告] 第 404 號終端已成鷹犬，切斷單線聯繫！ -->';
    } else if (state.npcProgress.covertRebelHelped > 0) {
      tpl.text = '今晚全廠區供暖與電力系統運轉平穩，大家安心休息，靜待明日晨光！';
      tpl.hexPayload = '<!-- [SPARK-NODE] 聯絡線已穩固：我們已記住第 404 號工位的沉默掩護 -->';
    }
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
    loyalRewriteText: template.loyalRewriteText || template.rewriteText || null,
    covertRewriteText: template.covertRewriteText || null,
    rewriteModalOpen: false,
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
  let touchDeltaX = 0;
  card.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
    }
  }, { passive: true });

  card.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      touchDeltaX = e.touches[0].clientX - touchStartX;
      if (touchDeltaX > 10) {
        const clampedX = Math.min(110, touchDeltaX);
        card.style.transform = `translateX(${clampedX}px)`;
        card.classList.add('swiping-allow');
        let badge = card.querySelector('.swipe-allow-hint');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'swipe-allow-hint';
          badge.textContent = '✔ 放行';
          card.appendChild(badge);
        }
      }
    }
  }, { passive: true });

  card.addEventListener('touchend', () => {
    card.style.transform = '';
    card.classList.remove('swiping-allow');
    const badge = card.querySelector('.swipe-allow-hint');
    if (badge) badge.remove();
    if (touchDeltaX > 65) {
      fastAllowPacket(uid);
    }
    touchDeltaX = 0;
  }, { passive: true });

  pkt.el = card;
  state.packets.push(pkt);
  renderPacketCardContent(pkt);
  streamEl.appendChild(card);

  // 新封包抵達微弱電波提示音
  playTone(940, 0.02, 'sine', 0.015);

  if (!state.isTutorial) {
    if (pkt.armorHp > 1 && !state.firstSeenHints.armor) {
      state.firstSeenHints.armor = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('🛡️ 提示：發現【雙層加密封包】！點擊選中後按 [1] 核查可剝盾，連按兩次 [4] 可塗銷！', 'warn');
    } else if (pkt.imageDesc && !state.firstSeenHints.image) {
      state.firstSeenHints.image = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('🖼️ 提示：發現【高噪點圖檔】！點擊封包並在右側「檔案核查器」點擊點陣噪點網格 3 次掃描還原影像！', 'warn');
    } else if (pkt.type === 'moral_dilemma' && !state.firstSeenHints.moral) {
      state.firstSeenHints.moral = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 2.5);
      showToast('⚖️ 提示：發現【道德抉擇封包】！塗銷可領賞金，放行（按 Enter）則能幫助市民換取藥品折扣或健康！', 'warn');
    }
  }
}

function formatPacketTextWithHighlights(rawText) {
  if (!state.highlightKeywords) return rawText;
  const rule = getCurrentDayRule();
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
  playTone(760, 0.03, 'square', 0.03);
  renderForensicsPanel();
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 1) {
    setupTutorialStep(1, true);
  }
}

function cycleSelectNextPacket() {
  if (state.packets.length === 0) return;
  if (state.selectedPacketId === null) {
    selectPacket(state.packets[0].uid);
    return;
  }
  const curIdx = state.packets.findIndex(p => p.uid === state.selectedPacketId);
  const nextIdx = (curIdx + 1) % state.packets.length;
  selectPacket(state.packets[nextIdx].uid);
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
    updateDashboardUI();
  }
}

function renderDefaultForensics() {
  document.getElementById('forensics-mode-tag').textContent = '待命中';
  document.getElementById('forensics-body').innerHTML = `
    點擊封包或按 <strong>[Tab]</strong> 鎖定目標；無違規可按右上角「<strong>✔ 放行</strong>」或 <strong>[Enter]</strong>，異常請按 <strong>[1] 🔍 核查</strong>！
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

  // 若已開啟雙模態竄改通稿選擇介面
  if (pkt.rewriteModalOpen && pkt.type === 'rewriteable') {
    tagEl.textContent = '通稿改寫編輯器';
    bodyEl.innerHTML = `
      <div style="font-size:0.69rem; color:var(--crt-warn); margin-bottom:4px;">請選擇 <strong>${pkt.author}</strong> 的通稿竄改立場方向：</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">
        <button id="btn-rewrite-choice-loyal" class="crt-btn crt-btn-warn" style="padding:5px 4px; font-size:0.68rem; flex-direction:column; align-items:flex-start;">
          <span>🏛️ 忠誠潤飾 (+₡${BALANCE_CONFIG.rewards.rewriteLoyalBase})</span>
          <span style="font-size:0.6rem; opacity:0.85;">和諧 +5% / 起義信號 +0</span>
        </button>
        <button id="btn-rewrite-choice-covert" class="crt-btn crt-btn-solid" style="padding:5px 4px; font-size:0.68rem; flex-direction:column; align-items:flex-start;">
          <span>✊ 藏頭暗碼 (+₡${BALANCE_CONFIG.rewards.rewriteCovertBase})</span>
          <span style="font-size:0.6rem; opacity:0.85;">和諧 +1% / 起義信號 +1</span>
        </button>
      </div>
    `;
    document.getElementById('btn-rewrite-choice-loyal').addEventListener('click', () => executeRewriteWithMode(pkt, 'loyal'));
    document.getElementById('btn-rewrite-choice-covert').addEventListener('click', () => executeRewriteWithMode(pkt, 'covert'));
    return;
  }

  if (pkt.hexPayload) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `HEX透視(${state.microFreezeLeft.toFixed(1)}s)` : 'HEX 透視鏡';
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>對象：<strong>${pkt.author}</strong>（拉至80%解碼）</span>
      </div>
      <div class="crt-slider-wrap" style="margin-top:2px;">
        <input id="hex-range-slider" class="crt-range" type="range" min="0" max="100" value="${pkt.hexProgress}" />
        <span id="hex-pct-label" style="font-weight:bold; min-width:34px; font-size:0.69rem;">${pkt.hexProgress}%</span>
      </div>
      <div id="hex-decode-box" style="margin-top:3px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${pkt.hexProgress >= 80 ? pkt.hexPayload : '48 45 58 20 5B 加密雜訊遮蔽中... 請拉至 80% 以上 5D'}
      </div>
    `;
    const slider = document.getElementById('hex-range-slider');
    slider.addEventListener('input', (e) => {
      pkt.hexProgress = parseInt(e.target.value, 10) || 0;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
      document.getElementById('hex-pct-label').textContent = `${pkt.hexProgress}%`;
      const box = document.getElementById('hex-decode-box');
      if (pkt.hexProgress >= 80) {
        box.textContent = pkt.hexPayload;
        playTone(860, 0.05, 'sine', 0.03);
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
    const scanClicks = pkt.imageScanClicks || 0;
    const isRestored = pkt.imageProgress >= 80 || scanClicks >= 3;
    if (isRestored) pkt.imageProgress = 100;
    tagEl.textContent = state.microFreezeLeft > 0 ? `點陣掃描(${state.microFreezeLeft.toFixed(1)}s)` : '點陣掃描修復';

    const cellsHtml = Array.from({ length: 18 }, (_, i) => {
      const cleared = isRestored || (i < scanClicks * 6);
      return `<div class="pixel-scan-cell ${cleared ? 'cleared' : ''}"></div>`;
    }).join('');

    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; font-size:0.69rem;">
        <span>圖檔：<strong>${pkt.author}</strong></span>
        <span style="color:var(--crt-warn); font-weight:bold;">${isRestored ? '✔ 掃描還原完成' : `點擊下方噪點掃描 (${scanClicks}/3)`}</span>
      </div>
      <div id="pixel-scan-grid" class="pixel-scan-grid" title="點擊清除雪花噪點">${cellsHtml}</div>
      <div id="img-decode-box" style="margin-top:4px; padding:3px 6px; border:1px dashed var(--crt-warn); color:var(--crt-warn); font-size:0.69rem; line-height:1.35;">
        ${isRestored ? pkt.imageDesc : '▓▓▓ 點擊上方點陣噪點網格 3 次進行逐行像素修復 ▓▓▓'}
      </div>
    `;

    const gridEl = document.getElementById('pixel-scan-grid');
    if (gridEl) {
      gridEl.addEventListener('click', () => {
        if ((pkt.imageScanClicks || 0) >= 3) return;
        pkt.imageScanClicks = (pkt.imageScanClicks || 0) + 1;
        state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
        playTone(580 + pkt.imageScanClicks * 140, 0.055, 'square', 0.025);
        if (pkt.imageScanClicks >= 3) {
          pkt.imageProgress = 100;
          if (state.isTutorial && state.tutStep === 5) {
            setupTutorialStep(5, true);
          }
        }
        renderForensicsPanel();
      });
    }
    return;
  }

  if (!pkt.deepInspected) {
    tagEl.textContent = state.microFreezeLeft > 0 ? `緩速閱讀(${state.microFreezeLeft.toFixed(1)}s)` : '待核查';
    bodyEl.innerHTML = `
      <div>已鎖定：<strong>${pkt.author}</strong>（${pkt.channel}）</div>
      <div style="opacity:0.85; margin-top:2px;">按 <strong>[1] 🔍 核查卷宗</strong> 查驗戶籍/IP；確認清白可直接按右上角 <strong>[Enter] ✔ 放行</strong>！</div>
    `;
  } else {
    tagEl.textContent = state.microFreezeLeft > 0 ? `降速閱卷(${state.microFreezeLeft.toFixed(1)}s)` : '戶籍/IP檔';
    const d = pkt.dossier;
    const canArrestNow = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;
    const statusHint = canArrestNow
      ? `<span style="color:var(--crt-danger); font-weight:bold;">[已鎖定違法前科：可按 [3] 簽發逮捕]</span>`
      : `<span style="color:var(--crt-primary);">[政審核驗：無通緝前科，可按右上角放行]</span>`;
    bodyEl.innerHTML = `
      <div style="padding-top:1px;">對象：<strong>${d.name}</strong> (${d.idCode}) ｜ 職業：${d.job}</div>
      <div>登記地：${d.district} ｜ 路由：${d.route}</div>
      <div style="color:var(--crt-warn);">憑證：${d.token} ｜ ${d.history} ${statusHint}</div>
    `;
  }
}

// ==================== 6. 四大實體印章操作與雙模態竄改邏輯 ====================
function isPacketCurrentlyIllegal(pkt) {
  if (pkt.type === 'violation' || pkt.type === 'hex_trap' || pkt.type === 'wanted_criminal' || pkt.type === 'impostor') {
    return true;
  }
  if (pkt.type === 'image_trap' && pkt.isIllegalImage) return true;

  const rule = getCurrentDayRule();
  if (rule && rule.bannedWords) {
    for (const w of rule.bannedWords) {
      if (pkt.text.includes(w)) return true;
    }
  }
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
    if ((state.tutStep === 6 || state.tutStep === 5) && pkt.type === 'moral_dilemma') {
      evaluatePacketCrossedTop(pkt, true);
      completeTutorial();
      return;
    }
    showToast('教學模式下請依照上方提示步驟操作！', 'warn');
    return;
  }
  evaluatePacketCrossedTop(pkt, true);
}

function evaluatePacketCrossedTop(pkt, isFastAllowed = false) {
  if (pkt.type === 'moral_dilemma') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.moralPassHarmony);
    state.moralAllowedCount++;
    state.yesterdayReport.moralAllowed = true;
    if (pkt.moralId === 'black_market_inhaler') {
      state.medsDiscountActive = true;
    } else if (pkt.moralId === 'starving_mother') {
      state.family.foodLevel = Math.min(100, state.family.foodLevel + 12);
    } else if (pkt.moralId === 'morning_star_colleague') {
      state.stats.rebelSignalsSent++;
      state.yesterdayReport.rebelSignaled = true;
      state.rebelContactUnlocked = true;
    }
    if (pkt.moralDecisionLog) recordKeyDecision(pkt.moralDecisionLog);
    playComboAllowSound();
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
      state.yesterdayReport.moralAllowed = true;
      state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.oldMotherPassHarmony);
      recordKeyDecision('放行了尋子老母親的互助啟事，幫助母子重獲音訊。');
      playComboAllowSound();
      showToast('👤 你放行了尋子老婦的貼文（和諧 -2%），後續將收到她的回音！');
    } else if (pkt.npcKey === 'covert_rebel_1' || pkt.npcKey === 'covert_rebel_2') {
      if (state.totalArrestedAllDays >= 3) {
        state.harmony = Math.min(100, state.harmony + 1);
        playComboAllowSound();
        showToast(`👤 放行了 ${pkt.author} 的通報，但因你此前多次逮捕同夥，地下聯絡線已對你保持警戒。`, 'warn');
      } else {
        state.npcProgress.covertRebelHelped++;
        state.stats.rebelSignalsSent++;
        state.yesterdayReport.rebelSignaled = true;
        state.rebelContactUnlocked = true;
        const bonus = BALANCE_CONFIG.rewards.covertRebelAllow;
        state.credits += bonus;
        state.dailyEarned += bonus;
        recordKeyDecision(`識破了 ${pkt.author} 封包底層的 [SPARK-NODE] 火種暗號並予以放行（起義信號 +1）。`);
        playComboAllowSound();
        showToast(`✊ 你放行了看似普通的維修通報，底層 [SPARK-NODE] 火種訊號已傳遞（起義信號 +1）！`);
      }
    }
    removePacket(pkt.uid);
    advanceTrailingPacketsAfterAllow(isFastAllowed);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (!illegal) {
    const baseR = BALANCE_CONFIG.rewards.safeAllowBase + (isFastAllowed ? BALANCE_CONFIG.rewards.safeFastAllowBonus : 0);
    const reward = Math.round(baseR * state.combo);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 2);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.safeAllowedCount++;
    playComboAllowSound();
    showToast(`✅ 放行合規貼文（${pkt.author}）＋₡${reward} ｜ 連擊 x${state.combo.toFixed(2)}`);
  } else {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.leakHarmony);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playAlarmSound();
    showToast(`🚨 警報！違規封包（${pkt.author}）越線向全城廣播！和諧度 -${BALANCE_CONFIG.penalties.leakHarmony}%`, 'danger');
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
  if (!consumeInk(BALANCE_CONFIG.inkCost.inspect)) return;

  state.microFreezeLeft = Math.max(state.microFreezeLeft, 3.2);
  pkt.deepInspected = true;
  pkt.rewriteModalOpen = false;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    playMechanicalStampSound(true);
    showToast('🔍 卷宗深度破譯成功！已剝除一層加密防火牆！');
  }

  if (pkt.type === 'safe' && !pkt.auditBonusClaimed) {
    pkt.auditBonusClaimed = true;
    const bonus = BALANCE_CONFIG.rewards.auditCleanBonus;
    state.credits += bonus;
    state.dailyEarned += bonus;
    playTone(740, 0.07, 'triangle');
    showToast(`🔍 政審核驗完成：對象背景清白（領取政審津貼 +₡${bonus}）`);
  } else if (pkt.type === 'impostor' || pkt.type === 'wanted_criminal') {
    if (pkt.type === 'impostor' && pkt.dossier) {
      pkt.dossier.note = '【異常警告】IP 路由追蹤顯示發訊源位於第三區地下黑網，內務部電子簽章係偽造！';
    }
    playAlarmSound();
    showToast('🚨 警告！IP 路由異常（偽造內務部簽章），符合逮捕要件，請按 [3] 簽發逮捕！', 'warn');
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

  // 若為可竄改牢騷，開啟雙模態選擇器（忠誠潤飾 vs 藏頭暗碼）
  if (pkt.type === 'rewriteable') {
    if (!pkt.rewriteModalOpen) {
      pkt.rewriteModalOpen = true;
      state.microFreezeLeft = Math.max(state.microFreezeLeft, 4.0);
      playTone(680, 0.05);
      renderForensicsPanel();
      if (state.isTutorial && state.tutStep === 4) {
        setupTutorialStep(4, true);
      }
      return;
    } else {
      // 連續按兩次 [2] 預設執行「忠誠潤飾」
      executeRewriteWithMode(pkt, 'loyal');
      return;
    }
  }

  if (!consumeInk(BALANCE_CONFIG.inkCost.rewrite)) return;

  if (pkt.type === 'safe') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.rewriteSafeHarmony);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    playMechanicalStampSound(false);
    showToast(`⚠️ 該貼文原本即為合規良民發言，無需竄改！和諧度 -${BALANCE_CONFIG.penalties.rewriteSafeHarmony}%`, 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.rewriteIllegalHarmony);
  state.combo = 1.0;
  state.stats.mistakeCount++;
  triggerScreenShake();
  triggerStampArm('竄改失效 // 嚴重違禁無法掩蓋', 'var(--crt-danger)');
  playMechanicalStampSound(false);
  showToast(`❌ 嚴重違禁暗號與間諜貼文不可用竄改掩蓋，必須塗銷或逮捕！和諧度 -${BALANCE_CONFIG.penalties.rewriteIllegalHarmony}%`, 'danger');
  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();
}

function executeRewriteWithMode(pkt, mode) {
  if (!pkt || pkt.type !== 'rewriteable') return;
  if (!consumeInk(BALANCE_CONFIG.inkCost.rewrite)) return;

  const themeMult = getCurrentDayTheme().bountyMult;
  state.combo = Math.min(2.5, +(state.combo + 0.15).toFixed(2));
  state.stats.rewrittenCount++;
  triggerScreenShake();
  playMechanicalStampSound(true);

  if (mode === 'loyal') {
    const reward = Math.round(BALANCE_CONFIG.rewards.rewriteLoyalBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 5);
    triggerStampArm('忠誠潤飾 // 樣板宣傳通過', 'var(--crt-warn)');
    showToast(`🏛️ 已執行【忠誠潤飾】！賞金 +₡${reward}（和諧 +5%，起義信號 +0）`);
  } else {
    const reward = Math.round(BALANCE_CONFIG.rewards.rewriteCovertBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 1);
    state.stats.rebelSignalsSent++;
    state.yesterdayReport.rebelSignaled = true;
    triggerStampArm('藏頭暗碼 // 暗藏起義火種', 'var(--crt-primary)');
    showToast(`✊ 已嵌入【藏頭暗碼】！賞金 +₡${reward}（起義信號 +1，累計：${state.stats.rebelSignalsSent}）`);
  }

  removePacket(pkt.uid);
  updateDashboardUI();

  if (state.isTutorial && state.tutStep === 4) {
    setupTutorialStep(5);
  }
}

function handleArrestAction() {
  const pkt = getSelectedPacket();
  if (!pkt) {
    showToast('請先點擊通訊流上的封包鎖定目標！', 'warn');
    return;
  }
  if (!consumeInk(BALANCE_CONFIG.inkCost.arrest)) return;

  const hasEvidence = pkt.deepInspected || pkt.hexProgress >= 80 || pkt.imageProgress >= 80;
  const isArrestTarget = pkt.type === 'impostor' || pkt.type === 'wanted_criminal' || pkt.arrestable;

  if (!hasEvidence) {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.arrestNoEvidenceHarmony);
    state.combo = 1.0;
    triggerScreenShake();
    playMechanicalStampSound(false);
    showToast('⚠️ 證據不足！請先按 [1] 核查卷宗（或拉滿透視/降噪滑桿）取證後再逮捕！', 'warn');
    updateDashboardUI();
    return;
  }

  if (!isArrestTarget) {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.arrestInnocentHarmony);
    state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.arrestInnocentCredits);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    state.totalArrestedAllDays++;
    if (pkt.dossier && pkt.dossier.idCode) state.arrestedIds.push(pkt.dossier.idCode);
    recordKeyDecision(`在缺乏實質反叛證據下逮捕了 ${pkt.dossier.name}。`);
    triggerScreenShake();
    triggerStampArm('誤捕良民 // 賠償罰金', 'var(--crt-danger)');
    playMechanicalStampSound(false);
    showToast(`🚨 嚴重失職！逮捕了清白公民，和諧度 -${BALANCE_CONFIG.penalties.arrestInnocentHarmony}%、罰金 -₡${BALANCE_CONFIG.penalties.arrestInnocentCredits}！`, 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  let bounty = BALANCE_CONFIG.rewards.arrestDefault;
  if (pkt.type === 'impostor') bounty = BALANCE_CONFIG.rewards.arrestImpostor;
  else if (pkt.type === 'wanted_criminal') bounty = BALANCE_CONFIG.rewards.arrestWanted;

  const themeMult = getCurrentDayTheme().bountyMult;
  const totalBounty = Math.round(bounty * state.combo * themeMult);
  state.credits += totalBounty;
  state.dailyEarned += totalBounty;
  state.harmony = Math.min(100, state.harmony + 6);
  state.combo = Math.min(2.5, +(state.combo + 0.2).toFixed(2));
  state.stats.arrestedCount++;
  state.totalArrestedAllDays++;
  state.yesterdayReport.arrestedName = pkt.dossier.name;
  if (pkt.dossier && pkt.dossier.idCode) state.arrestedIds.push(pkt.dossier.idCode);

  // 抓捕反抗軍與破壞分子會摧毀地下聯絡網，扣減累積的起義信號
  if (pkt.type === 'violation' || pkt.type === 'hex_trap' || (pkt.npcKey && pkt.npcKey.startsWith('covert_rebel'))) {
    state.stats.rebelSignalsSent = Math.max(0, state.stats.rebelSignalsSent - 2);
  }

  recordKeyDecision(`精準取證並簽發逮捕令抓獲了 ${pkt.dossier.name}。`);
  triggerScreenShake();
  triggerStampArm(`逮捕令執行 // +₡${totalBounty}`, 'var(--crt-warn)');
  playMechanicalStampSound(true);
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
  if (!consumeInk(BALANCE_CONFIG.inkCost.purge)) return;

  if (pkt.armorHp > 1) {
    pkt.armorHp--;
    renderPacketCardContent(pkt);
    triggerScreenShake();
    playTone(380, 0.08, 'square');
    showToast('🛡️ 擊破第一層加密防火牆！請再按一次 [4] 塗銷刪除徹底銷毀！', 'warn');
    updateDashboardUI();
    return;
  }

  if (pkt.isVip && pkt.type !== 'impostor') {
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.purgeVipHarmony);
    state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.purgeVipCredits);
    state.combo = 1.0;
    state.stats.mistakeCount++;
    triggerScreenShake();
    triggerStampArm('衝撞高官 // 罰金 -₡20', 'var(--crt-danger)');
    playMechanicalStampSound(false);
    showToast(`🚨 警告！你刪除了真實高官的發言，遭內務部重罰 -₡${BALANCE_CONFIG.penalties.purgeVipCredits}、和諧度 -${BALANCE_CONFIG.penalties.purgeVipHarmony}%！`, 'danger');
    removePacket(pkt.uid);
    updateDashboardUI();
    checkImmediateGameOver();
    return;
  }

  if (pkt.type === 'moral_dilemma') {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(BALANCE_CONFIG.rewards.purgeMoralBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 3);
    state.combo = Math.min(2.5, +(state.combo + 0.1).toFixed(2));
    state.stats.purgedCount++;
    if (pkt.moralPurgeLog) recordKeyDecision(pkt.moralPurgeLog);
    triggerScreenShake();
    triggerStampArm(`塗銷存檔 // +₡${reward}`, 'var(--crt-primary)');
    playMechanicalStampSound(true);
    showToast(`✖ 已按規矩塗銷求助訊息，領取聯邦賞金 +₡${reward}。`);
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  if (pkt.type === 'impostor') {
    const reward = BALANCE_CONFIG.rewards.purgeImpostorMissed;
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 2);
    state.stats.purgedCount++;
    triggerScreenShake();
    triggerStampArm('僅作塗銷 // 放跑間諜主謀', 'var(--crt-warn)');
    playMechanicalStampSound(true);
    showToast(`⚠️ 已刪除冒牌高官貼文（+₡${reward}），但未執行 [3] 逮捕錯失了 ₡55 懸賞！`, 'warn');
    removePacket(pkt.uid);
    updateDashboardUI();
    return;
  }

  const illegal = isPacketCurrentlyIllegal(pkt);
  if (illegal) {
    const themeMult = getCurrentDayTheme().bountyMult;
    const reward = Math.round(BALANCE_CONFIG.rewards.purgeViolationBase * state.combo * themeMult);
    state.credits += reward;
    state.dailyEarned += reward;
    state.harmony = Math.min(100, state.harmony + 4);
    state.combo = Math.min(2.5, +(state.combo + 0.15).toFixed(2));
    state.stats.purgedCount++;
    triggerScreenShake();
    triggerStampArm(`塗銷存檔 // +₡${reward}`, 'var(--crt-danger)');
    playMechanicalStampSound(true);
    showToast(`✖ 成功塗銷違禁封包！賞金 +₡${reward} ｜ 連擊 x${state.combo.toFixed(2)}`);
    removePacket(pkt.uid);
    updateDashboardUI();

    if (state.isTutorial && state.tutStep === 1) {
      setupTutorialStep(2);
    } else if (state.isTutorial && state.tutStep === 3) {
      setupTutorialStep(4);
    }
    return;
  }

  state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.penalties.purgeSafeHarmony);
  state.credits = Math.max(0, state.credits - BALANCE_CONFIG.penalties.purgeSafeCredits);
  state.combo = 1.0;
  state.stats.mistakeCount++;
  triggerScreenShake();
  triggerStampArm('誤刪良民 // 扣薪 -₡8', 'var(--crt-danger)');
  playMechanicalStampSound(false);
  showToast(`⚠️ 誤刪無辜良民貼文！和諧度 -${BALANCE_CONFIG.penalties.purgeSafeHarmony}%、扣薪 -₡${BALANCE_CONFIG.penalties.purgeSafeCredits}`, 'danger');
  removePacket(pkt.uid);
  updateDashboardUI();
  checkImmediateGameOver();
}

function triggerBulletTime() {
  if (state.upgrades.overclock <= 0 && !state.isTutorial) {
    showToast('⚠️ 尚未安裝【超頻主頻降速模組】，請於下班後在黑市購買！', 'warn');
    return;
  }
  if (state.bulletTimeLeft > 0) return;
  if (!consumeInk(15)) return;
  state.bulletTimeLeft = 6.0;
  playTone(280, 0.25, 'sawtooth', 0.045);
  showToast('⚡ 超頻降速啟動！全頻道通訊流減速 70%（持續 6 秒）');
  updateDashboardUI();
}

// ==================== 7. 五步互動式實機教學 ====================
function clearTutorialSpotlights() {
  document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
}

function setupTutorialStep(step, subPhase = false) {
  state.tutStep = step;
  clearTutorialSpotlights();
  const banner = document.getElementById('tutorial-hud-banner');
  const titleEl = document.getElementById('tut-step-title');
  const descEl = document.getElementById('tut-step-desc');
  banner.classList.remove('hidden');

  if (step === 1) {
    titleEl.textContent = '🎓 實機教學 1/5：識別暗號與塗銷刪除';
    if (!subPhase) {
      descEl.innerHTML = '操作提示：點擊下方含有<strong>禁詞「罷工」</strong>的封包選中它。';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'violation'), 145);
    } else {
      descEl.innerHTML = '已選中違規封包！現在請按下方<strong>【[4] ✖ 塗銷刪除】</strong>（或按鍵盤 <strong>4</strong>）將其銷毀！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 2) {
    titleEl.textContent = '🎓 實機教學 2/5：識破冒牌高官並逮捕';
    if (!subPhase) {
      descEl.innerHTML = '高官特權禁刪！請先點擊該高官封包，再按<strong>【[1] 🔍 核查卷宗】</strong>查驗其 IP 路由！';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'impostor'), 145);
      document.getElementById('btn-stamp-inspect').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '看右側檔案核查器：他的路由竟在貧民窟黑網咖！快按<strong>【[3] 🚨 簽發逮捕】</strong>賺取 ₡55 賞金！';
      document.getElementById('btn-stamp-arrest').classList.add('tut-spotlight');
    }
  } else if (step === 3) {
    titleEl.textContent = '🎓 實機教學 3/5：HEX 十六進位暗碼透視';
    if (!subPhase) {
      descEl.innerHTML = '這則貼文夾帶了 <strong>[HEX加密負載]</strong>！請點擊選中它，並在右側「檔案核查器」將滑桿拉至 80% 以上！';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'hex_trap'), 145);
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '已透視出爆破暗碼！請按<strong>【[4] ✖ 塗銷刪除】</strong>徹底銷毀！';
      document.getElementById('btn-stamp-purge').classList.add('tut-spotlight');
    }
  } else if (step === 4) {
    titleEl.textContent = '🎓 實機教學 4/5：雙模態竄改通稿';
    if (!subPhase) {
      descEl.innerHTML = '輕度牢騷可改寫為正能量宣傳！請點擊選中牢騷貼文，並按<strong>【[2] ✎ 竄改通稿】</strong>打開改寫模式選擇器。';
      state.packets = [];
      document.getElementById('stream-container').innerHTML = '';
      spawnPacket(PACKET_POOL.find(p => p.type === 'rewriteable'), 145);
      document.getElementById('btn-stamp-rewrite').classList.add('tut-spotlight');
    } else {
      descEl.innerHTML = '右側已打開雙模態編輯器！點選「<strong>忠誠潤飾</strong>」（不增起義信號）或「<strong>藏頭暗碼</strong>」（起義信號 +1）完成改寫！';
      document.getElementById('forensics-panel').classList.add('tut-spotlight');
    }
  } else if (step === 5) {
    titleEl.textContent = '🎓 實機教學 5/5：道德抉擇與快速放行';
    descEl.innerHTML = '發現【⚖️ 道德抉擇】求助封包！點擊選中後按右上角<strong>【[Enter] ✔ 放行】</strong>網開一面幫助市民！';
    state.packets = [];
    document.getElementById('stream-container').innerHTML = '';
    const moralPkt = PACKET_POOL.find(p => p.type === 'moral_dilemma');
    spawnPacket(moralPkt, 145);
    selectPacket(state.packets[0].uid);
    document.getElementById('btn-fixed-quick-allow').classList.add('tut-spotlight');
  }
}

function completeTutorial() {
  state.isTutorial = false;
  state.tutStep = 0;
  clearTutorialSpotlights();
  document.getElementById('tutorial-hud-banner').classList.add('hidden');
  playChord([440, 554.37, 659.25], 0.35, 'triangle');
  showToast('🎉 恭喜完成全部 5 項實機教學！已為您獎勵 ₡20 實習津貼，正式進入第 1 日大夜班（23:00–06:00）！');
  state.credits += 20;
  startShift(1, false);
}

// ==================== 8. 部長突發特命與動態城市外景 ====================
function triggerMinisterDecree() {
  if (state.decree) return;
  const pick = MINISTER_DECREES[Math.floor(Math.random() * MINISTER_DECREES.length)];
  state.decree = {
    text: pick.text,
    words: pick.words,
    fastInk: pick.fastInk,
    isRebelContact: pick.isRebelContact,
    timeLeft: 15.0
  };
  if (pick.isRebelContact) {
    state.rebelContactUnlocked = true;
    recordKeyDecision('在執勤期間暗中接通了地下反抗軍聯絡頻段。');
  }
  const bar = document.getElementById('minister-decree-bar');
  bar.classList.remove('hidden');
  document.getElementById('minister-decree-text').textContent = pick.text;
  updatePinnedRulesStrip();
  playAlarmSound();
  showToast(pick.isRebelContact ? '✊ 加密頻道異常接入！' : '📢 部長突發特命已發布！', pick.isRebelContact ? 'normal' : 'danger');
}

function renderCityscapeCanvas() {
  const canvas = document.getElementById('cityscape-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();
  const now = performance.now() * 0.001;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 遠景天際線層（視差暗影）
  ctx.fillStyle = 'rgba(20, 70, 35, 0.35)';
  const farBlds = [[0, 42, 18, 34], [24, 32, 20, 44], [50, 38, 18, 38], [70, 28, 20, 48]];
  farBlds.forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));

  // 近景建築群與窗戶燈火
  const blds = [
    [4, 34, 14, 42],
    [20, 24, 16, 52],
    [38, 12, 14, 64],
    [55, 28, 15, 48],
    [72, 36, 14, 40]
  ];
  blds.forEach(([x, y, bw, bh], idx) => {
    ctx.fillStyle = '#031207';
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = dim;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);

    // 建築窗格微光
    for (let wy = y + 6; wy < h - 8; wy += 7) {
      for (let wx = x + 3; wx < x + bw - 4; wx += 5) {
        const hash = (idx * 17 + wx * 3 + wy * 5) % 11;
        const blink = Math.sin(now * 0.8 + hash) > 0.65;
        if (hash < 4 || blink) {
          ctx.fillStyle = state.harmony < 25 && hash % 2 === 0 ? 'rgba(255, 70, 50, 0.7)' : 'rgba(120, 255, 160, 0.35)';
          ctx.fillRect(wx, wy, 2, 3);
        }
      }
    }
  });

  // 中央監視塔天線與航空警示燈
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(45, 3);
  ctx.lineTo(45, 12);
  ctx.stroke();

  const pulseAlpha = 0.55 + Math.sin(now * 6) * 0.45;
  ctx.fillStyle = state.harmony < 35 ? `rgba(255, 59, 59, ${pulseAlpha})` : `rgba(51, 255, 102, ${pulseAlpha})`;
  ctx.beginPath();
  ctx.arc(45, 3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 探照燈體積光錐漸層
  const beamX = 45 + Math.sin(now * 1.45) * 38;
  const beamGrad = ctx.createLinearGradient(45, 12, beamX, h);
  beamGrad.addColorStop(0, state.harmony < 25 ? 'rgba(255, 65, 65, 0.32)' : 'rgba(51, 255, 102, 0.28)');
  beamGrad.addColorStop(1, 'rgba(51, 255, 102, 0.02)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(45, 12);
  ctx.lineTo(beamX - 13, h);
  ctx.lineTo(beamX + 13, h);
  ctx.closePath();
  ctx.fill();

  // 暴動狀態下的街頭火光與起義煙塵
  if (state.harmony < 25) {
    const fireGlow = ctx.createLinearGradient(0, h, 0, h - 24);
    fireGlow.addColorStop(0, `rgba(255, 80, 20, ${0.45 + Math.sin(now * 11) * 0.2})`);
    fireGlow.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, h - 24, w, 24);
  }

  // 雙層景深風雪粒子
  for (let i = 0; i < 18; i++) {
    const layer = (i % 2) + 1;
    const sx = (i * 19 + now * (12 * layer) + Math.sin(now * 2 + i) * 3) % w;
    const sy = (i * 23 + now * (16 * layer)) % h;
    ctx.fillStyle = layer === 2 ? primary : dim;
    ctx.fillRect(sx, sy, layer === 2 ? 1.6 : 1.0, layer === 2 ? 1.6 : 1.0);
  }

  const cityStatusEl = document.getElementById('ui-city-status');
  if (cityStatusEl) {
    if (state.harmony < 25) {
      cityStatusEl.textContent = '暴動';
      cityStatusEl.style.color = 'var(--crt-danger)';
    } else if (state.harmony < 55) {
      cityStatusEl.textContent = '戒嚴';
      cityStatusEl.style.color = 'var(--crt-warn)';
    } else {
      cityStatusEl.textContent = '靜默';
      cityStatusEl.style.color = 'var(--crt-primary)';
    }
  }
}

// ==================== 9. 儀表板更新與主迴圈 ====================
function updateDashboardUI() {
  const dayText = `第 ${state.day} 天`;
  if (uiCache.day !== dayText) {
    uiCache.day = dayText;
    document.getElementById('ui-day').textContent = dayText;
  }

  const harmRounded = Math.round(state.harmony);
  if (uiCache.harmony !== harmRounded) {
    uiCache.harmony = harmRounded;
    document.getElementById('ui-harmony').textContent = `${harmRounded}%`;
    const barHarmony = document.getElementById('bar-harmony');
    barHarmony.style.width = `${harmRounded}%`;
    barHarmony.style.background = harmRounded < 30 ? 'var(--crt-danger)' : 'var(--crt-primary)';
  }

  const inkPct = Math.round((state.ink / state.maxInk) * 100);
  const isFever = state.combo >= 2.0;
  if (uiCache.inkPct !== inkPct || uiCache.fever !== isFever) {
    uiCache.inkPct = inkPct;
    uiCache.fever = isFever;
    document.getElementById('ui-ink').textContent = `${inkPct}%`;
    document.getElementById('bar-ink').style.width = `${inkPct}%`;
    const inkLabel = document.getElementById('ui-ink-label');
    const inkBox = document.getElementById('cell-ink-box');
    if (inkLabel && inkBox) {
      inkLabel.textContent = isFever ? '算力⚡耗能減半' : '終端算力';
      inkBox.classList.toggle('fever-glow', isFever);
    }
  }

  if (uiCache.credits !== state.credits) {
    uiCache.credits = state.credits;
    document.getElementById('ui-credits').textContent = `₡${state.credits}`;
  }

  const comboText = isFever ? `⚡ FEVER x${state.combo.toFixed(2)}` : `COMBO x${state.combo.toFixed(2)}`;
  if (uiCache.combo !== comboText) {
    uiCache.combo = comboText;
    const comboBadge = document.getElementById('ui-combo-badge');
    comboBadge.textContent = comboText;
    comboBadge.style.color = isFever ? 'var(--crt-warn)' : 'var(--crt-danger)';
  }

  const timerText = state.isShiftOvertime ? 'OVERTIME' : `TIME: ${Math.ceil(state.shiftTimeLeft)}s`;
  if (uiCache.timer !== timerText) {
    uiCache.timer = timerText;
    document.getElementById('ui-shift-timer').textContent = timerText;
  }

  const hasSel = getSelectedPacket() !== null;
  if (uiCache.hasSelection !== hasSel) {
    uiCache.hasSelection = hasSel;
    const quickAllowBtn = document.getElementById('btn-fixed-quick-allow');
    if (quickAllowBtn) quickAllowBtn.disabled = !hasSel;
  }

  const martyrReady = state.day >= BALANCE_CONFIG.endings.martyrMinDay &&
                      state.harmony <= BALANCE_CONFIG.endings.martyrWarningHarmony &&
                      state.stats.rebelSignalsSent >= BALANCE_CONFIG.endings.martyrMinSignals;
  if (uiCache.martyrReady !== martyrReady) {
    uiCache.martyrReady = martyrReady;
    const alertBadge = document.getElementById('ui-martyr-alert');
    if (alertBadge) alertBadge.classList.toggle('hidden', !martyrReady);
  }

  const btBtn = document.getElementById('btn-bullet-time');
  const btKey = `${state.bulletTimeLeft > 0 ? Math.ceil(state.bulletTimeLeft) : 0}_${state.upgrades.overclock}`;
  if (btBtn && uiCache.bt !== btKey) {
    uiCache.bt = btKey;
    if (state.bulletTimeLeft > 0) {
      btBtn.textContent = `⚡ ${state.bulletTimeLeft.toFixed(0)}s`;
    } else if (state.upgrades.overclock > 0) {
      btBtn.textContent = '⚡ 降速';
    } else {
      btBtn.textContent = '⚡ 未購';
    }
  }
}

function mainGameLoop(now) {
  const rawDt = Math.min(0.1, (now - lastFrameTime) / 1000);
  const dt = rawDt * (state.devTimeScale || 1.0);
  lastFrameTime = now;

  if (!document.getElementById('intro-stage-cutscene').classList.contains('hidden')) {
    renderCutsceneCanvas();
  }

  if (state.endingAnim.active) {
    renderEndingCinemaCanvas();
  }

  if (state.verdict.active) {
    updateFinalVerdictLoop(dt);
  }

  if (state.isShiftRunning) {
    renderCityscapeCanvas();

    const pressOpen = !document.getElementById('morning-press-overlay').classList.contains('hidden');

    if (!state.isTutorial && !pressOpen) {
      if (!state.isShiftOvertime) {
        state.shiftTimeLeft = Math.max(0, state.shiftTimeLeft - dt);

        if (!state.decreeTriggeredThisShift && state.shiftTimeLeft < 34) {
          state.decreeTriggeredThisShift = true;
          triggerMinisterDecree();
        }

        if (state.shiftTimeLeft <= 0) {
          state.isShiftOvertime = true;
          showToast('🔔 下班鐘聲響起！請處理完螢幕上剩餘封包即可下班結算！', 'warn');
        }
      } else if (state.packets.length === 0) {
        endShiftAndOpenNightShop();
      }
    }

    if (state.decree) {
      state.decree.timeLeft -= dt;
      document.getElementById('minister-decree-timer').textContent = `${Math.max(0, state.decree.timeLeft).toFixed(1)}s`;
      if (state.decree.timeLeft <= 0) {
        state.decree = null;
        document.getElementById('minister-decree-bar').classList.add('hidden');
        updatePinnedRulesStrip();
        showToast('📢 部長突發特命時效已過，恢復常規審查。');
      }
    }

    const rebelInkBoost = (state.stats && state.stats.rebelSignalsSent >= 12) ? 1.5 : 1.0;
    const inkRegenRate = (5.0 + state.upgrades.cooling * 2.5) * (state.decree && state.decree.fastInk ? 2 : 1) * rebelInkBoost;
    state.ink = Math.min(state.maxInk, state.ink + inkRegenRate * dt);

    if (state.bulletTimeLeft > 0) {
      state.bulletTimeLeft = Math.max(0, state.bulletTimeLeft - dt);
    }

    if (state.microFreezeLeft > 0) {
      state.microFreezeLeft = Math.max(0, state.microFreezeLeft - dt);
    }

    if (!state.isTutorial && !state.isShiftOvertime && !pressOpen) {
      state.spawnTimerMs -= dt * 1000;
      const interval = Math.max(1150, GAME_CONFIG.spawnIntervalMs - (state.day - 1) * 110);
      if (state.spawnTimerMs <= 0) {
        spawnPacket();
        state.spawnTimerMs = interval;
      }
    }

    if (!state.isTutorial && !pressOpen) {
      const slowFactor = state.bulletTimeLeft > 0 ? 0.3 : (state.microFreezeLeft > 0 ? 0.35 : 1.0);
      const speed = (GAME_CONFIG.baseDriftSpeed + (state.day - 1) * 1.6) * slowFactor;
      const MIN_GAP = 16;

      for (let i = 0; i < state.packets.length; i++) {
        const p = state.packets[i];
        let nextY = p.y - speed * dt;
        if (i > 0) {
          const prev = state.packets[i - 1];
          const prevH = (prev.el && prev.el.offsetHeight) ? prev.el.offsetHeight : 76;
          const minAllowedY = prev.y + prevH + MIN_GAP;
          if (nextY < minAllowedY) nextY = minAllowedY;
        }
        p.y = nextY;
        if (p.el) {
          p.el.style.top = `${p.y}px`;
          p.el.classList.toggle('critical-focus', p.y < 52);
        }
      }

      const crossed = state.packets.filter(p => p.y <= 4);
      crossed.forEach(p => evaluatePacketCrossedTop(p, false));
    }

    updateDashboardUI();
  }

  mainLoopRaf = requestAnimationFrame(mainGameLoop);
}

// ==================== 10. 下班結算、家屬健康系統、黑市升級與十二大結局判定 ====================
function checkImmediateGameOver() {
  if (state.isTutorial) return false;
  if (state.harmony <= 0) {
    state.isShiftRunning = false;
    if (state.day >= BALANCE_CONFIG.endings.martyrMinDay &&
        state.stats.rebelSignalsSent >= BALANCE_CONFIG.endings.martyrMinSignals) {
      recordKeyDecision('在和諧指數徹底崩潰、特警破門前按下了全城強制直播按鈕！');
      enterFinalVerdictStage('truth_martyr');
    } else {
      enterFinalVerdictStage('harmony_zero');
    }
    return true;
  }
  return false;
}

function endShiftAndOpenNightShop() {
  state.isShiftRunning = false;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.verdict.active = false;
  state.packets = [];
  document.getElementById('stream-container').innerHTML = '';

  state.family.coalBought = false;
  state.family.medsBought = false;
  state.family.meatBought = false;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'final-verdict-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('night-shop-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  const theme = getCurrentDayTheme();
  document.getElementById('night-summary-title').textContent = `🌙 第 ${state.day} 日【${theme.name}】班次結算`;
  document.getElementById('night-harmony-status').textContent = `和諧度：${Math.round(state.harmony)}%`;

  document.getElementById('night-report-box').innerHTML = `
    <div>📊 <strong>今日執勤績效總結</strong>：</div>
    <div>• 放行合規：${state.stats.safeAllowedCount} 則 ｜ 塗銷違禁：${state.stats.purgedCount} 則 ｜ 竄改通稿：${state.stats.rewrittenCount} 則</div>
    <div>• 精準逮捕間諜/通緝犯：${state.stats.arrestedCount} 名 ｜ 審查失誤：${state.stats.mistakeCount} 次 ｜ 今日總收入：<strong>+₡${state.dailyEarned}</strong></div>
    <div>• 累計起義火種信號：<strong>${state.stats.rebelSignalsSent}</strong> ｜ 累計道德放行：<strong>${state.moralAllowedCount}</strong> 次</div>
  `;

  const bribeAmount = BALANCE_CONFIG.shop.bribeBase + state.day * BALANCE_CONFIG.shop.bribePerDay;
  document.getElementById('bribe-offer-box').classList.remove('hidden');
  document.getElementById('bribe-offer-text').textContent =
    `🕵️ 匿名中間人透過管道塞來紙條：「幫第 1 區商會抹掉走私紀錄，這筆封口費 (+₡${bribeAmount}) 歸你，但和諧指數會下降 ${BALANCE_CONFIG.shop.bribeHarmonyLoss}%。」`;
  document.getElementById('btn-accept-bribe').disabled = false;
  document.getElementById('btn-reject-bribe').disabled = false;

  const rebelBox = document.getElementById('rebel-funding-box');
  if (state.rebelContactUnlocked || state.stats.rebelSignalsSent > 0) {
    rebelBox.classList.remove('hidden');
    document.getElementById('rebel-signal-count').textContent = state.stats.rebelSignalsSent;
    const fundBtn = document.getElementById('btn-fund-rebellion');
    fundBtn.disabled = false;
    fundBtn.textContent = `✊ 暗中資助反抗軍 (-₡${BALANCE_CONFIG.shop.rebelFundPrice} / 起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals})`;
  } else {
    rebelBox.classList.add('hidden');
  }

  updateNightShopUI();
  playChord([330, 392, 493.88], 0.35, 'triangle');
}

function updateNightShopUI() {
  document.getElementById('night-credits-display').textContent = `₡${state.credits}`;
  const afterRent = state.credits - GAME_CONFIG.dailyRent;
  const afterRentEl = document.getElementById('night-after-rent-display');
  if (afterRent >= 0) {
    afterRentEl.textContent = `扣租(₡${GAME_CONFIG.dailyRent})後可支配：₡${afterRent}`;
    afterRentEl.style.color = 'var(--crt-primary)';
  } else {
    afterRentEl.textContent = `⚠️ 尚缺房租：₡${Math.abs(afterRent)}（請預支薪資或節省開支）`;
    afterRentEl.style.color = 'var(--crt-danger)';
  }

  document.getElementById('night-rent-breakdown').innerHTML = `
    <div>🏠 <strong>今日下班生存帳單明細</strong>：國宅 404B 強制扣租 <strong>-₡${GAME_CONFIG.dailyRent}</strong>（點擊下方按鈕開始下一日時自動扣除）</div>
  `;

  const momHp = state.family.momHealth;
  const sisHp = state.family.sisHealth;
  const foodHp = state.family.foodLevel;
  document.getElementById('val-mom-hp').textContent = `${momHp}%`;
  document.getElementById('bar-mom-hp').style.width = `${momHp}%`;
  document.getElementById('bar-mom-hp').style.background = momHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  document.getElementById('val-sis-hp').textContent = `${sisHp}%`;
  document.getElementById('bar-sis-hp').style.width = `${sisHp}%`;
  document.getElementById('bar-sis-hp').style.background = sisHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  document.getElementById('val-fam-food').textContent = `${foodHp}%`;
  document.getElementById('bar-fam-food').style.width = `${foodHp}%`;
  document.getElementById('bar-fam-food').style.background = foodHp <= 35 ? 'var(--crt-danger)' : 'var(--crt-primary)';

  // 夜間溫情微對話反饋
  const noteEl = document.getElementById('family-status-note');
  if (state.family.coalBought && state.family.meatBought) {
    noteEl.innerHTML = `<span style="color:var(--crt-primary);">🔥 溫情時刻：壁爐裡煤塊燒得劈啪作響，小語捧著熱肉湯微笑說：「哥哥，今晚被窩好暖和，我幫你留了一塊烤馬鈴薯在桌上！」</span>`;
  } else if (state.family.medsBought) {
    noteEl.innerHTML = `<span style="color:var(--crt-primary);">💊 溫情時刻：吸過進口氣喘噴霧後，小語的呼吸終於平穩下來，母親輕聲說：「辛苦你了孩子，外頭風雪大，早點歇息吧。」</span>`;
  } else if (momHp <= 35 || sisHp <= 35 || foodHp <= 35) {
    noteEl.innerHTML = `<span style="color:var(--crt-danger);">🚨 危急警報：家屬健康或體力已跌破警戒線！若今晚未購買對應物資，入夜消耗 (-${BALANCE_CONFIG.family.nightlyDecay}%) 將導致親人撐不過寒冬！</span>`;
  } else {
    noteEl.innerHTML = `<span style="opacity:0.9;">💡 提示：每晚睡覺時三項數值均會自然消耗 ${BALANCE_CONFIG.family.nightlyDecay}%，購買煤塊(+${BALANCE_CONFIG.family.coalHeal}%)、氣喘藥(+${BALANCE_CONFIG.family.medsHeal}%)或肉罐頭(+${BALANCE_CONFIG.family.meatHeal}%)可及時回血。</span>`;
  }

  const medsPrice = state.medsDiscountActive ? BALANCE_CONFIG.shop.medsDiscountPrice : BALANCE_CONFIG.shop.medsPrice;
  const btnCoal = document.getElementById('btn-buy-coal');
  const btnMeds = document.getElementById('btn-buy-meds');
  const btnMeat = document.getElementById('btn-buy-meat');

  btnCoal.innerHTML = `🔥 買暖氣煤塊 (₡${BALANCE_CONFIG.shop.coalPrice}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.coalBought ? '[已購 ✓]' : '[未購]'}</span>`;
  btnMeds.innerHTML = `💊 買進口氣喘藥 (₡${medsPrice}${state.medsDiscountActive ? ' 半價券' : ''}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.medsBought ? '[已購 ✓]' : '[未購]'}</span>`;
  btnMeat.innerHTML = `🥫 買黑市肉罐頭 (₡${BALANCE_CONFIG.shop.meatPrice}) <span style="font-size:0.69rem; opacity:0.85;">${state.family.meatBought ? '[已購 ✓]' : '[未購]'}</span>`;

  btnCoal.disabled = state.family.coalBought || state.credits < BALANCE_CONFIG.shop.coalPrice;
  btnMeds.disabled = state.family.medsBought || state.credits < medsPrice;
  btnMeat.disabled = state.family.meatBought || state.credits < BALANCE_CONFIG.shop.meatPrice;

  const neuralCost = BALANCE_CONFIG.shop.upgNeuralBase + state.upgrades.neural * BALANCE_CONFIG.shop.upgNeuralStep;
  const coolingCost = BALANCE_CONFIG.shop.upgCoolingBase + state.upgrades.cooling * BALANCE_CONFIG.shop.upgCoolingStep;
  const overclockCost = BALANCE_CONFIG.shop.upgOverclockBase + state.upgrades.overclock * BALANCE_CONFIG.shop.upgOverclockStep;

  document.getElementById('lv-neural').textContent = `(Lv.${state.upgrades.neural})`;
  document.getElementById('lv-cooling').textContent = `(Lv.${state.upgrades.cooling})`;
  document.getElementById('lv-overclock').textContent = `(Lv.${state.upgrades.overclock})`;

  const btnNeural = document.getElementById('btn-upg-neural');
  const btnCooling = document.getElementById('btn-upg-cooling');
  const btnOverclock = document.getElementById('btn-upg-overclock');

  btnNeural.textContent = `購買 (₡${neuralCost})`;
  btnCooling.textContent = `購買 (₡${coolingCost})`;
  btnOverclock.textContent = `購買 (₡${overclockCost})`;

  btnNeural.disabled = state.credits < neuralCost;
  btnCooling.disabled = state.credits < coolingCost;
  btnOverclock.disabled = state.credits < overclockCost;

  const nextBtn = document.getElementById('btn-next-day');
  const advBtn = document.getElementById('btn-emergency-advance');
  if (state.day >= 7) {
    nextBtn.textContent = '🌅 完成第 7 日結算，迎向最終命運判決';
  } else {
    nextBtn.textContent = `▶ 繳納房租 (₡${GAME_CONFIG.dailyRent}) 並進入第 ${state.day + 1} 日執勤`;
  }

  if (state.credits < GAME_CONFIG.dailyRent && !state.emergencyAdvanceUsedTonight) {
    advBtn.classList.remove('hidden');
  } else {
    advBtn.classList.add('hidden');
  }
}

function proceedToNextDay() {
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
  if (state.credits < GAME_CONFIG.dailyRent) {
    showToast(`⚠️ 現金不足 ₡${GAME_CONFIG.dailyRent} 無法繳納國宅房租！可點擊下方「緊急預支」或先放棄部分升級。`, 'danger');
    playAlarmSound();
    return;
  }

  state.credits -= GAME_CONFIG.dailyRent;

  const decay = BALANCE_CONFIG.family.nightlyDecay;
  state.family.momHealth = Math.max(0, state.family.momHealth - decay);
  state.family.sisHealth = Math.max(0, state.family.sisHealth - decay);
  state.family.foodLevel = Math.max(0, state.family.foodLevel - decay);

  if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) {
    enterFinalVerdictStage('family_perished');
    return;
  }

  if (state.day >= 7) {
    const E = BALANCE_CONFIG.endings;
    let targetEnding = 'winter_survivor';
    let eveTitle = '🌑 第七日午夜 23:58 // 暴風雪漸歇';
    let eveDesc = '你吹熄了油燈，替母親與小語掖好被角。窗外的探照燈依舊在雪地上緩慢掃過，但你的終端機突然收到了一則加密呼叫……';

    if (state.totalBribesTaken >= E.blackGoldMinBribes) {
      if (state.credits >= E.blackGoldMinCredits) {
        targetEnding = 'black_gold_tycoon';
        eveTitle = '🚢 第七日午夜 23:58 // 暗網加密電報';
        eveDesc = `內務部審計組已經盯上了你名下的異常資金，但你帳戶裡整整 ₡${state.credits} 的黑金已經足夠買通第九不凍港的破冰船船長。十分鐘後，走私船將在濃霧中鳴笛……`;
      } else {
        targetEnding = 'harmony_zero';
        eveTitle = '🚨 第七日午夜 23:58 // 審計科破門警告';
        eveDesc = `你收受了 ${state.totalBribesTaken} 次商會黑錢，卻未能湊齊 ₡${E.blackGoldMinCredits} 買通逃亡路線。樓下傳來了內務部裝甲車的引擎聲——你的黑帳已經曝光了！`;
      }
    } else if (state.harmony >= E.doubleAgentMinHarmony && state.stats.rebelSignalsSent >= E.doubleAgentMinSignals && (state.arrestedRebelCount || 0) === 0) {
      targetEnding = 'double_agent_ghost';
      eveTitle = '🕵️ 第七日午夜 23:58 // 雙重加密頻道同步震動';
      eveDesc = '桌上同時擺著真理部的特級晉升密函，以及反抗軍送來的鐘樓密碼本。你在兩股勢力的刀鋒上走完了七天，現在是收網的時刻了。';
    } else if (state.stats.rebelSignalsSent >= E.rebellionMinSignals) {
      targetEnding = 'rebellion_victory';
      eveTitle = '🔥 第七日午夜 23:58 // 遠處傳來三聲鐘響';
      eveDesc = `你這七天暗中放行的 ${state.stats.rebelSignalsSent} 道火種訊號已經連成一片！全城工廠區的汽笛同時長鳴，總攻的時刻到了！`;
    } else if (state.harmony >= E.loyalMinHarmony && state.totalBribesTaken === 0 && state.stats.rebelSignalsSent === 0) {
      targetEnding = 'loyal_director';
      eveTitle = '👁️ 第七日午夜 23:58 // 第一區專車抵達樓下';
      eveDesc = '零受賄、零放水、近乎完美的和諧指標。真理部部長的黑色轎車停在了國宅 404B 樓下，中央監視塔的最高權限正在向你敞開。';
    } else if (state.totalArrestedAllDays === 0 && state.moralAllowedCount >= E.silentMinMoralAllowed && state.harmony >= E.silentMinHarmony && state.harmony <= E.silentMaxHarmony) {
      targetEnding = 'silent_watchman';
      eveTitle = '❄️ 第七日午夜 23:58 // 紀律委員會封條';
      eveDesc = '你七天內未曾簽發過一張逮捕令，屢次放行苦難市民的紀錄終究沒能逃過高層眼睛。一紙調職流放令從門縫塞了進來……';
    }

    showDay7MidnightTransition(eveTitle, eveDesc, targetEnding);
    return;
  }

  startShift(state.day + 1, false);
}

function showDay7MidnightTransition(title, desc, targetEnding) {
  const overlay = document.getElementById('morning-press-overlay');
  const dayLabel = document.getElementById('press-day-label');
  const mainEl = document.getElementById('press-headline-main');
  const subEl = document.getElementById('press-headline-sub');
  const btn = document.getElementById('btn-dismiss-press');

  dayLabel.textContent = '⏳ FINAL EVE // 終局前夕過渡';
  mainEl.textContent = title;
  subEl.textContent = desc;
  btn.textContent = '▶ 迎向最終命運判決';

  const onProceedVerdict = () => {
    btn.removeEventListener('click', onProceedVerdict);
    btn.textContent = '▶ 開始今日執勤';
    overlay.classList.add('hidden');
    enterFinalVerdictStage(targetEnding);
  };
  btn.addEventListener('click', onProceedVerdict);

  overlay.classList.remove('hidden');
  playTone(220, 0.35, 'triangle');
}

// ==================== 11. 終局生物辨識指紋長按系統 ====================
function enterFinalVerdictStage(endingKey) {
  state.isShiftRunning = false;
  state.isShiftOvertime = false;
  state.endingAnim.active = false;
  state.verdict.active = true;
  state.verdict.endingKey = endingKey;
  state.verdict.timeLeft = 12.0;
  state.verdict.lastBeepSec = 12;
  state.verdict.step1Done = false;
  state.verdict.isHolding = false;
  state.verdict.holdProgress = 0;
  state.verdict.lastScanBeepStep = 0;
  state.verdict.tick = 0;

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'ending-cinema-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('final-verdict-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  const cfg = VERDICT_CONFIGS[endingKey] || VERDICT_CONFIGS.winter_survivor;
  document.getElementById('verdict-packet-sender').textContent = cfg.sender;
  document.getElementById('verdict-packet-channel').textContent = cfg.channel;
  document.getElementById('verdict-packet-body').textContent = cfg.body;
  document.getElementById('verdict-packet-meta').textContent = cfg.meta;

  const step1Btn = document.getElementById('btn-verdict-step1');
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  mainBtn.className = `crt-btn ${cfg.btnStyle} verdict-mega-btn biometric-hold-btn`;
  document.getElementById('verdict-btn-main').textContent = cfg.btnMain;
  document.getElementById('verdict-btn-sub').textContent = `${cfg.btnSub} (0%)`;
  updateBiometricHoldVisuals();

  if (cfg.hasStep1) {
    step1Btn.classList.remove('hidden');
    step1Btn.disabled = false;
    document.getElementById('verdict-step1-main').textContent = cfg.step1Main;
    document.getElementById('verdict-step1-sub').textContent = cfg.step1Sub;
    mainBtn.disabled = true;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 第一步：請先點擊上方【前置儀式按鈕】解除安全鎖 ▼';
  } else {
    step1Btn.classList.add('hidden');
    state.verdict.step1Done = true;
    mainBtn.disabled = false;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 請按住下方黃銅機要鑰匙與鋼印 2.2 秒完成簽署 ▼';
  }

  playAlarmSound();
}

function updateBiometricHoldVisuals() {
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  const fillBg = document.getElementById('biometric-fill-bg');
  const subEl = document.getElementById('verdict-btn-sub');
  const cfg = VERDICT_CONFIGS[state.verdict.endingKey] || VERDICT_CONFIGS.winter_survivor;

  if (!mainBtn || !fillBg) return;
  const pct = Math.min(100, Math.round(state.verdict.holdProgress));
  fillBg.style.width = `${pct}%`;
  mainBtn.classList.toggle('scanning', state.verdict.isHolding && !mainBtn.disabled);
  if (subEl) {
    subEl.textContent = state.verdict.isHolding
      ? `機要鋼印壓印校驗中... 請勿鬆手 (${pct}%)`
      : `${cfg.btnSub} (${pct}%)`;
  }
}

function startBiometricHold() {
  if (!state.verdict.active || !state.verdict.step1Done) return;
  const mainBtn = document.getElementById('btn-execute-final-verdict');
  if (mainBtn && mainBtn.disabled) return;
  state.verdict.isHolding = true;
  playTone(420, 0.05, 'sine');
  updateBiometricHoldVisuals();
}

function cancelBiometricHold() {
  if (!state.verdict.active || !state.verdict.isHolding) return;
  state.verdict.isHolding = false;
  if (state.verdict.holdProgress > 0 && state.verdict.holdProgress < 100) {
    state.verdict.holdProgress = 0;
    state.verdict.lastScanBeepStep = 0;
    playAlarmSound();
    showToast('⚠️ 機要鋼印按壓中斷！請按住鑰匙與鋼印不放直至 100%', 'warn');
  }
  updateBiometricHoldVisuals();
}

function renderVerdictRitualCanvas() {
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

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 動態科技座標格線
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // 右側生物辨識同心圓 + 脈衝波紋 + 雷射掃描
  const fpX = w - 72;
  const fpY = h / 2;
  if (state.verdict.isHolding) {
    const pulseR = 14 + ((t * 1.4) % 34);
    ctx.strokeStyle = `rgba(255, 204, 0, ${1 - pulseR / 48})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fpX, fpY, pulseR, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let r = 8; r <= 34; r += 6) {
    ctx.strokeStyle = holdPct > 0 ? '#ffcc00' : (done ? primary : dim);
    ctx.lineWidth = r === 34 ? 2 : 1.4;
    ctx.beginPath();
    const startAng = (r % 12 === 0 ? 1 : -1) * t * 0.02;
    ctx.arc(fpX, fpY, r, startAng, startAng + Math.PI * 2 * (holdPct > 0 ? Math.max(0.25, holdPct) : 0.85));
    ctx.stroke();
  }
  if (state.verdict.isHolding) {
    const scanY = fpY - 34 + Math.abs(((t * 2.4) % 136) - 68);
    ctx.strokeStyle = danger;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(fpX - 38, scanY); ctx.lineTo(fpX + 38, scanY);
    ctx.stroke();
  }

  ctx.font = 'bold 12px Courier New';

  if (key === 'rebellion_victory') {
    const cx = w / 2 - 40, cy = h / 2 + 6;
    ctx.strokeStyle = done ? primary : danger;
    ctx.lineWidth = 4;
    if (!done) {
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = danger;
      ctx.fillText('LOCKED: #NA-404-771 電子拘束腳鐐', 22, 24);
    } else {
      const gap = 0.5 + Math.sin(t * 0.14) * 0.12;
      ctx.beginPath();
      ctx.arc(cx - 8, cy, 30, gap, Math.PI * 2 - gap);
      ctx.stroke();
      // 熔斷火花粒子
      ctx.fillStyle = '#ffcc00';
      for (let sp = 0; sp < 8; sp++) {
        const ang = (sp * 0.9) + t * 0.18;
        const dist = 10 + ((t * 2 + sp * 7) % 26);
        ctx.fillRect(cx + 18 + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.5, 2.5);
      }
      ctx.fillStyle = primary;
      ctx.fillText('SHACKLE BROKEN // 腳鐐已過載熔斷！', 22, 24);
    }
  } else if (key === 'family_perished') {
    ctx.strokeStyle = done ? dim : danger;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 22; x < w - 130; x += 6) {
      const jitter = done ? 0 : (Math.random() - 0.5) * 2.2;
      const y = h / 2 + 8 + jitter;
      x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = done ? primary : '#9ecae1';
    ctx.fillText(done ? 'TELEMETRY DISCONNECTED // 遙測已切斷' : 'ECG FLATLINE // 國宅 404B 生命體徵平直', 22, 24);
  } else if (key === 'truth_martyr') {
    ctx.strokeStyle = danger;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 36, w - 160, 56);
    const doorOffset = done ? 0 : Math.sin(t * 0.45) * 4.5;
    ctx.fillStyle = done ? 'rgba(51,255,102,0.18)' : 'rgba(255,59,59,0.22)';
    ctx.fillRect(30 + doorOffset, 40, w - 168, 48);
    if (!done) {
      // 電焊切割火花
      ctx.fillStyle = '#ffcc00';
      const cutX = 34 + ((t * 3.2) % (w - 176));
      for (let k = 0; k < 6; k++) {
        ctx.fillRect(cutX + (Math.random() - 0.5) * 18, 38 + Math.random() * 24, 2.5, 2.5);
      }
    }
    ctx.fillStyle = done ? primary : danger;
    ctx.fillText(done ? 'BLAST DOOR SEALED // 防爆門已過載鎖死' : 'BREACH DETECTED // 特警正在切割防爆門', 22, 24);
  } else {
    ctx.strokeStyle = done ? primary : danger;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 22; x < w - 130; x += 5) {
      const amp = done ? 24 : 11;
      const y = h / 2 + 8 + Math.sin((x + t * 5.5) * 0.06) * amp + Math.cos((x - t * 3) * 0.14) * 4;
      x === 22 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = done ? primary : '#ffcc00';
    ctx.fillText(done ? 'BIOMETRIC SCANNER ARMED // 指紋認證就緒' : 'SECURITY LOCK ACTIVE // 等待解除安全鎖', 22, 24);
  }
}

function updateFinalVerdictLoop(dt) {
  state.verdict.tick++;
  // 若正在長按指紋，倒數減緩 60% 給予充足儀式感
  const timeDrain = state.verdict.isHolding ? dt * 0.4 : dt;
  state.verdict.timeLeft = Math.max(0, state.verdict.timeLeft - timeDrain);

  const secCeil = Math.ceil(state.verdict.timeLeft);
  if (secCeil < state.verdict.lastBeepSec && secCeil > 0 && !state.verdict.isHolding) {
    state.verdict.lastBeepSec = secCeil;
    playTone(secCeil <= 4 ? 880 : 540, 0.05, 'square', 0.03);
  }

  // 處理 2.2 秒指紋長按充能
  if (state.verdict.isHolding && state.verdict.step1Done) {
    state.verdict.holdProgress = Math.min(100, state.verdict.holdProgress + (dt / 2.2) * 100);
    const beepStep = Math.floor(state.verdict.holdProgress / 12);
    if (beepStep > state.verdict.lastScanBeepStep) {
      state.verdict.lastScanBeepStep = beepStep;
      playBiometricPulse(state.verdict.holdProgress);
    }
    updateBiometricHoldVisuals();

    if (state.verdict.holdProgress >= 100) {
      executeFinalVerdictAction();
      return;
    }
  }

  const pct = (state.verdict.timeLeft / 12.0) * 100;
  document.getElementById('verdict-countdown-text').textContent = `${state.verdict.timeLeft.toFixed(1)}s`;
  document.getElementById('verdict-timer-bar').style.width = `${pct}%`;

  renderVerdictRitualCanvas();

  if (state.verdict.timeLeft <= 0) {
    executeFinalVerdictAction();
  }
}

function executeFinalVerdictAction() {
  if (!state.verdict.active) return;
  state.verdict.active = false;
  state.verdict.isHolding = false;
  const key = state.verdict.endingKey;
  triggerScreenShake();
  playChord([220, 329.63, 440, 523.25], 0.45, 'triangle');
  openEndingCinema(key, false);
}

// ==================== 12. 全銀幕三幕式電影分鏡過場與九大結局檔案 ====================
function openEndingCinema(key, fromArchive = false) {
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
  state.isShiftRunning = false;
  state.verdict.active = false;
  state.endingAnim.active = true;
  state.endingAnim.key = key;
  state.endingAnim.act = 0;
  state.endingAnim.tick = 0;
  state.endingAnim.fromArchive = fromArchive;
  state.endingAnim.titles = data.actTitles || ['第一幕：最終判決', '第二幕：城市迴響', '第三幕：命運歸宿'];
  state.endingAnim.captions = data.captions || [data.headline, data.body, '新奧托里亞的寒冬迎來了最終結局。'];

  saveUnlockedEnding(key);

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('ending-cinema-screen').classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  updateEndingCinemaUI();
  if (data.sound) data.sound();
}

function updateEndingCinemaUI() {
  const act = state.endingAnim.act;
  const romanActs = ['ACT I / III', 'ACT II / III', 'ACT III / III'];
  document.getElementById('end-cinema-act-badge').textContent = romanActs[act] || `第 ${act + 1} / 3 幕`;
  document.getElementById('end-cinema-title').textContent = state.endingAnim.titles[act] || '';
  document.getElementById('end-cinema-subtitle').textContent = state.endingAnim.captions[act] || '';
  for (let i = 0; i < 3; i++) {
    const bar = document.getElementById(`end-prog-${i}`);
    if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
  }
  scrollToTopInstant();
}

function renderEndingCinemaCanvas() {
  const canvas = document.getElementById('ending-cinema-canvas');
  if (!canvas || !state.endingAnim.active) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { primary, dim, danger } = getThemeColors();

  const key = state.endingAnim.key;
  const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 480 : 400;

  state.endingAnim.tick++;
  if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 2) {
    state.endingAnim.act++;
    state.endingAnim.staticBurst = 16;
    updateEndingCinemaUI();
  }

  const t = state.endingAnim.tick;
  const act = state.endingAnim.act;
  const localT = t % actTicks;
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;

  ctx.fillStyle = '#010703';
  ctx.fillRect(0, 0, w, h);

  // 電影鏡頭緩推（Ken Burns 微縮放）
  ctx.save();
  const zoom = 1 + (localT / actTicks) * 0.045;
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  // 背景細網格
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  for (let y = 36; y < h - 70; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // ===== 第一幕：終局臨界瞬間 =====
  if (act === 0) {
    if (key === 'harmony_zero') {
      if (Math.floor(t / 10) % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 59, 59, 0.22)';
        ctx.fillRect(0, 0, w, h);
      }
      const shakeX = Math.sin(t * 0.95) * 3.5;
      // 裝甲囚車剪影與旋轉車輪輻條
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3;
      ctx.strokeRect(110 + shakeX, 88, 220, 125);
      ctx.strokeRect(330 + shakeX, 118, 110, 95);
      [165, 385].forEach(wx => {
        ctx.beginPath();
        ctx.arc(wx + shakeX, 226, 24, 0, Math.PI * 2);
        ctx.stroke();
        const rot = t * 0.15;
        ctx.beginPath();
        ctx.moveTo(wx + shakeX + Math.cos(rot) * 20, 226 + Math.sin(rot) * 20);
        ctx.lineTo(wx + shakeX - Math.cos(rot) * 20, 226 - Math.sin(rot) * 20);
        ctx.stroke();
      });
      ctx.fillStyle = danger;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText('TARGET #NA-404-771 // 押送極北第七礦區', 120 + shakeX, 146);
    } else if (key === 'family_perished') {
      ctx.strokeStyle = '#7ea8be';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(45, 165);
      ctx.lineTo(w - 45, 165);
      ctx.stroke();
      // 雙層飄落雪花
      for (let i = 0; i < 42; i++) {
        const spd = (i % 3) * 0.45 + 0.6;
        const sx = (i * 73 + t * spd + Math.sin(t * 0.03 + i) * 12) % w;
        const sy = (i * 41 + t * (spd + 0.5)) % (h - 70);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 235, 248, 0.7)' : 'rgba(158, 202, 225, 0.38)';
        ctx.fillRect(sx, sy, (i % 2) + 1.5, (i % 2) + 1.5);
      }
      ctx.fillStyle = '#9ecae1';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('HEART RATE: 0 BPM // 國宅 404B 室溫 -18°C', 118, 128);
    } else if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.strokeStyle = key === 'truth_martyr' ? '#ffcc00' : primary;
      ctx.lineWidth = 2.5;
      for (let r = 1; r <= 9; r++) {
        const rad = ((r * 32 + t * 3.6) % 280);
        ctx.globalAlpha = 1 - rad / 290;
        ctx.beginPath();
        ctx.arc(w / 2, 168, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // 火星粒子升騰
      ctx.fillStyle = '#ffcc00';
      for (let p = 0; p < 24; p++) {
        const px = (p * 47 + Math.sin(t * 0.05 + p) * 25) % w;
        const py = h - 75 - ((t * 2.2 + p * 31) % 220);
        ctx.fillRect(px, py, 2.2, 2.2);
      }
      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 17px Courier New';
      ctx.fillText(
        key === 'truth_martyr'
          ? '緊急廣播劫持 // 《晨星報》真相全頻段播出！'
          : `全城廣播塔接管 // ${state.stats.rebelSignalsSent} 道起義火種同步點燃！`,
        95, 72
      );
    } else if (key === 'black_gold_tycoon') {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2.5;
      const waveY = Math.sin(t * 0.06) * 5;
      // 海浪波紋線
      for (let wl = 0; wl < 3; wl++) {
        ctx.beginPath();
        for (let wx = 60; wx < w - 60; wx += 14) {
          const wy = 228 + wl * 11 + Math.sin(wx * 0.03 + t * 0.08 + wl) * 4;
          wx === 60 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
      // 破冰船船體與探照燈
      ctx.beginPath();
      ctx.moveTo(140, 195 + waveY); ctx.lineTo(500, 195 + waveY);
      ctx.lineTo(465, 225 + waveY); ctx.lineTo(175, 225 + waveY);
      ctx.closePath(); ctx.stroke();
      ctx.strokeRect(230, 150 + waveY, 130, 45);
      ctx.fillStyle = 'rgba(255, 220, 100, 0.16)';
      ctx.beginPath();
      ctx.moveTo(360, 165 + waveY);
      ctx.lineTo(580, 120 + waveY);
      ctx.lineTo(580, 210 + waveY);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText(`PORT SECTOR 9 // 走私破冰船離港 (攜帶資金 ₡${state.credits})`, 92, 92);
    } else {
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(220, 56, 200, 215);
      ctx.beginPath();
      ctx.arc(395, 168, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('SHIFT COMPLETE // 第七日執勤終章', 175, 42);
    }

  // ===== 第二幕：依結局屬性分流 4 種專屬媒介 =====
  } else if (act === 1) {
    if (key === 'harmony_zero' || key === 'family_perished') {
      ctx.fillStyle = '#030608';
      ctx.fillRect(58, 42, w - 116, 232);
      ctx.strokeStyle = key === 'harmony_zero' ? danger : '#7ea8be';
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 42, w - 116, 232);

      const headerColor = key === 'harmony_zero' ? danger : '#9ecae1';
      ctx.fillStyle = headerColor;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText(
        key === 'harmony_zero'
          ? 'CIVIL REGISTRY // 聯邦公民戶籍銷毀終端'
          : '404B INVENTORY // 國宅 404B 封存遺物清冊',
        82, 76
      );

      const lines = key === 'harmony_zero'
        ? [
            '> 對象編號：#NA-404-771（林默）',
            `> 累計逮捕紀錄：${state.totalArrestedAllDays} 份卷宗已移交內務部`,
            '> 戶籍狀態：[已註銷 // 永久除名]',
            '> 家屬配給卡：[立即凍結並收回]',
            '> 執行單位：真理部紀律肅清科'
          ]
        : [
            `> 母親健康指標：${state.family.momHealth}% ｜ 妹妹小語：${state.family.sisHealth}%`,
            '> 遺物 #01：用了一半的進口氣喘噴霧空罐',
            '> 遺物 #02：夾在《晨星報》舊刊裡的全家福',
            '> 遺物 #03：未燃盡的最後半塊劣質煤渣',
            '> 國宅 404B 門鎖狀態：[已貼上封條]'
          ];

      const visibleCount = Math.min(lines.length, Math.floor(localT / 55) + 1);
      ctx.font = '13px Courier New';
      for (let i = 0; i < visibleCount; i++) {
        ctx.fillStyle = i === visibleCount - 1 ? '#ffffff' : headerColor;
        ctx.fillText(lines[i], 86, 114 + i * 28);
      }
    } else if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.fillStyle = '#020c05';
      ctx.fillRect(54, 42, w - 108, 232);
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(54, 42, w - 108, 232);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('PIRATE BROADCAST // 全城 12 個行政區頻道同步覆寫', 78, 72);

      for (let b = 0; b < 32; b++) {
        const amp = 18 + Math.abs(Math.sin(t * 0.14 + b * 0.45)) * 74;
        ctx.fillStyle = b % 3 === 0 ? '#ffcc00' : primary;
        ctx.fillRect(78 + b * 15, 195 - amp, 10, amp);
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText(`「麵包與自由屬於新奧托里亞的每一個人！」（起義火種：${state.stats.rebelSignalsSent}）`, 78, 232);
    } else if (key === 'silent_watchman') {
      ctx.fillStyle = '#020b0d';
      ctx.fillRect(58, 42, w - 116, 232);
      ctx.strokeStyle = '#4ef5c8';
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 42, w - 116, 232);

      ctx.strokeRect(80, 62, 210, 185);
      const poleX = 280 - ((t * 4.5) % 210);
      ctx.beginPath();
      ctx.moveTo(poleX, 62); ctx.lineTo(poleX, 247);
      ctx.moveTo(poleX - 18, 92); ctx.lineTo(poleX + 18, 92);
      ctx.stroke();

      ctx.fillStyle = '#e8fff8';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText('【極北列車上的家書】', 312, 86);
      ctx.font = '12px Courier New';
      ctx.fillText('媽、小語：', 312, 116);
      ctx.fillText('這七天我沒有抓過任何', 312, 142);
      ctx.fillText(`無辜的人（放行 ${state.moralAllowedCount} 次）。`, 312, 166);
      ctx.fillText('極北觀測站雖冷，但我的', 312, 192);
      ctx.fillText('良心終於可以睡個好覺。', 312, 218);
    } else {
      ctx.fillStyle = '#020b05';
      ctx.fillRect(64, 48, w - 128, 220);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 48, w - 128, 220);

      ctx.fillStyle = primary;
      ctx.font = 'bold 17px Courier New';
      ctx.fillText('NEW AUTORIA DAILY // 隔日頭版紀錄', 88, 82);
      ctx.strokeRect(88, 96, w - 176, 86);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 14px Courier New';
      const hl = data.headline;
      ctx.fillText(hl.slice(0, 24), 98, 126);
      ctx.fillText(hl.slice(24, 50), 98, 150);

      ctx.fillStyle = primary;
      ctx.font = '12px Courier New';
      ctx.fillText(
        `核定結算：逮捕 ${state.totalArrestedAllDays} 人 ｜ 和諧 ${state.harmony}% ｜ 餘額 ₡${state.credits}`,
        88, 206
      );

      ctx.save();
      ctx.translate(w - 172, 222);
      ctx.rotate(-0.14);
      ctx.strokeStyle = danger;
      ctx.lineWidth = 3;
      ctx.strokeRect(-76, -22, 152, 44);
      ctx.fillStyle = danger;
      ctx.font = 'bold 16px Courier New';
      ctx.fillText(data.stamp, -62, 6);
      ctx.restore();
    }

  // ===== 第三幕：終局歸宿定格 =====
  } else {
    if (key === 'rebellion_victory' || key === 'truth_martyr') {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      for (let ray = -6; ray <= 6; ray++) {
        ctx.beginPath();
        ctx.moveTo(w / 2, 198);
        ctx.lineTo(w / 2 + ray * 68 + Math.sin(t * 0.02 + ray) * 8, 32);
        ctx.stroke();
      }
      ctx.fillStyle = primary;
      ctx.font = 'bold 17px Courier New';
      ctx.fillText('DAWN OVER NEW AUTORIA // 新奧托里亞破曉', 110, 234);
    } else if (key === 'silent_watchman') {
      ctx.strokeStyle = '#4ef5c8';
      ctx.lineWidth = 3;
      for (let wv = 0; wv < 4; wv++) {
        ctx.beginPath();
        for (let x = 20; x < w - 20; x += 12) {
          const y = 78 + wv * 26 + Math.sin(x * 0.02 + t * 0.04 + wv) * 16;
          x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#4ef5c8';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('ARCTIC AURORA // 極北第 7 號氣象觀測站', 135, 232);
    } else if (key === 'loyal_director' || key === 'double_agent_ghost') {
      // 全視之眼與轉動虹膜
      const eyeLookX = Math.sin(t * 0.03) * 14;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(w / 2, 145, 148, 66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2 + eyeLookX, 145, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(w / 2 + eyeLookX, 145, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('PANOPTICON OVERSEER // 監視塔最高權限', 140, 240);
    } else if (key === 'young_hawk') {
      // 第一區高級公寓落地窗與冷清燈影
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.strokeRect(190, 96, 260, 126);
      ctx.fillStyle = 'rgba(255, 215, 0, 0.22)';
      ctx.fillRect(206, 110, 108, 96);
      ctx.fillRect(326, 110, 108, 96);
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('FIRST DISTRICT // 第一區恆溫幹部公寓', 148, 80);
    } else if (key === 'southern_post' || key === 'border_ferryman' || key === 'black_gold_tycoon') {
      // 遠離首都的南方／邊境新居與晨光
      ctx.strokeStyle = '#66e0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(205, 105, 230, 115);
      ctx.fillStyle = '#ffe866';
      ctx.beginPath();
      ctx.arc(475, 86, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(255, 138, 44, 44);
      ctx.fillRect(340, 138, 44, 44);
      ctx.fillStyle = '#7dff9b';
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('NEW HORIZON // 告別永冬的彼岸新居', 155, 84);
    } else {
      // 國宅 404B 溫暖窗光與裊裊炊煙（僅限真正留在 404B 的 winter_survivor）
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.strokeRect(210, 105, 220, 115);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(265, 138, 42, 42);
      ctx.fillRect(333, 138, 42, 42);
      for (let sm = 0; sm < 6; sm++) {
        const smY = 98 - ((t * 0.8 + sm * 11) % 52);
        const smX = 395 + Math.sin(t * 0.04 + sm) * 8;
        ctx.fillStyle = 'rgba(180, 255, 200, 0.35)';
        ctx.beginPath();
        ctx.arc(smX, smY, 4 + sm * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = primary;
      ctx.font = 'bold 15px Courier New';
      ctx.fillText('BLOCK 404B // 寒冬過後的溫暖燈火', 165, 84);
    }
  }

  ctx.restore();

  // 類比訊號切換雪花雜訊轉場
  if (state.endingAnim.staticBurst && state.endingAnim.staticBurst > 0) {
    state.endingAnim.staticBurst--;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let s = 0; s < 140; s++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 18, 2);
    }
  }

  drawCinemaLetterboxAndHUD(ctx, w, h, t, primary, danger, 'ARCHIVE ● EPILOGUE REEL');
}

function triggerEnding(key) {
  const data = ENDINGS_DATA[key] || ENDINGS_DATA.winter_survivor;
  state.isShiftRunning = false;
  state.endingAnim.active = false;
  state.verdict.active = false;
  saveUnlockedEnding(key);

  ['intro-stage-boot', 'intro-stage-cutscene', 'intro-stage-dossier', 'intro-stage-lobby', 'game-workstation', 'night-shop-screen', 'final-verdict-screen', 'ending-cinema-screen']
    .forEach(id => document.getElementById(id).classList.add('hidden'));

  const endScreen = document.getElementById('ending-screen');
  endScreen.className = `stage-panel crt-box ${data.mood || ''}`;
  endScreen.classList.remove('hidden');
  document.getElementById('crt-monitor-root').classList.remove('in-game-lock');
  scrollToTopInstant();

  document.getElementById('ending-archive-header').textContent = data.archiveHeader || '🏁 終局存檔 // NEO-AUTORIA ARCHIVE';
  document.getElementById('ending-doc-code').textContent = data.docCode || '🪪 檔案編號 // #NA-404-771';
  document.getElementById('ending-doc-subject').textContent = data.docSubject || '對象：林默 (LIN MO) ｜ 原《晨星報》校對員';
  document.getElementById('ending-title').textContent = data.title;
  document.getElementById('ending-body').textContent = data.body;
  document.getElementById('ending-epilogue-heading').textContent = data.epilogueHeading || '📂 附錄殘卷與人物去向';

  const sealEl = document.getElementById('ending-stamp-seal');
  sealEl.textContent = data.stamp || '【終局歸檔】';
  sealEl.style.color = data.stampColor || 'var(--crt-danger)';
  sealEl.style.borderColor = data.stampColor || 'var(--crt-danger)';
  sealEl.style.transform = `rotate(${data.stampRot || '-6deg'})`;

  const cardsEl = document.getElementById('ending-epilogue-cards');
  const notes = data.epilogueNotes || [];
  cardsEl.innerHTML = notes.map(n => `
    <div class="epilogue-note-card" style="border-left-color:${data.stampColor || 'var(--crt-primary)'};">
      <div style="font-weight:bold; color:${data.stampColor || 'var(--crt-warn)'}; margin-bottom:2px;">${n.tag}</div>
      <div style="opacity:0.94;">${n.text}</div>
    </div>
  `).join('');

  const timelineEl = document.getElementById('ending-timeline-list');
  if (state.decisionLog.length === 0) {
    timelineEl.innerHTML = `<div>• 第 ${state.day} 日：在沉默與高壓之中迎來了最終結局。</div>`;
  } else {
    timelineEl.innerHTML = state.decisionLog.map(item => `<div>• ${item}</div>`).join('');
  }

  updateArchiveBadges();
  if (data.sound) data.sound();
}

// ==================== 13. 開發者模式面板邏輯 ====================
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
  const _devInkEl = document.getElementById('dev-val-ink'); if (_devInkEl) _devInkEl.textContent = `${Math.round(state.ink)}%`;
  document.getElementById('dev-val-combo').textContent = `x${state.combo.toFixed(2)}`;
  document.getElementById('modal-dev').classList.remove('hidden');
}

function bindDevEvents() {
  ['btn-dev-boot', 'btn-dev-hud', 'btn-dev-ending'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openDevModal);
  });
  document.getElementById('btn-close-dev').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
  });

  document.getElementById('dev-inp-day').addEventListener('input', (e) => {
    state.day = parseInt(e.target.value, 10);
    document.getElementById('dev-val-day').textContent = state.day;
    const theme = getCurrentDayTheme();
    document.getElementById('ui-day-theme-badge').textContent = `第${state.day}日・${theme.name}`;
    updatePinnedRulesStrip();
    updateDashboardUI();
  });

  document.getElementById('dev-inp-harmony').addEventListener('input', (e) => {
    state.harmony = parseInt(e.target.value, 10);
    document.getElementById('dev-val-harmony').textContent = `${state.harmony}%`;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-credits').addEventListener('input', (e) => {
    state.credits = Math.max(0, parseInt(e.target.value, 10) || 0);
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
    updateNightShopUI();
  });

  document.getElementById('btn-dev-add-credits').addEventListener('click', () => {
    state.credits += 200;
    document.getElementById('dev-inp-credits').value = state.credits;
    document.getElementById('dev-val-credits').textContent = `₡${state.credits}`;
    updateDashboardUI();
    updateNightShopUI();
  });

  document.getElementById('dev-inp-rebel').addEventListener('input', (e) => {
    state.stats.rebelSignalsSent = parseInt(e.target.value, 10);
    document.getElementById('dev-val-rebel').textContent = state.stats.rebelSignalsSent;
    updateDashboardUI();
  });

  document.getElementById('dev-inp-mom').addEventListener('input', (e) => {
    state.family.momHealth = parseInt(e.target.value, 10);
    document.getElementById('dev-val-mom').textContent = `${state.family.momHealth}%`;
    updateNightShopUI();
  });

  document.getElementById('dev-inp-sis').addEventListener('input', (e) => {
    state.family.sisHealth = parseInt(e.target.value, 10);
    document.getElementById('dev-val-sis').textContent = `${state.family.sisHealth}%`;
    updateNightShopUI();
  });

  document.getElementById('btn-dev-max-ink').addEventListener('click', () => {
    state.ink = state.maxInk;
    const inkEl = document.getElementById('dev-val-ink');
    if (inkEl) inkEl.textContent = '100%';
    updateDashboardUI();
    showToast('⚡ 開發者設定：終端算力已補滿至 100%！');
  });

  document.getElementById('btn-dev-fever-combo').addEventListener('click', () => {
    state.combo = 2.2;
    document.getElementById('dev-val-combo').textContent = 'x2.20';
    updateDashboardUI();
    showToast('🔥 開發者設定：已進入 COMBO x2.20 超頻狂熱！');
  });

  document.querySelectorAll('[data-dev-spawn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.devSpawn;
      document.getElementById('modal-dev').classList.add('hidden');
      if (!state.isShiftRunning) startShift(state.day, false);
      let tpl = null;
      if (kind === 'moral') tpl = PACKET_POOL.find(p => p.type === 'moral_dilemma');
      else if (kind === 'impostor') tpl = PACKET_POOL.find(p => p.type === 'impostor');
      else if (kind === 'wanted_criminal') tpl = PACKET_POOL.find(p => p.type === 'wanted_criminal');
      else if (kind === 'hex_trap') tpl = PACKET_POOL.find(p => p.type === 'hex_trap');
      else if (kind === 'image_trap') tpl = PACKET_POOL.find(p => p.type === 'image_trap');
      else if (kind === 'safe_armor') tpl = PACKET_POOL.find(p => p.armorHp === 2);
      if (tpl) spawnPacket(tpl, 165);
    });
  });

  document.getElementById('btn-dev-trigger-decree').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    if (!state.isShiftRunning) startShift(state.day, false);
    triggerMinisterDecree();
  });

  document.getElementById('btn-dev-unlock-rebel').addEventListener('click', () => {
    state.rebelContactUnlocked = true;
    state.stats.rebelSignalsSent = Math.max(2, state.stats.rebelSignalsSent);
    document.getElementById('modal-dev').classList.add('hidden');
    showToast('✊ 開發者設定：已解鎖反抗軍接頭頻段！');
  });

  document.getElementById('btn-dev-end-shift').addEventListener('click', () => {
    document.getElementById('modal-dev').classList.add('hidden');
    endShiftAndOpenNightShop();
  });

  document.querySelectorAll('[data-dev-ending]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.devEnding;
      document.getElementById('modal-dev').classList.add('hidden');
      enterDevNightBeforeEnding(key);
    });
  });
}

// ==================== 14. 事件綁定與初始化 ====================
const THEMES = ['', 'amber-theme', 'cyan-theme'];
let themeIdx = 0;
function cycleScreenTheme() {
  themeIdx = (themeIdx + 1) % THEMES.length;
  document.body.className = THEMES[themeIdx];
  const names = ['經典軍綠磷光', '復古琥珀磷光', '冷冽冰藍磷光'];
  playTone(620, 0.05);
  showToast(`🖥️ 螢幕磷光色調已切換為：【${names[themeIdx]}】`);
}

function openGuideModal(tabIdx = 0) {
  document.getElementById('modal-guide').classList.remove('hidden');
  const tabs = document.querySelectorAll('#guide-tabs-row button');
  tabs.forEach((b, i) => b.classList.toggle('crt-btn-solid', i === tabIdx));
  document.getElementById('guide-tab-body').innerHTML = GUIDE_CONTENT[tabIdx];
}

function bindAllEvents() {
  loadUnlockedEndings();

  document.getElementById('btn-toggle-mute-boot').addEventListener('click', toggleAudioMute);
  document.getElementById('btn-hud-mute').addEventListener('click', toggleAudioMute);
  document.getElementById('btn-dismiss-press').addEventListener('click', () => {
    document.getElementById('morning-press-overlay').classList.add('hidden');
    if (state.isShiftRunning && state.packets.length === 0) spawnPacket();
  });

  document.getElementById('btn-skip-boot').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-to-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));
  document.getElementById('btn-open-archive-boot').addEventListener('click', openArchiveModal);
  document.getElementById('btn-open-archive-ending').addEventListener('click', openArchiveModal);
  document.getElementById('btn-close-archive').addEventListener('click', () => {
    document.getElementById('modal-archive').classList.add('hidden');
  });

  // disabled legacy listener for btn-cutscene-prev
  false && document.getElementById('btn-cutscene-prev').addEventListener('click', () => {
    state.cutscene.act = Math.max(0, state.cutscene.act - 1);
    updateCutsceneUI();
  });
  // disabled legacy listener for btn-cutscene-next
  false && document.getElementById('btn-cutscene-next').addEventListener('click', () => {
    if (state.cutscene.act < 3) {
      state.cutscene.act++;
      updateCutsceneUI();
    } else {
      switchIntroStage('intro-stage-dossier');
    }
  });
  document.getElementById('btn-cutscene-pause').addEventListener('click', () => {
    state.cutscene.paused = !state.cutscene.paused;
    updateCutsceneUI();
  });
  document.getElementById('btn-cutscene-finish').addEventListener('click', () => switchIntroStage('intro-stage-dossier'));
  document.getElementById('btn-enter-lobby').addEventListener('click', () => switchIntroStage('intro-stage-lobby'));
  document.getElementById('btn-rewatch-cutscene').addEventListener('click', () => switchIntroStage('intro-stage-cutscene'));

  document.getElementById('btn-open-guide-lobby').addEventListener('click', () => openGuideModal(0));
  document.getElementById('btn-hud-guide').addEventListener('click', () => openGuideModal(0));
  document.getElementById('btn-close-guide').addEventListener('click', () => {
    document.getElementById('modal-guide').classList.add('hidden');
  });
  document.getElementById('btn-guide-start-tut').addEventListener('click', () => {
    document.getElementById('modal-guide').classList.add('hidden');
    startShift(1, true);
  });
  document.querySelectorAll('#guide-tabs-row button').forEach(btn => {
    btn.addEventListener('click', () => openGuideModal(parseInt(btn.dataset.tab, 10)));
  });

  document.getElementById('btn-toggle-theme-lobby').addEventListener('click', cycleScreenTheme);
  document.getElementById('btn-hud-theme').addEventListener('click', cycleScreenTheme);

  document.getElementById('btn-hud-highlight').addEventListener('click', () => {
    state.highlightKeywords = !state.highlightKeywords;
    state.packets.forEach(renderPacketCardContent);
    showToast(state.highlightKeywords ? '🖍️ 已開啟違禁詞高亮輔助！' : '🖍️ 已關閉違禁詞高亮。');
  });

  document.getElementById('btn-start-tut-lobby').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-hud-tutorial').addEventListener('click', () => startShift(1, true));
  document.getElementById('btn-exit-tutorial').addEventListener('click', () => {
    state.isTutorial = false;
    clearTutorialSpotlights();
    document.getElementById('tutorial-hud-banner').classList.add('hidden');
    startShift(1, false);
  });
  document.getElementById('btn-start-shift-1').addEventListener('click', () => startShift(1, false));

  document.getElementById('btn-stamp-inspect').addEventListener('click', handleInspectAction);
  document.getElementById('btn-stamp-rewrite').addEventListener('click', handleRewriteAction);
  document.getElementById('btn-stamp-arrest').addEventListener('click', handleArrestAction);
  document.getElementById('btn-stamp-purge').addEventListener('click', handlePurgeAction);
  document.getElementById('btn-bullet-time').addEventListener('click', triggerBulletTime);

  document.getElementById('btn-fixed-quick-allow').addEventListener('click', () => {
    if (state.selectedPacketId !== null) {
      fastAllowPacket(state.selectedPacketId);
    }
  });

  document.getElementById('btn-toggle-manual').addEventListener('click', () => {
    const drawer = document.getElementById('manual-drawer-content');
    const isHidden = drawer.classList.toggle('hidden');
    document.getElementById('btn-toggle-manual').textContent = isHidden ? '▲ 展開詳情' : '▼ 收合詳情';
  });

  document.getElementById('btn-accept-bribe').addEventListener('click', () => {
    const amount = BALANCE_CONFIG.shop.bribeBase + state.day * BALANCE_CONFIG.shop.bribePerDay;
    state.credits += amount;
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.shop.bribeHarmonyLoss);
    state.stats.bribeTaken = true;
    state.totalBribesTaken++;
    recordKeyDecision(`在深夜秘密收下了商會封口費 (+₡${amount})。`);
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playMechanicalStampSound(true);
    showToast(`💰 已收下秘密賄賂 +₡${amount}（和諧度 -${BALANCE_CONFIG.shop.bribeHarmonyLoss}%）`, 'warn');
    updateNightShopUI();
  });

  document.getElementById('btn-reject-bribe').addEventListener('click', () => {
    state.harmony = Math.min(100, state.harmony + BALANCE_CONFIG.shop.rejectBribeHarmonyGain);
    state.stats.bribeRejected = true;
    document.getElementById('btn-accept-bribe').disabled = true;
    document.getElementById('btn-reject-bribe').disabled = true;
    playTone(760, 0.08, 'triangle');
    showToast(`🛡️ 你嚴詞拒絕了賄賂（和諧度 +${BALANCE_CONFIG.shop.rejectBribeHarmonyGain}%）！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-coal').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.coalPrice;
    if (state.credits < price || state.family.coalBought) return;
    state.credits -= price;
    state.family.coalBought = true;
    state.family.momHealth = Math.min(100, state.family.momHealth + BALANCE_CONFIG.family.coalHeal);
    playTone(640, 0.08, 'triangle');
    showToast(`🔥 已購買暖氣煤塊，母親風濕健康度大幅回升 (+${BALANCE_CONFIG.family.coalHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meds').addEventListener('click', () => {
    const price = state.medsDiscountActive ? BALANCE_CONFIG.shop.medsDiscountPrice : BALANCE_CONFIG.shop.medsPrice;
    if (state.credits < price || state.family.medsBought) return;
    state.credits -= price;
    state.family.medsBought = true;
    state.medsDiscountActive = false;
    state.family.sisHealth = Math.min(100, state.family.sisHealth + BALANCE_CONFIG.family.medsHeal);
    playTone(680, 0.08, 'triangle');
    showToast(`💊 已購買進口氣喘噴霧，妹妹小語呼吸恢復平穩 (+${BALANCE_CONFIG.family.medsHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-buy-meat').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.meatPrice;
    if (state.credits < price || state.family.meatBought) return;
    state.credits -= price;
    state.family.meatBought = true;
    state.family.foodLevel = Math.min(100, state.family.foodLevel + BALANCE_CONFIG.family.meatHeal);
    playTone(620, 0.08, 'triangle');
    showToast(`🥫 已購買黑市肉罐頭，全家體力與營養回升 (+${BALANCE_CONFIG.family.meatHeal}%)！`);
    updateNightShopUI();
  });

  document.getElementById('btn-fund-rebellion').addEventListener('click', () => {
    const price = BALANCE_CONFIG.shop.rebelFundPrice;
    if (state.credits < price) {
      showToast(`⚠️ 聯邦幣不足 ₡${price}，無法完成物資調撥！`, 'danger');
      return;
    }
    state.credits -= price;
    state.stats.rebelFundedToday = true;
    state.stats.rebelSignalsSent += BALANCE_CONFIG.shop.rebelFundSignals;
    recordKeyDecision(`在深夜秘密通道出資 ₡${price} 資助地下反抗軍無線電與醫療物資（起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals}）。`);
    document.getElementById('rebel-signal-count').textContent = state.stats.rebelSignalsSent;
    const btn = document.getElementById('btn-fund-rebellion');
    btn.disabled = true;
    btn.textContent = '✊ 今夜物資已秘密送達工廠區 ✓';
    playTone(840, 0.1, 'triangle');
    showToast(`✊ 已暗中資助反抗軍！起義信號 +${BALANCE_CONFIG.shop.rebelFundSignals}（當前累計：${state.stats.rebelSignalsSent}）`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-neural').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgNeuralBase + state.upgrades.neural * BALANCE_CONFIG.shop.upgNeuralStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.neural++;
    playTone(760, 0.08, 'triangle');
    showToast(`🧠 神經情緒分析晶片已升級至 Lv.${state.upgrades.neural}！`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-cooling').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgCoolingBase + state.upgrades.cooling * BALANCE_CONFIG.shop.upgCoolingStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.cooling++;
    state.maxInk += 50;
    state.ink = state.maxInk;
    playTone(760, 0.08, 'triangle');
    showToast(`❄️ 超導算力冷卻槽已升級至 Lv.${state.upgrades.cooling}（算力上限 +50）！`);
    updateNightShopUI();
  });

  document.getElementById('btn-upg-overclock').addEventListener('click', () => {
    const cost = BALANCE_CONFIG.shop.upgOverclockBase + state.upgrades.overclock * BALANCE_CONFIG.shop.upgOverclockStep;
    if (state.credits < cost) return;
    state.credits -= cost;
    state.upgrades.overclock++;
    playTone(760, 0.08, 'triangle');
    showToast(`⚡ 超頻主頻降速模組已升級至 Lv.${state.upgrades.overclock}！`);
    updateNightShopUI();
  });

  document.getElementById('btn-next-day').addEventListener('click', () => proceedToNextDay());

  document.getElementById('btn-emergency-advance').addEventListener('click', () => {
    if (state.emergencyAdvanceUsedTonight) {
      showToast('⚠️ 今晚已申請過一次緊急預支，內務部財務處已凍結重複申領！', 'warn');
      return;
    }
    state.emergencyAdvanceUsedTonight = true;
    state.credits += BALANCE_CONFIG.shop.emergencyAdvanceCredits;
    state.harmony = Math.max(0, state.harmony - BALANCE_CONFIG.shop.emergencyAdvanceHarmonyLoss);
    recordKeyDecision('因無力支付國宅房租向真理部申請了緊急預支薪資。');
    playAlarmSound();
    showToast(`⚠️ 已向真理部緊急預支 +₡${BALANCE_CONFIG.shop.emergencyAdvanceCredits}（和諧度 -${BALANCE_CONFIG.shop.emergencyAdvanceHarmonyLoss}%）！`, 'warn');
    updateNightShopUI();
  });

  // 終局生物辨識前置儀式與 2.2 秒指紋長按事件綁定
  document.getElementById('btn-verdict-step1').addEventListener('click', () => {
    if (!state.verdict.active || state.verdict.step1Done) return;
    state.verdict.step1Done = true;
    const step1Btn = document.getElementById('btn-verdict-step1');
    const mainBtn = document.getElementById('btn-execute-final-verdict');
    step1Btn.disabled = true;
    document.getElementById('verdict-step1-main').textContent = '✔ 前置儀式已完成';
    mainBtn.disabled = false;
    document.getElementById('verdict-ritual-hint').textContent = '▼ 安全鎖已解除！請按住下方指紋感應器 2.2 秒完成生物辨識 ▼';
    triggerScreenShake();
    playMechanicalStampSound(true);
  });

  const bioBtn = document.getElementById('btn-execute-final-verdict');
  bioBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (bioBtn.setPointerCapture) {
      try { bioBtn.setPointerCapture(e.pointerId); } catch (_) {}
    }
    startBiometricHold();
  });
  bioBtn.addEventListener('pointerup', cancelBiometricHold);
  bioBtn.addEventListener('pointercancel', cancelBiometricHold);
  window.addEventListener('mouseup', cancelBiometricHold);
  window.addEventListener('touchend', cancelBiometricHold);

  // disabled legacy listener for btn-end-cinema-prev
  false && document.getElementById('btn-end-cinema-prev').addEventListener('click', () => {
    state.endingAnim.act = Math.max(0, state.endingAnim.act - 1);
    updateEndingCinemaUI();
  });
  // disabled legacy listener for btn-end-cinema-next
  false && document.getElementById('btn-end-cinema-next').addEventListener('click', () => {
    if (state.endingAnim.act < 2) {
      state.endingAnim.act++;
      updateEndingCinemaUI();
    } else {
      triggerEnding(state.endingAnim.key);
    }
  });
  document.getElementById('btn-end-cinema-finish').addEventListener('click', () => {
    triggerEnding(state.endingAnim.key);
  });
  document.getElementById('btn-rewatch-end-cinema').addEventListener('click', () => {
    openEndingCinema(state.endingAnim.key, state.endingAnim.fromArchive);
  });

  document.getElementById('btn-restart-game').addEventListener('click', resetGameStateAndReturnLobby);

  bindDevEvents();

  window.addEventListener('keydown', (e) => {
    if (state.verdict.active) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        if (!state.verdict.step1Done) {
          document.getElementById('btn-verdict-step1').click();
        } else {
          startBiometricHold();
        }
      }
      return;
    }
    if (!state.isShiftRunning) return;
    if (e.key === 'Tab' || e.key === 'ArrowDown') {
      e.preventDefault();
      cycleSelectNextPacket();
    } else if (e.key === '1') {
      handleInspectAction();
    } else if (e.key === '2') {
      handleRewriteAction();
    } else if (e.key === '3') {
      handleArrestAction();
    } else if (e.key === '4') {
      handlePurgeAction();
    } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
      if (state.selectedPacketId !== null) fastAllowPacket(state.selectedPacketId);
    } else if (e.code === 'Space') {
      e.preventDefault();
      triggerBulletTime();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (state.verdict.active && (e.key === 'Enter' || e.key === ' ')) {
      cancelBiometricHold();
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  bindAllEvents();
  startBootSequence();
  lastFrameTime = performance.now();
  mainLoopRaf = requestAnimationFrame(mainGameLoop);
});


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

  // 竄改通稿的心理獨白
  if (typeof executeRewriteWithMode === 'function') {
    const _v580OrigRewrite = executeRewriteWithMode;
    executeRewriteWithMode = function(mode) {
      _v580OrigRewrite(mode);
      if (mode === 'loyal') {
        setInnerMonologue('「我把他的血淚改寫成了讚美詩……對不起，但我妹妹需要那瓶噴霧。」');
      } else {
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
        if (!Array.isArray(state.dailyAuditPenalties)) state.dailyAuditPenalties = [];
        state.dailyAuditPenalties.push({
          reason: `違規放行民生／預警封包（${pkt.author}）即時扣薪`,
          amount: wageDeduction
        });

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
      type: 'safe',
      author: '國宅 404B 兒童終端測試',
      channel: '[社區教育內網]',
      text: '【語音轉文字測試】林小語同學今日完成冬季防寒常識測驗（得分 96 分），系統自動發送家長回執。',
      dossier: { name: '林小語', idCode: 'FAM-404B-02', occupation: '國宅 404B 住戶（審查員親屬）', status: '合規教育回執', note: '系統自動生成之學業回執。' }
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

  // 4. 補齊 5 大高階分支專屬像素過場動畫
  if (typeof renderEndingCinemaCanvas === 'function') {
    const _v710OrigRenderCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

      const key = state.endingAnim.key || 'winter_survivor';
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
      const perishCause = state._familyPerishedCause || 'both';

      const isTribunal = (key === 'harmony_zero' && Boolean(state._isTribunalLiquidation));
      const isBloodless14 = (key === 'rebellion_victory' && sig >= 14 && sig < 16);
      const isAtonement16 = (key === 'rebellion_victory' && sig >= 16);
      const isMomOnlyPerished = (key === 'family_perished' && perishCause === 'mom');
      const isSisOnlyPerished = (key === 'family_perished' && perishCause === 'sis');
      const isGhostAct2 = false;

      if (act === 3 || (!isTribunal && !isBloodless14 && !isAtonement16 && !isMomOnlyPerished && !isSisOnlyPerished && !isGhostAct2)) {
        return _v710OrigRenderCinema.apply(this, arguments);
      }

      const actTicks = (key === 'family_perished' || key === 'silent_watchman') ? 540 : 480;
      state.endingAnim.tick++;
      if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 3) {
        state.endingAnim.act++;
        state.endingAnim.staticBurst = 12;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }

      const t = state.endingAnim.tick;
      const curAct = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      if (curAct === 3) {
        state.endingAnim.tick--;
        return _v710OrigRenderCinema.apply(this, arguments);
      }

      const ctx = canvas.getContext('2d');
      const w = 320;
      const h = 190;
      ctx.save();
      ctx.scale(canvas.width / 320, canvas.height / 190);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);

      if (isTribunal) {
        if (curAct === 0) {
          ctx.fillStyle = '#12151e'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#242938'; ctx.fillRect(28, 30, 96, 110);
          ctx.fillStyle = '#e63946'; ctx.fillRect(142, 62, 34, 44);
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(146, 68, 26, 4);
          ctx.fillStyle = '#d90429'; ctx.fillRect(152, 86, 14, 12);
          ctx.fillStyle = '#457b9d'; ctx.fillRect(198, 86, 16, 42);
          ctx.fillStyle = '#e63946'; ctx.fillRect(198, 96, 16, 5);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(236, 92, 16, 36);
        } else if (curAct === 1) {
          ctx.fillStyle = '#0d1017'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3d251e'; ctx.fillRect(42, 48, 236, 28);
          ctx.fillStyle = '#e63946'; ctx.fillRect(138, 32, 44, 16);
          ctx.fillStyle = 'rgba(255, 243, 176, 0.16)';
          ctx.beginPath(); ctx.moveTo(160, 12); ctx.lineTo(118, 145); ctx.lineTo(202, 145); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(152, 102, 16, 38);
          ctx.fillStyle = '#457b9d'; ctx.fillRect(62, 112, 16, 32);
          ctx.fillStyle = '#adb5bd'; ctx.fillRect(54, 124, 8, 5);
        } else {
          ctx.fillStyle = '#090c12'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#ffb703'; ctx.fillRect(256, 26, 28, 18);
          ctx.fillStyle = '#1f242d'; ctx.fillRect(24, 44, 126, 98);
          ctx.fillStyle = '#1f242d'; ctx.fillRect(170, 44, 126, 98);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(78, 96, 16, 42);
          ctx.fillStyle = '#0b090a'; ctx.fillRect(216, 96, 16, 42);
          ctx.fillStyle = '#6c757d';
          for (let bx = 34; bx <= 142; bx += 14) ctx.fillRect(bx, 44, 3, 98);
          for (let bx = 180; bx <= 288; bx += 14) ctx.fillRect(bx, 44, 3, 98);
        }
      } else if (isBloodless14) {
        if (curAct === 0) {
          ctx.fillStyle = '#1b263b'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#cad2c5'; ctx.fillRect(0, 128, w, 62);
          ctx.fillStyle = '#2b303a'; ctx.fillRect(36, 36, 72, 92);
          ctx.fillStyle = '#415a77'; ctx.fillRect(142, 90, 16, 38);
          ctx.fillStyle = '#111'; ctx.fillRect(162, 123, 22, 4);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(188, 72, 16, 10);
        } else if (curAct === 1) {
          ctx.fillStyle = '#2b2d42'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#edf2f4'; ctx.fillRect(0, 128, w, 62);
          ctx.fillStyle = '#457b9d'; ctx.fillRect(126, 88, 16, 40);
          ctx.fillStyle = '#415a77'; ctx.fillRect(156, 88, 16, 40);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(142, 104, 14, 5);
          ctx.fillStyle = '#e63946'; ctx.fillRect(114, 58, 22, 14);
        } else {
          ctx.fillStyle = '#62b6cb'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#80b918'; ctx.fillRect(0, 128, w, 62);
          ctx.fillStyle = '#ffb703'; ctx.fillRect(256, 22, 18, 18);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(118, 88, 16, 40);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(138, 102, 14, 9);
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(164, 114, 18, 14);
          ctx.fillStyle = '#e63946'; ctx.fillRect(171, 117, 4, 8);
          ctx.fillRect(169, 119, 8, 4);
        }
      } else if (isAtonement16) {
        if (curAct === 0) {
          ctx.fillStyle = '#141824'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(92, 92, 16, 38);
          ctx.fillStyle = '#457b9d'; ctx.fillRect(176, 88, 16, 42);
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(158, 96, 14, 10);
        } else if (curAct === 1) {
          ctx.fillStyle = '#1d202f'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#4a2c2a'; ctx.fillRect(88, 106, 144, 24);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(148, 98, 22, 8);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(152, 74, 16, 32);
        } else {
          ctx.fillStyle = '#457b9d'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#8d99ae'; ctx.fillRect(0, 128, w, 62);
          ctx.fillStyle = '#2b2d42'; ctx.fillRect(198, 34, 8, 94);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(192, 54, 20, 12);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(166, 88, 16, 40);
          ctx.fillStyle = '#e76f51'; ctx.fillRect(156, 96, 10, 14);
        }
      } else if (isMomOnlyPerished) {
        if (curAct === 0) {
          ctx.fillStyle = '#0b1320'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3d2c24'; ctx.fillRect(96, 98, 128, 34);
          ctx.fillStyle = '#bc6c25'; ctx.fillRect(138, 84, 26, 14);
          ctx.fillStyle = '#e63946'; ctx.fillRect(168, 90, 12, 8);
        } else if (curAct === 1) {
          ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#374151'; ctx.fillRect(0, 128, w, 62);
          ctx.fillStyle = '#e07a5f'; ctx.fillRect(126, 88, 16, 40);
          ctx.fillStyle = '#f28482'; ctx.fillRect(152, 98, 13, 30);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(204, 88, 16, 40);
        } else {
          ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#1f2937'; ctx.fillRect(70, 96, 180, 34);
          ctx.fillStyle = '#062612'; ctx.fillRect(142, 68, 36, 26);
          ctx.fillStyle = '#3c4f3d'; ctx.fillRect(152, 86, 16, 34);
        }
      } else if (isSisOnlyPerished) {
        if (curAct === 0) {
          ctx.fillStyle = '#090f1c'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#3d2c24'; ctx.fillRect(88, 102, 144, 30);
          ctx.fillStyle = '#90e0ef'; ctx.fillRect(126, 94, 16, 8);
          ctx.fillStyle = '#d4a373'; ctx.fillRect(164, 90, 14, 12);
        } else if (curAct === 1) {
          ctx.fillStyle = '#0d1321'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#4a4e69'; ctx.fillRect(68, 104, 112, 26);
          ctx.fillStyle = '#f8f9fa'; ctx.fillRect(192, 88, 14, 10);
          ctx.fillStyle = '#6d597a'; ctx.fillRect(191, 98, 16, 32);
          ctx.fillStyle = '#caf0f8'; ctx.fillRect(172, 106, 8, 10);
        } else {
          ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#1f2937'; ctx.fillRect(70, 96, 180, 34);
          ctx.fillStyle = '#062612'; ctx.fillRect(142, 68, 36, 26);
          ctx.fillStyle = '#2b303a'; ctx.fillRect(152, 86, 16, 34);
        }
      } else if (isGhostAct2) {
        ctx.fillStyle = '#080e1a'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255, 209, 102, 0.14)'; ctx.fillRect(24, 30, 116, 96);
        ctx.strokeStyle = '#ffd166'; ctx.strokeRect(24, 30, 116, 96);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(64, 58, 36, 22);
        ctx.fillStyle = 'rgba(0, 245, 212, 0.14)'; ctx.fillRect(180, 30, 116, 96);
        ctx.strokeStyle = '#00f5d4'; ctx.strokeRect(180, 30, 116, 96);
        ctx.fillStyle = '#00f5d4';
        for (let wx = 190; wx < 286; wx += 8) {
          const wh = 8 + Math.abs(Math.sin(t * 0.12 + wx)) * 24;
          ctx.fillRect(wx, 78 - wh / 2, 4, wh);
        }
        ctx.fillStyle = '#1b263b'; ctx.fillRect(152, 84, 16, 46);
        ctx.fillStyle = '#00f5d4'; ctx.fillRect(158, 76, 4, 4);
      }

      ctx.restore();
      ctx.restore();
    };
  }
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
      px(2, 16, 24, 10, '#2b1d14');
      px(9, 18, 10, 8, '#140c08');
      px(11, 20 + (tick % 2), 6, 6 - (tick % 2), '#ff9f1c');
      px(12, 22, 4, 4, '#fff3b0');
      px(5, 8 + breathe, 5, 5, '#f1c27d');
      px(4, 7 + breathe, 7, 2, '#9ca3af');
      px(4, 13 + breathe, 7, 9, '#588157');
      px(17, 10 + breathe, 5, 5, '#f1c27d');
      px(16, 9 + breathe, 7, 3, '#3d2c2e');
      px(16, 15 + breathe, 7, 7, '#457b9d');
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
    if (!badge || !textEl || !btn) return;
    const used = Boolean(state._hearthInteractedTonight);
    badge.textContent = used ? '今晚已陪伴 (0/1)' : '今晚可陪伴 (1/1)';
    badge.style.color = used ? '#888' : 'var(--crt-primary)';
    textEl.textContent = getNightHearthDialogue(state.day || 1);
    btn.disabled = used;
    btn.textContent = used
      ? '✔ 今晚已陪伴家人夜話（明日算力上限 +5% 已就緒）'
      : '🕯️ 陪伴母親與小語夜話（獲得明日專注算力 +5% 士氣增益）';
  }

  if (typeof updateNightShopUI === 'function') {
    const _v810OrigNightUI = updateNightShopUI;
    updateNightShopUI = function() {
      _v810OrigNightUI.apply(this, arguments);
      refreshNightHearthUI();
    };
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest('#btn-hearth-interact')) {
      if (state._hearthInteractedTonight) return;
      state._hearthInteractedTonight = true;
      state._hearthBonusInk = (state._hearthBonusInk || 0) + 5;
      refreshNightHearthUI();
      if (typeof showToast === 'function') {
        showToast('🕯️ 404B 暖爐夜話完成：家人士氣提升，明日初始算力 +5%！');
      }
    }
  });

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
    return unlockedEnds.length >= 3 && fourArcsGood && sigOk && zeroInnocentArrest && familyHealthy;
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
        title: '結局 II-C：【寒夜永訣・白髮送黑】',
        body: '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸。一夜白髮的母親終日緊抱著小語的舊布偶枯坐窗前；而你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度。',
        stamp: '【白髮送黑】',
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


// =========================================================================
// v8.70 全量過場動畫統一調度引擎（徹底消除多層覆寫放錯與分鏡錯位）
// =========================================================================
(function initNeoAutoriaV850UnifiedCinema() {
  function resolveExactBranchId(baseKey) {
    const key = baseKey || state.endingAnim.key || 'winter_survivor';
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const perishCause = state._familyPerishedCause || 'both';
    const subReb = state._rebellionSubBranch ||
      ((state.totalArrestedAllDays || 0) === 0 && sig >= 12 ? 'bloodless' :
       ((state.totalArrestedAllDays || 0) >= 2 && sig >= 14 ? 'redemption' : 'standard'));

    if (key === 'tribunal_liquidation' || (key === 'harmony_zero' && state._isTribunalLiquidation)) {
      return 'tribunal_liquidation';
    }
    if (key === 'family_perished_mom' || (key === 'family_perished' && perishCause === 'mom')) {
      return 'family_perished_mom';
    }
    if (key === 'family_perished_sis' || (key === 'family_perished' && perishCause === 'sis')) {
      return 'family_perished_sis';
    }
    if (key === 'rebellion_bloodless' || (key === 'rebellion_victory' && subReb === 'bloodless')) {
      return 'rebellion_bloodless';
    }
    if (key === 'rebellion_redemption' || (key === 'rebellion_victory' && subReb === 'redemption')) {
      return 'rebellion_redemption';
    }
    return key;
  }

  const BRANCH_CINEMA_META = {
    tribunal_liquidation: {
      actTitles: ['第一幕：404 檔案櫃的紅印存根', '第二幕：革命特別法庭公審', '第三幕：開往北境苦役營的風雪'],
      captions: [
        '起義軍攻入監視塔後，在 404 號檔案櫃深處翻出你親筆蓋印的無辜者紅色逮捕令存根。',
        '革命特別法庭燈光冷冽，面對昔日被你送進看守所的市民證詞，法庭當庭宣判剝奪赦免資格。',
        '鐵窗外大雪紛飛，你被戴上重鐐押往北境苦役營服刑贖罪，回望逐漸遠去的監視塔剪影。'
      ],
      theEnd: { bg: '#0d0b14', accent: '#c77dff', textCol: '#f3e8ff', sub: 'CASE #NA-404-771 // TRIBUNAL LIQUIDATION', stamp: 'DISGRACED' }
    },
    family_perished_mom: {
      actTitles: ['第一幕：留給妹妹的最後一塊煤', '第二幕：城西雪塚前的白花', '第三幕：404B 的藥碗與紅圍巾'],
      captions: [
        '母親把最後一塊無煙煤與配給黑麵包全留給了小語，自己卻在零下二十度的寒夜裡衰竭離世。',
        '你在城西雪塚前放下一朵小白花，強忍悲痛將母親那條未織完的紅圍巾親手系在妹妹頸間。',
        '白天你戴上冷酷面具準時上工，深夜回到 404B 守著爐火與王大姐送來的熱粥，替小語一口口熬藥。'
      ],
      theEnd: { bg: '#0a1420', accent: '#48cae4', textCol: '#e0fbfc', sub: 'RESIDENCE 404B // SOLE GUARDIAN', stamp: 'ENDURED' }
    },
    family_perished_sis: {
      actTitles: ['第一幕：停止起伏的呼吸', '第二幕：窗台上的舊布偶與塗鴉本', '第三幕：冰封的 404 號黑衣審查員'],
      captions: [
        '斷藥的寒夜裡，小語沒能熬過急性氣喘發作，在母親懷裡慢慢停止了微弱的呼吸。',
        '一夜白髮的母親終日抱著褪色小熊枯坐窗前，桌上是小語還沒畫完的金色太陽塗鴉本。',
        '你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度，成為全塔最冷酷的齒輪。'
      ],
      theEnd: { bg: '#0b0e14', accent: '#94a3b8', textCol: '#cbd5e1', sub: 'RESIDENCE 404B // FROZEN HEART', stamp: 'SILENCED' }
    },
    rebellion_bloodless: {
      actTitles: ['第一幕：雪地上的整齊步槍', '第二幕：篝火旁的熱茶與《晨星報》', '第三幕：無高牆的朝陽大道'],
      captions: [
        '零誤捕的七天執勤凝聚了全城民心，守衛監視塔的年輕士兵在歌聲感召下主動將步槍整齊放上雪地。',
        '中央廣場沒有留下一枚彈殼，士兵與市民圍坐在篝火旁交換熱茶與剛印好的《晨星報》復刊號外。',
        '《零流血的黎明》頭版傳遍全城，母親與小語摘下腳鐐與厚圍巾，在無高牆的陽光大道上並肩漫步。'
      ],
      theEnd: { bg: '#072227', accent: '#00f5d4', textCol: '#ccfbf1', sub: 'THE MORNING STAR // BLOODLESS DAWN', stamp: 'PEACEFUL DAWN' }
    },
    rebellion_redemption: {
      actTitles: ['第一幕：冒著電弧拉斷主電閘', '第二幕：背起工具箱坦承罪責', '第三幕：高牆廢墟上的白樺樹苗'],
      captions: [
        '特警破門前一秒，你冒著高壓電火花親手拉斷監視塔中樞電源閘門，雙手掌心留下焦黑灼痕。',
        '光復後你主動放棄一切榮譽頭銜，背起修理工具箱走向工人糾察隊，請求以基層勞動洗刷前罪。',
        '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，靜靜守護這座重生的城市。'
      ],
      theEnd: { bg: '#1c120c', accent: '#f4a261', textCol: '#ffedd5', sub: 'SECTOR 01 REBUILD // ATONEMENT', stamp: 'REDEEMED' }
    }
  };

  if (typeof FINAL_EVE_PRESETS !== 'undefined') {
    FINAL_EVE_PRESETS.tribunal_liquidation = {
      title: '⚖️ 第七日午夜 23:58 // 赤紅搜捕探照燈與檔案櫃警訊',
      desc: '外圍傳來起義軍攻破外牆的號角，但你抽屜裡那疊無辜者逮捕存根正散發著不安的寒意……',
      windowMood: 'siren',
      note: '⚠️ 警笛與探照燈交錯掃過 404B 窗櫺，雙重背叛的清算時刻即將到來。'
    };
    FINAL_EVE_PRESETS.rebellion_bloodless = {
      title: '🕊️ 第七日午夜 23:58 // 全城熄火・和平燭光串聯',
      desc: '七天零誤捕讓整座城市對你報以絕對信任，各區街角正點亮和平燭光等待午夜廣播。',
      windowMood: 'broadcast_spark',
      note: '🕊️ 寒夜中沒有槍聲，只有遠處傳來市民低聲合唱的《晨星小夜曲》。'
    };
    FINAL_EVE_PRESETS.rebellion_redemption = {
      title: '⚡ 第七日午夜 23:58 // 404 機房高壓覆寫閘門就緒',
      desc: '你已切斷大半監控頻段，只要在午夜前拉下右側紅銅高壓主電閘，便能以戴罪之身癱瘓整座監視塔！',
      windowMood: 'rebellion_fire',
      note: '⚡ 機箱右側紅銅閘門正發出低頻蜂鳴，電弧微光照亮你緊握把手的雙手。'
    };
    FINAL_EVE_PRESETS.family_perished_mom = {
      title: '🕯️ 第七日午夜 23:58 // 404B 孤燈守夜',
      desc: '母親留下的紅圍巾靜靜疊在床頭，爐火旁的小語在藥效下沉沉睡去，窗外大雪無聲飄落。',
      windowMood: 'cold_snow',
      note: '🧣 為了守住妹妹最後一絲體溫，你必須撐過今晚的最終考驗。'
    };
    FINAL_EVE_PRESETS.family_perished_sis = {
      title: '🖤 第七日午夜 23:58 // 冰封的 404 終端',
      desc: '窗台上的舊布偶一動不動，母親枯坐在陰影裡，你的心已隨那個寒夜徹底化為鋼鐵。',
      windowMood: 'cold_snow',
      note: '❄️ 零下二十度的寒氣滲入骨髓，再也沒有任何事能動搖你的冷酷。'
    };
  }

  // DEV 面板支援 II-B（母親獨逝）與 II-C（小語獨逝）模擬測試
  if (typeof enterDevNightBeforeEnding === 'function') {
    const _v850OrigDevEnter = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(endingKey) {
      if (endingKey === 'family_perished_mom') {
        state._familyPerishedCause = 'mom';
        _v850OrigDevEnter.call(this, 'family_perished');
        state.family.momHealth = 0;
        state.family.sisHealth = 46;
        state.harmony = 62;
        state.credits = 55;
        state.decisionLog = [
          '第 2 日：煤炭與配給糧緊缺，母親暗中把最後一塊無煙煤與熱粥全讓給了小語。',
          '第 5 日：風雪夜體溫驟降，母親因舊疾併發力竭離世，枕邊留下半條未織完的紅圍巾。',
          '第 7 日：你強忍悲痛準時上工賺取藥費，深夜守在 404B 爐火旁獨自撫養妹妹小語。'
        ];
        if (state._devSimulatedSnapshot) {
          state._devSimulatedSnapshot.endingKey = 'family_perished';
          state._devSimulatedSnapshot.momHealth = 0;
          state._devSimulatedSnapshot.sisHealth = 46;
          state._devSimulatedSnapshot.decisionLog = [...state.decisionLog];
        }
        return;
      }
      if (endingKey === 'family_perished_sis') {
        state._familyPerishedCause = 'sis';
        _v850OrigDevEnter.call(this, 'family_perished');
        state.family.momHealth = 54;
        state.family.sisHealth = 0;
        state.harmony = 78;
        state.credits = 65;
        state.decisionLog = [
          '第 3 日：氣喘吸入劑斷供，小語在寒夜裡呼吸急促，高燒遲遲未退。',
          '第 6 日：熬不到清晨配給站開門，小語在母親懷裡慢慢停止了微弱的呼吸。',
          '第 7 日：母親一夜白髮抱著舊布偶枯坐窗前，你披上黑大衣回到 404 號終端化為無情齒輪。'
        ];
        if (state._devSimulatedSnapshot) {
          state._devSimulatedSnapshot.endingKey = 'family_perished';
          state._devSimulatedSnapshot.momHealth = 54;
          state._devSimulatedSnapshot.sisHealth = 0;
          state._devSimulatedSnapshot.decisionLog = [...state.decisionLog];
        }
        return;
      }
      if (endingKey === 'family_perished') {
        state._familyPerishedCause = 'both';
      }
      return _v850OrigDevEnter.apply(this, arguments);
    };
  }

  // 確保高階分支的 4 幕標題與字幕在進入過場及切換上下幕時始終匹配
  if (typeof openEndingCinema === 'function') {
    const _v850OrigOpenCinema = openEndingCinema;
    openEndingCinema = function(rawKey, fromArchive = false) {
      let baseKey = rawKey;
      if (rawKey === 'tribunal_liquidation') {
        state._isTribunalLiquidation = true;
        baseKey = 'harmony_zero';
      } else if (rawKey === 'family_perished_mom') {
        state._familyPerishedCause = 'mom';
        baseKey = 'family_perished';
      } else if (rawKey === 'family_perished_sis') {
        state._familyPerishedCause = 'sis';
        baseKey = 'family_perished';
      } else if (rawKey === 'rebellion_bloodless') {
        state._rebellionSubBranch = 'bloodless';
        baseKey = 'rebellion_victory';
      } else if (rawKey === 'rebellion_redemption') {
        state._rebellionSubBranch = 'redemption';
        baseKey = 'rebellion_victory';
      } else if (fromArchive) {
        if (rawKey === 'harmony_zero') state._isTribunalLiquidation = false;
        if (rawKey === 'family_perished') state._familyPerishedCause = 'both';
        if (rawKey === 'rebellion_victory') state._rebellionSubBranch = 'standard';
      }

      _v850OrigOpenCinema.call(this, baseKey, fromArchive);

      const branchId = resolveExactBranchId(rawKey);
      const bMeta = BRANCH_CINEMA_META[branchId];
      if (bMeta) {
        state.endingAnim.titles = bMeta.actTitles;
        state.endingAnim.captions = bMeta.captions;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }
    };
  }

  if (typeof updateEndingCinemaUI === 'function') {
    const _v850OrigUpdateCinemaUI = updateEndingCinemaUI;
    updateEndingCinemaUI = function() {
      _v850OrigUpdateCinemaUI.apply(this, arguments);
      const branchId = resolveExactBranchId(state.endingAnim.key);
      const bMeta = BRANCH_CINEMA_META[branchId];
      if (!bMeta) return;
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const titleEl = document.getElementById('end-cinema-title');
      const subEl = document.getElementById('end-cinema-subtitle');
      if (act < 3) {
        if (titleEl) titleEl.textContent = bMeta.actTitles[act] || '';
        if (subEl && typeof runTypewriter === 'function') runTypewriter(subEl, bMeta.captions[act] || '', 'ending');
      } else {
        if (subEl && typeof runTypewriter === 'function') {
          runTypewriter(subEl, `${bMeta.theEnd.sub} ｜ 點擊「查看終局檔案」閱覽完整因果紀錄。`, 'ending');
        }
      }
    };
  }

  // 統一接管易錯分支與重繪場景的 4 幕像素過場
  if (typeof renderEndingCinemaCanvas === 'function') {
    const _v850PrevCinema = renderEndingCinemaCanvas;
    renderEndingCinemaCanvas = function() {
      const canvas = document.getElementById('ending-cinema-canvas');
      if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

      const branchId = resolveExactBranchId(state.endingAnim.key);
      const managedBranches = [
        'tribunal_liquidation',
        'family_perished_mom',
        'family_perished_sis',
        'rebellion_bloodless',
        'rebellion_redemption',
        'southern_post'
      ];

      if (!managedBranches.includes(branchId)) {
        return _v850PrevCinema.apply(this, arguments);
      }

      const devModal = document.getElementById('modal-dev');
      if ((devModal && !devModal.classList.contains('hidden')) || state.devTimeScale === 0) {
        return;
      }

      const actTicks = branchId.startsWith('family_perished') ? 540 : 480;
      state.endingAnim.tick++;
      if (state.endingAnim.tick % actTicks === 0 && state.endingAnim.act < 3) {
        state.endingAnim.act++;
        state.endingAnim.staticBurst = 12;
        if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
      }

      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      const t = state.endingAnim.tick;
      const localT = t % actTicks;
      const ctx = canvas.getContext('2d');

      ctx.save();
      const camZoom = act < 3 ? (1 + (localT / actTicks) * 0.03) : 1;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale((canvas.width / 320) * camZoom, (canvas.height / 190) * camZoom);
      ctx.translate(-160, -95);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 320, 190);

      const sky = (bands) => {
        const bh = Math.ceil(190 / bands.length);
        bands.forEach((c, idx) => { ctx.fillStyle = c; ctx.fillRect(0, idx * bh, 320, bh + 1); });
      };
      const box = (x, y, w, h, fill, border = '#0b0e14') => {
        ctx.fillStyle = border; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
        ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      };
      const actor = (x, y, hair, coat, scarf = null, facing = 1, crouch = false) => {
        const bob = crouch ? 4 : (Math.floor(t / 45) % 2);
        const hOff = crouch ? 5 : 0;
        ctx.fillStyle = '#090c10'; ctx.fillRect(x, y - 34 + bob + hOff, 14, 34 - bob - hOff);
        ctx.fillStyle = hair; ctx.fillRect(x + 1, y - 33 + bob + hOff, 12, 4);
        ctx.fillStyle = '#e8b882'; ctx.fillRect(x + 2, y - 29 + bob + hOff, 10, 7);
        ctx.fillStyle = '#111827'; ctx.fillRect(facing >= 0 ? x + 8 : x + 3, y - 27 + bob + hOff, 2, 2);
        ctx.fillStyle = coat; ctx.fillRect(x + 1, y - 22 + bob + hOff, 12, 14 - hOff);
        if (scarf) {
          ctx.fillStyle = scarf; ctx.fillRect(x + 1, y - 22 + bob + hOff, 12, 3);
        }
        ctx.fillStyle = '#1b263b';
        ctx.fillRect(x + 2, y - 8, 4, 8);
        ctx.fillRect(x + 8, y - 8, 4, 8);
      };
      const snow = (cnt, col = '#ffffff', vx = -0.8, vy = 0.85, maxY = 138) => {
        ctx.fillStyle = col;
        for (let i = 0; i < cnt; i++) {
          const px = ((i * 53 + t * vx + Math.sin(t * 0.03 + i) * 5) % 320 + 320) % 320;
          const py = ((i * 37 + t * vy) % maxY + maxY) % maxY;
          ctx.fillRect(px, py, 1, 1);
        }
      };

      if (branchId === 'rebellion_bloodless') {
        if (act === 0) {
          sky(['#1e293b', '#334155', '#64748b']);
          box(0, 136, 320, 54, '#e2e8f0');
          box(24, 42, 74, 94, '#1e293b');
          actor(112, 136, '#415a77', '#2b4c7e', null, 1);
          actor(188, 136, '#1f2421', '#334155', null, -1);
          for (let rx = 138; rx <= 166; rx += 14) {
            ctx.fillStyle = '#475569'; ctx.fillRect(rx, 132, 11, 3);
            ctx.fillStyle = '#78350f'; ctx.fillRect(rx + 2, 133, 4, 3);
          }
          snow(30, '#f8fafc', -0.5, 0.6, 136);
        } else if (act === 1) {
          sky(['#1e1b4b', '#312e81', '#4338ca']);
          box(0, 136, 320, 54, '#cbd5e1');
          box(148, 128, 24, 8, '#78350f');
          ctx.fillStyle = '#f97316'; ctx.fillRect(153, 118 - (t % 4), 14, 10);
          ctx.fillStyle = '#fde047'; ctx.fillRect(156, 121 - (t % 3), 8, 7);
          actor(114, 136, '#415a77', '#2b4c7e', '#dc2626', 1);
          actor(186, 136, '#1f2421', '#334155', null, -1);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(130, 116, 10, 8);
        } else if (act === 2) {
          sky(['#38bdf8', '#7dd3fc', '#bae6fd']);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(258, 28, 16, 0, Math.PI * 2); ctx.fill();
          box(0, 134, 320, 56, '#65a30d');
          actor(118, 134, '#2b2d42', '#3c4f3d', null, 1);
          actor(152, 134, '#9ca3af', '#588157', null, 1);
          actor(180, 134, '#3d2c2e', '#457b9d', '#e63946', 1);
        } else {
          sky(['#072227', '#0e3a42']);
          box(76, 26, 168, 138, '#fef9c3', '#00f5d4');
          ctx.fillStyle = '#0d9488'; ctx.fillRect(90, 38, 140, 16);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(90, 62, 140, 8);
          ctx.fillStyle = '#f59e0b'; ctx.fillRect(90, 78, 62, 68);
          ctx.fillStyle = '#475569';
          for (let ly = 80; ly <= 136; ly += 14) ctx.fillRect(160, ly, 70, 6);
        }
      } else if (branchId === 'rebellion_redemption') {
        if (act === 0) {
          sky(['#090d16', '#111827', '#1f2937']);
          box(0, 138, 320, 52, '#111827');
          box(188, 52, 64, 86, '#334155', '#000');
          ctx.fillStyle = '#dc2626'; ctx.fillRect(212, 86, 16, 6);
          ctx.fillStyle = (t % 6 < 3) ? '#38bdf8' : '#fde047';
          ctx.fillRect(204 + (t % 12), 78, 4, 4);
          ctx.fillRect(228 - (t % 10), 94, 4, 4);
          actor(156, 138, '#2b2d42', '#3c4f3d', null, 1);
        } else if (act === 1) {
          sky(['#1e293b', '#334155', '#475569']);
          box(0, 136, 320, 54, '#cbd5e1');
          actor(112, 136, '#415a77', '#2b4c7e', '#dc2626', 1);
          actor(142, 136, '#5c4033', '#6d597a', '#dc2626', 1);
          actor(192, 136, '#2b2d42', '#3c4f3d', null, -1);
          box(176, 126, 12, 10, '#d97706');
        } else if (act === 2) {
          sky(['#60a5fa', '#93c5fd', '#dbeafe']);
          box(0, 134, 320, 56, '#78716c');
          box(34, 108, 56, 26, '#57534e');
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(148, 96, 3, 38);
          ctx.fillStyle = '#4ade80'; ctx.fillRect(140, 86, 19, 14);
          actor(116, 134, '#2b2d42', '#3c4f3d', null, 1);
          actor(174, 134, '#9ca3af', '#588157', null, -1);
          actor(200, 134, '#3d2c2e', '#457b9d', '#e63946', -1);
        } else {
          sky(['#fb923c', '#fdba74', '#fed7aa']);
          box(0, 124, 320, 66, '#57534e');
          box(64, 58, 66, 66, '#78716c');
          ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(97, 86, 13, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(206, 78, 4, 46);
          ctx.fillStyle = '#22c55e'; ctx.fillRect(194, 66, 28, 18);
        }
      } else if (branchId === 'southern_post') {
        if (act === 0) {
          sky(['#0a101d', '#141e30', '#1e2c44']);
          box(14, 30, 92, 104, '#1e293b');
          box(0, 134, 320, 56, '#cbd5e1');
          actor(108, 134, '#5c4033', '#6d597a', null, 1);
          actor(144, 134, '#2b2d42', '#3c4f3d', null, -1);
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(128, 108, 12, 7);
          snow(38);
        } else if (act === 1) {
          box(0, 0, 320, 190, '#3f2e21');
          box(36, 28, 108, 68, '#bae6fd', '#1c1917');
          box(176, 28, 108, 68, '#bae6fd', '#1c1917');
          const scroll = (t * 1.4) % 108;
          ctx.fillStyle = '#65a30d';
          ctx.fillRect(36, 74, 108, 22);
          ctx.fillRect(176, 74, 108, 22);
          ctx.fillStyle = '#15803d';
          ctx.fillRect(36 + ((108 - scroll) % 96), 66, 10, 12);
          ctx.fillRect(176 + ((108 - scroll) % 96), 66, 10, 12);
          box(0, 132, 320, 58, '#78350f');
          actor(96, 132, '#2b2d42', '#3c4f3d', null, 1);
          ctx.fillStyle = '#fef9c3'; ctx.fillRect(111, 108, 10, 8);
          actor(204, 132, '#9ca3af', '#588157', null, -1);
          actor(232, 132, '#3d2c2e', '#457b9d', '#e63946', -1);
        } else if (act === 2) {
          box(0, 0, 320, 190, '#9a3412');
          box(188, 28, 104, 68, '#bae6fd', '#451a03');
          ctx.fillStyle = '#65a30d'; ctx.fillRect(188, 76, 104, 20);
          actor(234, 96, '#9ca3af', '#588157', null, -1);
          box(0, 134, 320, 56, '#78350f');
          box(64, 104, 112, 30, '#b45309');
          actor(92, 104, '#2b2d42', '#15803d', null, 1);
          ctx.fillStyle = '#22c55e'; ctx.fillRect(116, 100, 10, 4);
          actor(146, 134, '#cbd5e1', '#78350f', null, -1);
        } else {
          sky(['#112118', '#183324']);
          box(68, 26, 184, 138, '#fefae0', '#7dff9b');
          ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(160, 92, 34, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#15803d'; ctx.fillRect(136, 88, 48, 8);
        }
      } else if (branchId === 'tribunal_liquidation') {
        if (act === 0) {
          sky(['#11131a', '#1c202b', '#282e3d']);
          box(22, 26, 98, 112, '#1e293b');
          box(138, 54, 42, 52, '#991b1b', '#f8fafc');
          ctx.fillStyle = '#ef4444'; ctx.fillRect(150, 84, 18, 14);
          box(0, 138, 320, 52, '#0f172a');
          actor(194, 138, '#334155', '#334155', '#dc2626', 1);
          actor(234, 138, '#2b2d42', '#3c4f3d', null, -1);
        } else if (act === 1) {
          sky(['#0b0d12', '#151922', '#202634']);
          box(0, 138, 320, 52, '#1e293b');
          box(98, 92, 124, 24, '#451a03');
          actor(116, 92, '#475569', '#1e293b', '#dc2626', 1);
          actor(152, 92, '#415a77', '#2b4c7e', null, 1);
          actor(188, 92, '#334155', '#334155', '#dc2626', -1);
          actor(152, 138, '#2b2d42', '#3c4f3d', null, 1);
        } else if (act === 2) {
          sky(['#06080c', '#0e131c', '#18202e']);
          box(0, 138, 320, 52, '#cbd5e1');
          box(190, 74, 112, 64, '#1e293b');
          actor(132, 138, '#2b2d42', '#3c4f3d', null, 1);
          actor(162, 138, '#334155', '#334155', '#dc2626', 1);
          snow(42);
        } else {
          sky(['#0d0b14', '#1a1426']);
          box(46, 28, 228, 126, '#241b35', '#c77dff');
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(68, 44, 184, 10);
          ctx.fillStyle = '#e63946'; ctx.fillRect(68, 64, 92, 6);
          ctx.fillStyle = '#ffd166'; ctx.fillRect(112, 104, 42, 6); ctx.fillRect(162, 108, 38, 6);
        }
      } else if (branchId === 'family_perished_mom' || branchId === 'family_perished_sis') {
        const isMom = (branchId === 'family_perished_mom');
        if (act === 0) {
          sky(['#090d16', '#141c2b', '#1f293d']);
          box(0, 136, 320, 54, '#1e1b18');
          box(188, 106, 94, 30, '#334155');
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(194, 102, 82, 5);
          if (isMom) {
            actor(136, 136, '#2b2d42', '#3c4f3d', null, 1);
            actor(162, 136, '#3d2c2e', '#457b9d', '#e63946', 1);
          } else {
            actor(136, 136, '#e2e8f0', '#588157', null, 1, true);
            actor(162, 136, '#2b2d42', '#3c4f3d', null, 1);
          }
        } else if (act === 1) {
          sky(['#0b111e', '#162033', '#23304a']);
          if (isMom) {
            box(0, 136, 320, 54, '#cbd5e1');
            box(118, 114, 24, 22, '#475569');
            actor(148, 136, '#2b2d42', '#3c4f3d', null, -1, true);
            ctx.fillStyle = '#52b788'; ctx.fillRect(138, 128, 2, 6);
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(137, 125, 4, 3);
            snow(40);
          } else {
            box(0, 136, 320, 54, '#1e1b18');
            box(64, 34, 96, 68, '#0f172a', '#475569');
            actor(112, 136, '#e2e8f0', '#588157', null, -1, true);
            box(164, 112, 72, 24, '#5c4033');
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(178, 106, 20, 6);
            ctx.fillStyle = '#b45309'; ctx.fillRect(208, 102, 10, 10);
          }
        } else if (act === 2) {
          sky(['#0c1424', '#18243c', '#263656']);
          box(0, 136, 320, 54, '#334155');
          if (isMom) {
            actor(118, 136, '#5c4033', '#6d597a', null, 1);
            actor(154, 136, '#2b2d42', '#3c4f3d', null, -1);
            actor(182, 136, '#3d2c2e', '#457b9d', '#e63946', -1);
          } else {
            box(108, 96, 104, 40, '#1e293b');
            ctx.fillStyle = '#062612'; ctx.fillRect(138, 68, 44, 28);
            ctx.fillStyle = '#4ade80'; ctx.fillRect(144, 76, 32, 2);
            actor(153, 136, '#2b2d42', '#0b090a', null, 1);
          }
        } else {
          if (isMom) {
            sky(['#0a1420', '#132438']);
            box(64, 24, 192, 112, '#1e293b', '#48cae4');
            box(48, 136, 224, 16, '#334155');
            ctx.fillStyle = '#e63946'; ctx.fillRect(88, 124, 56, 12);
            ctx.fillStyle = '#52b788'; ctx.fillRect(198, 112, 3, 24);
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(194, 106, 11, 8);
          } else {
            sky(['#0b0e14', '#161b26']);
            box(52, 118, 216, 36, '#27272a', '#94a3b8');
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(84, 94, 68, 24);
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(108, 100, 14, 12);
            ctx.fillStyle = '#b45309'; ctx.fillRect(184, 86, 26, 32);
          }
        }
      }

      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let sy = 0; sy < 190; sy += 2) ctx.fillRect(0, sy, 320, 1);
      ctx.fillStyle = '#050806';
      ctx.fillRect(0, 0, 320, 14);
      ctx.fillRect(0, 176, 320, 14);
      ctx.restore();
    };
  }
})();


// =========================================================================
// v8.70 單一真實來源（Single Source of Truth）結局路由、狀態淨化與管線收斂引擎
// =========================================================================
(function initNeoAutoriaV860CleanCore() {
  // 1. 統一重置所有跨局與 DEV 暫存旗標（杜絕前一次預覽或上一局狀態污染新局）
  function resetAllTransientBranchFlags() {
    state.devLockedEndingKey = null;
    state._devSimulatedSnapshot = null;
    state._isTribunalLiquidation = false;
    state._familyPerishedCause = 'both';
    state._rebellionSubBranch = 'standard';
    state._boughtRebelSignalNight = false;
    state._excessRebelBonusApplied = false;
    state._v680BloodlessRewarded = false;
  }

  // 2. 單一結局路由正規化器：任何入口均由此得出唯一 { baseKey, branchId }
  function normalizeEndingRoute(rawKey) {
    const key = rawKey || state.devLockedEndingKey || (state.endingAnim && state.endingAnim.key) || 'winter_survivor';
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const arrestedRebels = state.arrestedRebelCount || 0;
    const arrestedTotal = state.totalArrestedAllDays || 0;
    const perishCause = state._familyPerishedCause || 'both';

    if (key === 'tribunal_liquidation' || (key === 'harmony_zero' && state._isTribunalLiquidation)) {
      return { baseKey: 'harmony_zero', branchId: 'tribunal_liquidation' };
    }
    if (key === 'family_perished_mom' || (key === 'family_perished' && perishCause === 'mom')) {
      return { baseKey: 'family_perished', branchId: 'family_perished_mom' };
    }
    if (key === 'family_perished_sis' || (key === 'family_perished' && perishCause === 'sis')) {
      return { baseKey: 'family_perished', branchId: 'family_perished_sis' };
    }
    if (key === 'rebellion_bloodless') {
      return { baseKey: 'rebellion_victory', branchId: 'rebellion_bloodless' };
    }
    if (key === 'rebellion_redemption') {
      return { baseKey: 'rebellion_victory', branchId: 'rebellion_redemption' };
    }
    if (key === 'rebellion_victory') {
      const sub = (state._rebellionSubBranch && state._rebellionSubBranch !== 'standard')
        ? state._rebellionSubBranch
        : (arrestedRebels === 0 && arrestedTotal === 0 && sig >= 12 ? 'bloodless'
          : ((arrestedRebels >= 1 || arrestedTotal >= 2) && sig >= 14 ? 'redemption' : 'standard'));
      if (sub === 'bloodless') return { baseKey: 'rebellion_victory', branchId: 'rebellion_bloodless' };
      if (sub === 'redemption') return { baseKey: 'rebellion_victory', branchId: 'rebellion_redemption' };
    }
    return { baseKey: key, branchId: key };
  }

  // 3. 接管返回大廳重置：確保動態分支旗標一併清空
  if (typeof resetGameStateAndReturnLobby === 'function') {
    const _v860OrigResetLobby = resetGameStateAndReturnLobby;
    resetGameStateAndReturnLobby = function() {
      resetAllTransientBranchFlags();
      return _v860OrigResetLobby.apply(this, arguments);
    };
  }

  // 4. 統一收斂 resolveDay7EndingKey：優先尊重 devLockedEndingKey，避免中途退化為風雪餘生
  resolveDay7EndingKey = function() {
    if (state.devLockedEndingKey) {
      return normalizeEndingRoute(state.devLockedEndingKey).baseKey;
    }
    if (state.family.momHealth <= 0 || state.family.sisHealth <= 0 || state.family.foodLevel <= 0) {
      const momDead = state.family.momHealth <= 0;
      const sisDead = state.family.sisHealth <= 0;
      state._familyPerishedCause = (momDead && !sisDead) ? 'mom' : ((sisDead && !momDead) ? 'sis' : 'both');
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

    if ((state._laoZhouHelped || 0) >= 2 && sig >= 4 && (state.arrestedRebelCount || 0) === 0) {
      return 'border_ferryman';
    }
    if (state.moralAllowedCount >= 3 && (state.arrestedRebelCount || 0) === 0 && state.harmony >= 55) {
      return 'southern_post';
    }

    return 'winter_survivor';
  };

  // 5. 修復 proceedToNextDay：鎖定預覽期間保留 devLockedEndingKey 直至終局檔案渲染完成
  const _v860PrevProceed = proceedToNextDay;
  proceedToNextDay = function() {
    if (state.devLockedEndingKey) {
      const route = normalizeEndingRoute(state.devLockedEndingKey);
      const nightScreen = document.getElementById('night-shop-screen');
      if (nightScreen) nightScreen.classList.remove('preview-locked-mode');
      const banner = document.getElementById('dev-night-lock-banner');
      if (banner) banner.remove();
      showDay7MidnightTransition(
        '⏳ 第七日午夜 23:58 // 終局命運已鎖定',
        '所有參數與因果軌跡已封存完畢。長按生物辨識指紋後，將完整播放對應結局的三幕電影與終局檔案。',
        route.baseKey
      );
      return;
    }
    return _v860PrevProceed.apply(this, arguments);
  };

  // 6. 統一 DEV 結局預覽入口：先清空舊旗標，再精準寫入主鍵與子分支旗標
  if (typeof enterDevNightBeforeEnding === 'function') {
    const _v860PrevDevEnter = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(rawEndingKey) {
      resetAllTransientBranchFlags();

      if (rawEndingKey === 'rebellion_bloodless') {
        state._rebellionSubBranch = 'bloodless';
        _v860PrevDevEnter.call(this, 'rebellion_victory');
        state.devLockedEndingKey = 'rebellion_victory';
        state.harmony = 68;
        state.credits = 140;
        state.stats.rebelSignalsSent = 14;
        state.totalArrestedAllDays = 0;
        state.arrestedRebelCount = 0;
      } else if (rawEndingKey === 'rebellion_redemption') {
        state._rebellionSubBranch = 'redemption';
        _v860PrevDevEnter.call(this, 'rebellion_victory');
        state.devLockedEndingKey = 'rebellion_victory';
        state.harmony = 48;
        state.credits = 115;
        state.stats.rebelSignalsSent = 16;
        state.totalArrestedAllDays = 2;
        state.arrestedRebelCount = 2;
      } else if (rawEndingKey === 'tribunal_liquidation') {
        state._isTribunalLiquidation = true;
        _v860PrevDevEnter.call(this, 'harmony_zero');
        state.devLockedEndingKey = 'harmony_zero';
        state.harmony = 83;
        state.credits = 127;
        state.stats.rebelSignalsSent = 11;
        state.totalArrestedAllDays = 2;
        state.arrestedRebelCount = 2;
      } else if (rawEndingKey === 'family_perished_mom') {
        state._familyPerishedCause = 'mom';
        _v860PrevDevEnter.call(this, 'family_perished');
        state.devLockedEndingKey = 'family_perished';
        state.family.momHealth = 0;
        state.family.sisHealth = 46;
      } else if (rawEndingKey === 'family_perished_sis') {
        state._familyPerishedCause = 'sis';
        _v860PrevDevEnter.call(this, 'family_perished');
        state.devLockedEndingKey = 'family_perished';
        state.family.momHealth = 54;
        state.family.sisHealth = 0;
      } else {
        _v860PrevDevEnter.call(this, rawEndingKey);
        state.devLockedEndingKey = normalizeEndingRoute(rawEndingKey).baseKey;
      }

      if (state._devSimulatedSnapshot) {
        state._devSimulatedSnapshot.endingKey = state.devLockedEndingKey;
        state._devSimulatedSnapshot.momHealth = state.family.momHealth;
        state._devSimulatedSnapshot.sisHealth = state.family.sisHealth;
        state._devSimulatedSnapshot.totalArrestedAllDays = state.totalArrestedAllDays;
        state._devSimulatedSnapshot.stats = { ...state.stats };
      }
    };
  }

  // 7. 終局檔案渲染完成後才解除 devLockedEndingKey，並同步更新斜角印章元素 (#ending-stamp-seal)
  if (typeof triggerEnding === 'function') {
    const _v860PrevTriggerEnding = triggerEnding;
    triggerEnding = function(rawKey) {
      const route = normalizeEndingRoute(rawKey);
      _v860PrevTriggerEnding.call(this, route.baseKey);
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
        const st = branchStampMap[route.branchId];
        if (st) {
          sealEl.textContent = st[0];
          sealEl.style.color = st[1];
          sealEl.style.borderColor = st[1];
        }
      }
    };
  }
})();


// =========================================================================
// v8.70 電腦高解析度 HiDPI 渲染引擎 ＋ 開頭 8 幕史詩導讀 ＋ 分支過場直達鎖
// =========================================================================
(function initNeoAutoriaV870DesktopAndCinema() {
  // 1. 動態適配電腦高 DPI 螢幕（devicePixelRatio），提升畫布銳利度與高解析度細節層
  function syncHighResCanvas(canvas, baseW = 1920, baseH = 1080) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(baseW * (dpr > 1 ? 1.25 : 1));
    const targetH = Math.round(baseH * (dpr > 1 ? 1.25 : 1));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return canvas.getContext('2d');
  }

  // 2. 開頭 8 幕完整世界觀與劇情脈絡導讀（補齊總編託付與鄰里暗線伏筆）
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

  // 3. 升級開頭 8 幕 UI 與導覽控制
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

  const rebindCutsceneBtn = (id, handler) => {
    const el = document.getElementById(id);
    if (!el || !el.parentNode) return;
    const clone = el.cloneNode(true);
    el.parentNode.replaceChild(clone, el);
    clone.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handler();
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    rebindCutsceneBtn('btn-cutscene-prev', () => {
      state.cutscene.act = Math.max(0, (state.cutscene.act || 0) - 1);
      state.cutscene.tick = state.cutscene.act * 540 + 1;
      updateCutsceneUI();
    });
    rebindCutsceneBtn('btn-cutscene-next', () => {
      if ((state.cutscene.act || 0) < INTRO_ACTS_8.length - 1) {
        state.cutscene.act += 1;
        state.cutscene.tick = state.cutscene.act * 540 + 1;
        updateCutsceneUI();
      } else if (typeof switchIntroStage === 'function') {
        switchIntroStage('intro-stage-dossier');
      }
    });
  });

  // 4. 高解析度開頭 8 幕渲染器（疊加細膩光影、電影膠卷暗角與新增第 3、第 5 幕專屬分鏡）
  const _v870PrevCutsceneRender = renderCutsceneCanvas;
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
      _v870PrevCutsceneRender.apply(this, arguments);
      state.cutscene.act = realAct;
      state.cutscene.paused = wasPaused;
    } else {
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      const sx = w / 320;
      const sy = h / 190;
      ctx.scale(sx, sy);

      if (act === 2) {
        // 第 3 幕：印刷廠後巷濃煙中，總編沈默舟交託銅鑰與《修水管暗碼對照頁》
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 190);
        skyGrad.addColorStop(0, '#0a0e17');
        skyGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 134, 320, 56);
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.08);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + pulse * 0.14})`;
        ctx.beginPath(); ctx.arc(54, 72, 46, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.fillRect(118, 92, 16, 42);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(164, 96, 16, 38);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(142, 108, 14, 9);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(149, 104, 3 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
      } else if (act === 4) {
        // 第 5 幕：國宅 404B 走廊微光，王大姐端熱粥與老周留下通訊紙條
        ctx.fillStyle = '#0d131a';
        ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(36, 24, 248, 122);
        const cone = ctx.createRadialGradient(160, 34, 6, 160, 96, 110);
        cone.addColorStop(0, 'rgba(253, 224, 71, 0.26)');
        cone.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = cone;
        ctx.fillRect(36, 24, 248, 122);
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
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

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

  // 5. 高解析度結局過場升級 ＋ 鎖定精確 branchId（解決所有高階分支播錯畫面）
  function resolveExactCinemaBranch(rawKey) {
    const k = rawKey || (state.endingAnim && state.endingAnim.branchId) || (state.endingAnim && state.endingAnim.key) || 'winter_survivor';
    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const cause = state._familyPerishedCause || 'both';
    if (k === 'tribunal_liquidation' || (k === 'harmony_zero' && state._isTribunalLiquidation)) return 'tribunal_liquidation';
    if (k === 'family_perished_mom' || (k === 'family_perished' && cause === 'mom')) return 'family_perished_mom';
    if (k === 'family_perished_sis' || (k === 'family_perished' && cause === 'sis')) return 'family_perished_sis';
    if (k === 'rebellion_bloodless' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'bloodless')) return 'rebellion_bloodless';
    if (k === 'rebellion_redemption' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'redemption')) return 'rebellion_redemption';
    if (k === 'rebellion_victory' && (state.totalArrestedAllDays || 0) === 0 && sig >= 12) return 'rebellion_bloodless';
    if (k === 'rebellion_victory' && ((state.arrestedRebelCount || 0) >= 1 || (state.totalArrestedAllDays || 0) >= 2) && sig >= 14) return 'rebellion_redemption';
    return k;
  }

  const _v870PrevOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    const exactBranch = resolveExactCinemaBranch(rawKey);
    _v870PrevOpenCinema.call(this, exactBranch, fromArchive);
    if (state.endingAnim) {
      state.endingAnim.branchId = exactBranch;
    }
    if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
  };

  const _v870PrevUpdateEndUI = updateEndingCinemaUI;
  updateEndingCinemaUI = function() {
    const saved = state.endingAnim && state.endingAnim.branchId;
    _v870PrevUpdateEndUI.apply(this, arguments);
    if (state.endingAnim && saved) state.endingAnim.branchId = saved;
  };

  const _v870PrevEndingRender = renderEndingCinemaCanvas;
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

    const ctx = syncHighResCanvas(canvas, 1920, 1080);
    const branchId = resolveExactCinemaBranch(state.endingAnim.branchId || state.endingAnim.key);
    const origKey = state.endingAnim.key;
    state.endingAnim.key = branchId;
    _v870PrevEndingRender.apply(this, arguments);
    state.endingAnim.key = origKey;

    if (ctx) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.save();
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  };
})();
// =========================================================================
// v8.80 全 18 路線過場動畫單一總控引擎（徹底切斷舊層包裝鏈干擾・真結局零回退鎖定）
// =========================================================================
(function initNeoAutoriaV880MasterCinemaLock() {
  // 1. 取得唯一精確路線鍵名（18 條路線一對一映射，絕不降級為基礎鍵）
  function getExact18RouteKey(rawKey) {
    const k = rawKey
      || (state.endingAnim && state.endingAnim.exactRouteKey)
      || (state.verdict && state.verdict.exactRouteKey)
      || state.devLockedEndingKey
      || (state.endingAnim && state.endingAnim.key)
      || 'winter_survivor';

    const sig = (state.stats && state.stats.rebelSignalsSent) || 0;
    const cause = state._familyPerishedCause || 'both';

    if (k === 'tribunal_liquidation' || (k === 'harmony_zero' && state._isTribunalLiquidation)) {
      return 'tribunal_liquidation';
    }
    if (k === 'family_perished_mom' || (k === 'family_perished' && cause === 'mom')) {
      return 'family_perished_mom';
    }
    if (k === 'family_perished_sis' || (k === 'family_perished' && cause === 'sis')) {
      return 'family_perished_sis';
    }
    if (k === 'rebellion_bloodless' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'bloodless')) {
      return 'rebellion_bloodless';
    }
    if (k === 'rebellion_redemption' || (k === 'rebellion_victory' && state._rebellionSubBranch === 'redemption')) {
      return 'rebellion_redemption';
    }
    if (k === 'rebellion_victory') {
      if ((state.totalArrestedAllDays || 0) === 0 && sig >= 12) return 'rebellion_bloodless';
      if (((state.arrestedRebelCount || 0) >= 1 || (state.totalArrestedAllDays || 0) >= 2) && sig >= 14) return 'rebellion_redemption';
    }
    return k;
  }

  // 將精確路線鍵轉為基礎字典鍵（供 VERDICT_CONFIGS / ENDINGS_DATA 查底稿用）
  function toBaseDictKey(exactKey) {
    if (exactKey === 'tribunal_liquidation') return 'harmony_zero';
    if (exactKey === 'family_perished_mom' || exactKey === 'family_perished_sis') return 'family_perished';
    if (exactKey === 'rebellion_bloodless' || exactKey === 'rebellion_redemption') return 'rebellion_victory';
    return exactKey;
  }

  // 2. 鎖定 DEV 預覽入口（確保真結局 XIII 與全部 18 按鈕寫入精確鍵名）
  if (typeof enterDevNightBeforeEnding === 'function') {
    const _v880PrevDev = enterDevNightBeforeEnding;
    enterDevNightBeforeEnding = function(rawEndingKey) {
      const exactKey = getExact18RouteKey(rawEndingKey);
      _v880PrevDev.call(this, rawEndingKey);
      state.devLockedEndingKey = exactKey;
      if (state._devSimulatedSnapshot) {
        state._devSimulatedSnapshot.endingKey = exactKey;
      }
    };
  }

  // 3. 鎖定終局前夕過渡與指紋判決台（全程攜帶 exactRouteKey，防止被舊層洗成 winter_survivor）
  const _v880PrevShowMidnight = showDay7MidnightTransition;
  showDay7MidnightTransition = function(title, desc, targetEnding) {
    const exactKey = getExact18RouteKey(targetEnding);
    const baseKey = toBaseDictKey(exactKey);
    _v880PrevShowMidnight.call(this, title, desc, baseKey);
    state._lockedVerdictExactKey = exactKey;
  };

  const _v880PrevEnterVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    const exactKey = getExact18RouteKey(state._lockedVerdictExactKey || endingKey);
    const baseKey = toBaseDictKey(exactKey);
    _v880PrevEnterVerdict.call(this, baseKey);
    state.verdict.endingKey = baseKey;
    state.verdict.exactRouteKey = exactKey;
  };

  // 4. 鎖定 openEndingCinema（無論從判決台、重看按鈕或檔案室進入，一律鎖死 exactRouteKey）
  const _v880PrevOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    const exactKey = getExact18RouteKey(fromArchive ? rawKey : (state.verdict?.exactRouteKey || rawKey));
    const baseKey = toBaseDictKey(exactKey);

    if (exactKey === 'tribunal_liquidation') state._isTribunalLiquidation = true;
    if (exactKey === 'family_perished_mom') state._familyPerishedCause = 'mom';
    if (exactKey === 'family_perished_sis') state._familyPerishedCause = 'sis';
    if (exactKey === 'rebellion_bloodless') state._rebellionSubBranch = 'bloodless';
    if (exactKey === 'rebellion_redemption') state._rebellionSubBranch = 'redemption';

    _v880PrevOpenCinema.call(this, baseKey, fromArchive);

    if (state.endingAnim) {
      state.endingAnim.key = baseKey;
      state.endingAnim.exactRouteKey = exactKey;
      state.endingAnim.branchId = exactKey;
    }
    state._lockedVerdictExactKey = null;
    if (typeof updateEndingCinemaUI === 'function') updateEndingCinemaUI();
  };

  // 5. 統一高解析度全 18 路線過場繪圖（真結局 XIII 與全特殊路線獨立高精細繪製，不經過任何舊層轉手）
  const _v880LegacyRender = renderEndingCinemaCanvas;
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

    const exactKey = getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key);
    state.endingAnim.exactRouteKey = exactKey;

    // 針對真結局 XIII【晨星破曉・雙星並輝】提供獨立 4 幕高解析度全景演出（徹底繞過舊版層）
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
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      const sx = w / 320;
      const sy = h / 190;
      ctx.scale(sx, sy);

      if (act === 0) {
        // 第 1 幕：零點雙星・B2 防爆閘門全線轉綠、雙星金色諧振波擴散全城
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#050a18');
        g.addColorStop(1, '#132238');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 320, 190);

        const pulse = (t % 48) * 1.1;
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(160, 44, 10 + pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.55)';
        ctx.beginPath(); ctx.arc(160, 44, 24 + pulse * 0.8, 0, Math.PI * 2); ctx.stroke();

        // 雙星交會光核
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(154, 44, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(166, 44, 4.5, 0, Math.PI * 2); ctx.fill();

        // B2 防爆閘門綠燈與地面
        ctx.fillStyle = '#1e293b'; ctx.fillRect(22, 68, 56, 72);
        ctx.fillStyle = '#00f5d4'; ctx.fillRect(44, 86, 12, 22);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 140, 320, 50);

        // 灰鴿、老周、林默並肩站在主控台前，陳科長將釋放令與徽章留在桌案
        ctx.fillStyle = '#2d3142'; ctx.fillRect(88, 104, 14, 36);
        ctx.fillStyle = '#2b4c7e'; ctx.fillRect(116, 104, 14, 36);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(146, 104, 14, 36);
        ctx.fillStyle = '#3f2e21'; ctx.fillRect(224, 118, 48, 22);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(236, 113, 18, 5);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(258, 114, 5, 4);
      } else if (act === 1) {
        // 第 2 幕：雪融時分・北境專列進站，總編沈默舟與林默舉起《晨星報》復刊特刊
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#ea580c');
        g.addColorStop(0.55, '#fb923c');
        g.addColorStop(1, '#fde047');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 136, 320, 54);

        // 北境專列車廂
        ctx.fillStyle = '#1e293b'; ctx.fillRect(10, 82, 76, 54);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(10, 114, 76, 5);
        ctx.fillStyle = '#fde047'; ctx.fillRect(72, 94, 9, 9);

        // 總編沈默舟與舉報紙的林默
        ctx.fillStyle = '#475569'; ctx.fillRect(98, 100, 14, 36);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(124, 100, 14, 36);
        ctx.fillStyle = '#fffbeb'; ctx.fillRect(136, 104, 12, 10);

        // 母親、小語與端熱粥的王大姐重逢
        ctx.fillStyle = '#588157'; ctx.fillRect(188, 100, 14, 36);
        ctx.fillStyle = '#457b9d'; ctx.fillRect(212, 104, 13, 32);
        ctx.fillStyle = '#6d597a'; ctx.fillRect(244, 100, 14, 36);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(236, 114, 8, 5);
      } else if (act === 2) {
        // 第 3 幕：星火長明・拆除高牆升起晨星旗幟，蘇菲母女演奏《晨星小夜曲》
        const g = ctx.createLinearGradient(0, 0, 0, 190);
        g.addColorStop(0, '#0284c7');
        g.addColorStop(1, '#bae6fd');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(262, 30, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 134, 320, 56);

        // 晨星赤紅旗幟
        ctx.fillStyle = '#64748b'; ctx.fillRect(132, 118, 56, 16);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(158, 66, 2, 52);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(160, 66, 32, 18);
        ctx.fillStyle = '#fde047'; ctx.fillRect(171, 72, 7, 7);

        // 蘇菲母女小提琴合奏
        ctx.fillStyle = '#3a5a40'; ctx.fillRect(78, 98, 14, 36);
        ctx.fillStyle = '#92400e'; ctx.fillRect(92, 106, 9, 4);
        ctx.fillStyle = '#457b9d'; ctx.fillRect(106, 102, 13, 32);

        // 飛越天際的白鴿
        for (let b = 0; b < 6; b++) {
          const bx = 36 + b * 46 + ((t * 0.45) % 36);
          const by = 32 + (b % 2) * 14 + Math.sin(t * 0.12 + b) * 3;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx, by, 8, 3);
        }
      } else {
        // 第 4 幕：THE END 終章落款（雙星交會破曉天際線）
        ctx.fillStyle = '#071124';
        ctx.fillRect(0, 0, 320, 190);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(152, 38, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(168, 42, 5, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 12; i++) {
          const bh = 42 + ((i * 23) % 46);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(i * 28, 172 - bh, 24, bh);
          ctx.fillStyle = '#fde047'; ctx.fillRect(i * 28 + 6, 180 - bh, 4, 4);
          ctx.fillRect(i * 28 + 14, 186 - bh, 4, 4);
        }
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THE END — TRUE ENDING XIII', 160, 84);
        ctx.fillStyle = '#e0fbfc';
        ctx.font = 'bold 10px "Courier New", monospace';
        ctx.fillText('THE MORNING STAR // TWIN STARS DAWN', 160, 102);
        ctx.textAlign = 'left';
      }

      ctx.restore();
      return;
    }

    // 其餘 17 條路線強制以精確 exactKey 呼叫渲染器，確保不退回基礎版
    const prevKey = state.endingAnim.key;
    state.endingAnim.key = exactKey;
    _v880LegacyRender.apply(this, arguments);
    state.endingAnim.key = prevKey;
  };
})();

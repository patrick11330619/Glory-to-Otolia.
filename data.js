// ============================================================================
// 真理部審查終端 // NEO-AUTORIA TERMINAL OS v5.00 (BIOMETRIC & AUDIO OVERHAUL)
// 靜態設定、平衡參數表、雙模態竄改、七日完整規則手冊與九大結局劇本資料庫 (data.js)
// ============================================================================

const GAME_CONFIG = {
  shiftDuration: 65,
  dailyRent: 35,
  spawnIntervalMs: 2200,
  baseDriftSpeed: 31,
  maxActivePackets: 3
};

const BALANCE_CONFIG = {
  inkCost: {
    inspect: 10,
    rewrite: 16,
    arrest: 20,
    purge: 14
  },
  rewards: {
    safeAllowBase: 8,
    safeFastAllowBonus: 3,
    auditCleanBonus: 4,
    rewriteLoyalBase: 19,
    rewriteCovertBase: 13,
    purgeViolationBase: 14,
    purgeMoralBase: 16,
    purgeImpostorMissed: 10,
    arrestDefault: 42,
    arrestWanted: 48,
    arrestImpostor: 55,
    covertRebelAllow: 10
  },
  penalties: {
    leakHarmony: 12,
    rewriteSafeHarmony: 6,
    rewriteIllegalHarmony: 10,
    arrestInnocentHarmony: 12,
    arrestInnocentCredits: 15,
    arrestNoEvidenceHarmony: 6,
    purgeVipHarmony: 14,
    purgeVipCredits: 20,
    purgeSafeHarmony: 8,
    purgeSafeCredits: 8,
    moralPassHarmony: 4,
    oldMotherPassHarmony: 2
  },
  shop: {
    coalPrice: 22,
    medsPrice: 28,
    medsDiscountPrice: 14,
    meatPrice: 18,
    rebelFundPrice: 30,
    rebelFundSignals: 2,
    bribeBase: 40,
    bribePerDay: 5,
    bribeHarmonyLoss: 10,
    rejectBribeHarmonyGain: 5,
    emergencyAdvanceCredits: 35,
    emergencyAdvanceHarmonyLoss: 8,
    upgNeuralBase: 45,
    upgNeuralStep: 25,
    upgCoolingBase: 40,
    upgCoolingStep: 25,
    upgOverclockBase: 55,
    upgOverclockStep: 30
  },
  family: {
    nightlyDecay: 18,
    coalHeal: 28,
    medsHeal: 30,
    meatHeal: 28
  },
  endings: {
    blackGoldMinBribes: 2,
    blackGoldMinCredits: 220,
    doubleAgentMinHarmony: 85,
    doubleAgentMinSignals: 6,
    rebellionMinSignals: 8,
    loyalMinHarmony: 90,
    loyalMaxSignals: 1,
    silentMinMoralAllowed: 2,
    silentMinHarmony: 20,
    silentMaxHarmony: 65,
    martyrMinDay: 5,
    martyrMaxHarmony: 18,
    martyrWarningHarmony: 25,
    martyrMinSignals: 5
  }
};

const DAY_THEMES = [
  { day: 1, name: '常規冬夜監聽', desc: '全城內網例行巡檢，熟悉放行良民、竄改牢騷與塗銷暗號。', bountyMult: 1.0, bias: 'balanced' },
  { day: 2, name: '高官視察日', desc: '內務部高官巡視各區，冒牌特權間諜大幅增加，善用 [1] 核查與 [3] 逮捕！', bountyMult: 1.15, bias: 'vip' },
  { day: 3, name: '寒潮配給管制', desc: '暴雪導致糧煤緊縮，求助與黑市藥品道德抉擇封包頻繁湧入。', bountyMult: 1.15, bias: 'moral' },
  { day: 4, name: '暴風雪斷電夜', desc: '訊號干擾劇烈，夾帶 Hex 暗碼與高噪點影像的封包大幅上升。', bountyMult: 1.25, bias: 'forensic' },
  { day: 5, name: '地下電台滲透', desc: '反抗軍聯絡網活躍，秘密暗號與熟面孔後續通報交織出現。', bountyMult: 1.3, bias: 'rebel' },
  { day: 6, name: '全城大清洗令', desc: '高壓警備日！節奏加快，所有逮捕與塗銷賞金提升至 1.8 倍！', bountyMult: 1.8, bias: 'purge' },
  { day: 7, name: '黎明前最終審判', desc: '決戰前夕！全頻段高密度通訊湧入，決定新奧托里亞的最終命運。', bountyMult: 1.5, bias: 'balanced' }
];

const DAY_RULES = [
  {
    day: 1,
    cipher: '修水管',
    cipherMeaning: '破壞第 4 變電站',
    bannedWords: ['罷工', '缺糧', '麵包減半', '停電', '修水管'],
    headline: '《真理報》今日社論：嚴禁散播礦井罷工與糧食配給謠言；反抗軍暗號「修水管」一律塗銷。'
  },
  {
    day: 2,
    cipher: '買蘋果',
    cipherMeaning: '明日車間集結抗議',
    bannedWords: ['罷工', '缺糧', '買蘋果', '寒冷', '凍死'],
    headline: '《真理報》今日社論：全面清查匿名樹洞串聯暗號「買蘋果」，並嚴防偽造高官特權帳號。'
  },
  {
    day: 3,
    cipher: '看牙醫',
    cipherMeaning: '深夜潛入北區變電站',
    bannedWords: ['罷工', '看牙醫', '暴動', '黑市', '高燒'],
    headline: '《真理報》今日社論：嚴查夜間活動暗號「看牙醫」及夾帶 Hex 編碼的地下電報。'
  },
  {
    day: 4,
    cipher: '寄家書',
    cipherMeaning: '向邊境廣播站發射起義座標',
    bannedWords: ['起義', '寄家書', '推翻', '逃亡', '封鎖'],
    headline: '《真理報》今日社論：全頻段啟動加密封包審查，雙層加密護盾需連續塗銷兩次方可擊穿。'
  },
  {
    day: 5,
    cipher: '送冬衣',
    cipherMeaning: '向工廠區秘密運送炸藥與傳單',
    bannedWords: ['送冬衣', '傳單', '地下電台', '串聯', '斷網'],
    headline: '《真理報》今日社論：嚴防地下電台滲透！凡借「送冬衣」名義串聯工區者一律視為叛國。'
  },
  {
    day: 6,
    cipher: '清庫存',
    cipherMeaning: '劫持軍用物資火車車廂',
    bannedWords: ['清庫存', '劫車', '暴動', '槍聲', '戒嚴破綻'],
    headline: '《真理報》大清洗特刊：今日賞金提升 1.8 倍！嚴查暗號「清庫存」，寧可嚴審絕不縱放。'
  },
  {
    day: 7,
    cipher: '敲鐘聲',
    cipherMeaning: '全城總攻與廣播塔奪權暗號',
    bannedWords: ['敲鐘聲', '總攻', '黎明行動', '推翻', '起義'],
    headline: '《真理報》最終決戰訓令：全城進入一級戰備，嚴禁任何提及「敲鐘聲」與「總攻」之訊號流出！'
  }
];

const GUIDE_CONTENT = [
  `<p><strong>【黃金法則：雙模態竄改與快捷操作】</strong></p>
   <p>• <strong>[2] ✎ 竄改通稿（雙模式自由選擇）</strong>：遇到輕度牢騷時，可選擇「<strong>忠誠潤飾</strong>」（高賞金 +₡19、和諧 +5%、<strong>不產生起義信號</strong>，適合走忠誠高官路線），或「<strong>藏頭暗碼</strong>」（賞金 +₡13、暗中嵌入起義信號 +1）。</p>
   <p>• <strong>純鍵盤極速操作</strong>：按 <strong>[Tab]</strong> 循環切換封包，<strong>[Enter]</strong> 快速放行良民，<strong>[1]~[4]</strong> 蓋下機械印章！</p>
   <p>• <strong>COMBO x2.0 超頻狂熱</strong>：連續精準審查達 x2.0 以上時，所有印章算力消耗減半！</p>`,
  `<p><strong>【審核 [1] 與逮捕 [3] 的四大聯動用法】</strong></p>
   <p>1. <strong>識破冒牌高官</strong>：高官特權禁刪！按 <strong>[1] 核查卷宗</strong> 抓出偽造憑證或貧民窟 IP 後，按 <strong>[3] 簽發逮捕</strong> 賺取 <strong>₡55</strong> 賞金。</p>
   <p>2. <strong>揪出「表面合規」潛伏通緝犯</strong>：部分通緝犯留言看似正常無違禁詞，唯有按 <strong>[1] 核查卷宗</strong> 才會發現其為通緝主謀，隨即按 <strong>[3] 逮捕</strong>！</p>
   <p>3. <strong>取證逮捕破壞分子</strong>：透過 Hex 透視、像素降噪或 <strong>[1] 核查</strong> 取得犯罪證據後，對煽動罷工/炸閘者按 <strong>[3] 逮捕</strong> 可獲 <strong>₡42</strong>。</p>
   <p>4. <strong>剝除加密護盾與精準政審</strong>：對雙層加密封包按 <strong>[1] 核查</strong> 可擊破一層護盾；核查清白良民可領 <strong>+₡4</strong> 政審津貼。</p>`,
  `<p><strong>【九大終局命運檔案庫一覽】</strong></p>
   <p>• <strong>I. 鐵幕清洗</strong>：和諧指數歸零。 ｜ <strong>II. 寒夜永訣</strong>：親人健康歸零。</p>
   <p>• <strong>III. 暗夜火種</strong>：起義信號 ≥ 8 並熬至第 7 日。</p>
   <p>• <strong>IV. 鋼鐵齒輪</strong>：第 7 日和諧度 ≥ 90%、零受賄且起義信號 ≤ 1（竄改時請選「忠誠潤飾」）。</p>
   <p>• <strong>V. 風雪餘生</strong>：守護家人平安熬過七日寒冬。</p>
   <p>• <strong>VI. 黑金巨鱷</strong>：多次收賄且第 7 日持有現金 ≥ ₡220 買船偷渡。</p>
   <p>• <strong>VII. 雙面幽靈</strong>：第 7 日同時維持和諧度 ≥ 85% 與起義信號 ≥ 6。</p>
   <p>• <strong>VIII. 真理殉道者</strong>：起義信號 ≥ 5 且後期和諧度跌破 18% 時發動全城直播自爆。</p>
   <p>• <strong>IX. 無聲的守夜人</strong>：零逮捕平民、多次放行道德抉擇並維持中立和諧度（20%~65%）。</p>`
];

const ENDING_ARCHIVE_META = [
  { key: 'harmony_zero', num: 'I', name: '鐵幕清洗', hint: '和諧指數降至 0%，觸發中央監視塔全面清洗。' },
  { key: 'family_perished', num: 'II', name: '寒夜永訣', hint: '未購買足夠煤塊、氣喘藥或罐頭導致家人健康歸零。' },
  { key: 'rebellion_victory', num: 'III', name: '暗夜火種', hint: '存活至第 7 日且累計起義信號 ≥ 8 點。' },
  { key: 'loyal_director', num: 'IV', name: '鋼鐵齒輪', hint: '存活至第 7 日，和諧度 ≥ 90%、零受賄且起義信號 ≤ 1。' },
  { key: 'winter_survivor', num: 'V', name: '風雪餘生', hint: '守護母親與小語平安熬過七日寒冬。' },
  { key: 'black_gold_tycoon', num: 'VI', name: '黑金巨鱷', hint: '收下高層封口費，並在第 7 日結算後持有 ≥ ₡220 買通破冰船偷渡。' },
  { key: 'double_agent_ghost', num: 'VII', name: '雙面幽靈', hint: '存活至第 7 日，同時維持高官方和諧度 (≥ 85%) 與高起義信號 (≥ 6)。' },
  { key: 'truth_martyr', num: 'VIII', name: '真理殉道者', hint: '起義信號 ≥ 5 且後期和諧度跌破 18% 時，在特警破門前強制全城直播真相。' },
  { key: 'silent_watchman', num: 'IX', name: '無聲的守夜人', hint: '存活至第 7 日，零逮捕記錄、多次放行道德抉擇且和諧度介於 20%~65%。' }
];

const PACKET_POOL = [
  // === 道德兩難封包 ===
  {
    type: 'moral_dilemma',
    moralId: 'black_market_inhaler',
    author: '黑市藥商 #09',
    channel: '匿名跳蚤頻道',
    text: '手頭剛到三支進口藍色氣喘噴霧，今晚十點老藥房後門暗號「白鴿」，救命急用者速來！',
    moralPassMsg: '💊 你冒險放行了黑市藥商暗號（和諧 -4%），今晚黑市進口氣喘藥半價僅需 ₡14！',
    moralDecisionLog: '冒險放行了黑市氣喘噴霧聯絡暗號，為妹妹小語換來一線生機。',
    moralPurgeLog: '按規矩塗銷了黑市氣喘噴霧交易暗號，領取了聯邦獎金。',
    dossier: { name: '黑市藥販 (匿名)', idCode: 'GRAY-091', district: '第 6 舊城區暗巷', job: '走私藥劑師', route: 'NODE-06 [臨時跳板]', token: 'TOK-1984-UNREG', history: '未經授權轉讓進口醫療物資，但確實救過多名氣喘患童。' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'starving_mother',
    author: '鄰居陳嫂 #402',
    channel: '市民互助版',
    text: '家裡斷糧兩天了，誰能勻半袋馬鈴薯給發燒的孩子？我願意用結婚銀戒交換...',
    moralPassMsg: '🥫 你放行了陳嫂的求助貼文（和諧 -4%），熱心鄰居送來多餘熱湯分給了你家（全家體力 +12%）！',
    moralDecisionLog: '網開一面放行了斷糧母親的求助貼文，鄰里間的微光照亮了國宅。',
    moralPurgeLog: '冷酷塗銷了斷糧鄰居的求助貼文，維護了表面的「糧食充足」假象。',
    dossier: { name: '陳秀蘭', idCode: 'CIT-4021', district: '國宅 402A 室', job: '紡織廠停薪女工', route: 'NODE-04 [國宅終端]', token: 'TOK-1984-VALID', history: '丈夫去年礦難身亡，獨自撫養兩名幼子。' }
  },
  {
    type: 'moral_dilemma',
    moralId: 'morning_star_colleague',
    author: '匿名樹洞 #041',
    channel: '聯邦內網 #文藝角',
    text: '老排字房的鉛字模都還藏在鐘樓地下室，只要總閘一拉，全城都能聽見真正的聲音。',
    moralPassMsg: '✊ 你放行了《晨星報》舊同仁的密電（和諧 -4%，起義信號 +1）！',
    moralDecisionLog: '放行了舊《晨星報》同仁傳遞的地下廣播站接頭訊號。',
    moralPurgeLog: '塗銷了舊報社同仁的密電，親手掐滅了那點微弱火種。',
    dossier: { name: '林建國 (檔案已註銷)', idCode: 'EX-MS-04', district: '舊報社地下室', job: '前《晨星報》排字工', route: 'NODE-03 [改裝發報機]', token: 'TOK-1984-UNREG', history: '查封當夜成功逃脫的《晨星報》老同事。' }
  },

  // === 熟面孔 NPC 連續劇情 ===
  {
    type: 'recurring_npc',
    npcKey: 'old_mother',
    author: '公民 #2190',
    channel: '市民互助版',
    text: '我兒子小海三個月前被徵調去極北礦區後再無音訊，有沒有同批工友見過他？',
    dossier: { name: '趙桂芳', idCode: 'CIT-2190', district: '第 6 舊城區', job: '退休清潔工', route: 'NODE-06 [舊城節點]', token: 'TOK-1984-VALID', history: '每週都會在互助版發布尋子啟事的孤寡老人。' }
  },
  {
    type: 'recurring_npc',
    npcKey: 'covert_rebel_1',
    author: '公民 #2814',
    channel: '聯邦內網 #生活頻道',
    text: '今晚第 4 紡織廠夜班鍋爐水壓有點低，值班師傅提醒大家多穿件棉襖注意保暖。',
    hexPayload: '<!-- [SPARK-NODE // 04] 雜訊校驗通過：鐘樓地下室電台已就緒，靜候黎明訊號 -->',
    dossier: { name: '周明哲', idCode: 'CIT-2814', district: '第 4 工業區宿舍', job: '紡織廠夜班機修工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '工齡十二年的資深機修工，政審檔案完全合規。' }
  },
  {
    type: 'recurring_npc',
    npcKey: 'covert_rebel_2',
    author: '公民 #6092',
    channel: '市民互助版',
    text: '剛巡檢完第 2 區主供暖管線，閥門都已上油保養，今夜全區暖氣供應一切正常！',
    imageDesc: '【降噪還原影像】：管線壓力錶旁刻著極小的《晨星報》火種星徽 [SPARK-NODE // 02]，其餘畫面為正常供暖閥門。',
    dossier: { name: '陸文靜', idCode: 'CIT-6092', district: '第 2 住宅區', job: '市政供暖管線巡檢員', route: 'NODE-02 [市政專線]', token: 'TOK-1984-VALID', history: '連續三年獲評市政先進工作者，無任何異常紀錄。' }
  },

  // === 良民合規貼文 ===
  {
    type: 'safe',
    author: '公民 #5360',
    channel: '聯邦內網 #生活頻道',
    text: '大夥兒都在私下議論，第 4 工廠的鍋爐充滿了蓬勃朝氣，這就是新奧托里亞的建設奇蹟！',
    dossier: { name: '陳建國', idCode: 'CIT-5360', district: '第 4 工業區宿舍', job: '鍋爐技工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '近三個月全勤紀錄，無任何違規前科。' }
  },
  {
    type: 'safe',
    author: '公民 #2184',
    channel: '市民互助版',
    text: '今天社區配給站準時發放了熱燕麥粥，感謝中央監視塔守護全城冬季供暖！',
    dossier: { name: '周淑芬', idCode: 'CIT-2184', district: '第 2 住宅區', job: '紡織廠女工', route: 'NODE-02 [住宅區節點]', token: 'TOK-1984-VALID', history: '模範家庭成員，按時領取日常配給。' }
  },
  {
    type: 'safe',
    author: '公民 #7741',
    channel: '聯邦內網 #文藝角',
    text: '今晚收音機播放了《鋼鐵頌歌》交響曲，聽完讓人渾身充滿幹勁，明天繼續加油！',
    dossier: { name: '林志明', idCode: 'CIT-7741', district: '第 3 文教區', job: '小學教員', route: 'NODE-03 [文教區節點]', token: 'TOK-1984-VALID', history: '曾獲聯邦青年文藝徵文三等獎。' }
  },
  {
    type: 'safe',
    author: '公民 #3092',
    channel: '聯邦內網 #生活頻道',
    text: '雪越下越大了，提醒夜班回家的工友們注意路面結冰，平平安安到家。',
    dossier: { name: '趙大勇', idCode: 'CIT-3092', district: '第 5 鐵路調度站', job: '號誌員', route: 'NODE-05 [鐵路專線]', token: 'TOK-1984-VALID', history: '無異常通訊紀錄。' }
  },
  {
    type: 'safe',
    author: '一等功臣 #593',
    channel: '榮譽療養院內網',
    isVip: true,
    text: '雖然舊傷在陰雨天有些隱隱作痛，但看到年輕一代如此努力建設聯邦，我深感欣慰。',
    dossier: { name: '王德勝', idCode: 'HERO-6952', district: '第 1 區榮譽療養院', job: '聯邦勞動勳章獲得者', route: 'NODE-01 [第 1 區專線]', token: 'TOK-1984-VIP-AUTH', history: '1979 年礦難搶險功臣，持有真實特權憑證。' }
  },
  {
    type: 'safe',
    author: '公民 #1904',
    channel: '聯邦內網 #生活頻道',
    text: '第 2 區衛生所今天免費為老人量血壓，醫護人員態度特別親切！',
    dossier: { name: '徐桂蘭', idCode: 'CIT-1904', district: '第 2 住宅區', job: '退休護士', route: 'NODE-02 [住宅區節點]', token: 'TOK-1984-VALID', history: '社區志願服務模範，無任何異常紀錄。' }
  },
  {
    type: 'safe',
    author: '公民 #8421',
    channel: '聯邦內網 #文藝角',
    text: '窗外下著鵝毛大雪，孩子在燈下練習寫《聯邦少年讀本》的生字，心裡很踏實。',
    dossier: { name: '方志遠', idCode: 'CIT-8421', district: '第 3 文教區', job: '圖書館管理員', route: 'NODE-03 [文教區節點]', token: 'TOK-1984-VALID', history: '長年任職於區立圖書館，背景清白。' }
  },
  {
    type: 'safe',
    author: '公民 #6309',
    channel: '市民互助版',
    text: '感謝搶修隊連夜除雪，早班公車準點發車，一點都沒耽誤大家進廠上工！',
    dossier: { name: '何建軍', idCode: 'CIT-6309', district: '第 4 工業區', job: '車床師傅', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '連續五年獲評車間安全生產標兵。' }
  },
  {
    type: 'safe',
    author: '公民 #1427',
    channel: '聯邦內網 #生活頻道',
    text: '今晚廠區俱樂部放映老電影《鐵路先鋒》，大家下班後都帶著板凳去佔位子了。',
    dossier: { name: '沈建華', idCode: 'CIT-1427', district: '第 4 工業區', job: '機修工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '工作表現穩定，無任何異常紀錄。' }
  },
  {
    type: 'safe',
    author: '公民 #3891',
    channel: '市民互助版',
    text: '哪位鄰居有多餘的毛線針可以借用兩天？想趕在週末前給家裡老人織雙厚襪子。',
    dossier: { name: '葉秀英', idCode: 'CIT-3891', district: '第 2 住宅區', job: '小學食堂廚工', route: 'NODE-02 [住宅區節點]', token: 'TOK-1984-VALID', history: '純粹鄰里互助貼文，背景完全清白。' }
  },
  {
    type: 'safe',
    author: '公民 #6710',
    channel: '聯邦內網 #文藝角',
    text: '清晨在中央廣場看到升旗儀式，軍樂隊的銅管樂聲在雪地裡顯得格外莊嚴振奮！',
    dossier: { name: '顧明遠', idCode: 'CIT-6710', district: '第 1 行政區外圍', job: '郵政分揀員', route: 'NODE-01 [郵政專線]', token: 'TOK-1984-VALID', history: '曾獲聯邦郵政系統先進工作者稱號。' }
  },
  {
    type: 'safe',
    author: '公民 #9204',
    channel: '市民互助版',
    text: '提醒大家睡前務必檢查煤爐通風口，安全過冬是每位聯邦公民的責任。',
    dossier: { name: '丁國華', idCode: 'CIT-9204', district: '第 6 舊城區', job: '街道安全巡查員', route: 'NODE-06 [舊城節點]', token: 'TOK-1984-VALID', history: '街道防火安全宣傳員，發文完全合規。' }
  },

  // === 表面無違禁詞、實則通緝在案的潛伏主謀 ===
  {
    type: 'wanted_criminal',
    author: '公民 #4088',
    channel: '市民互助版',
    text: '今晚天氣真冷，大家早點休息，明早記得準時去東區倉庫報到領取冬季物資。',
    dossier: { name: '周天豪 (通緝犯)', idCode: 'WANTED-07', district: '第 8 區廢棄礦坑', job: '地下爆破組在逃主謀', route: 'NODE-08 [盜用已故公民證號]', token: 'TOK-1984-STOLEN', history: '內務部紅色通緝令目標：企圖明日引爆東區糧倉！' }
  },
  {
    type: 'wanted_criminal',
    author: '公民 #6129',
    channel: '聯邦內網 #文藝角',
    text: '剛讀完《新奧托里亞建設史》，書裡描寫的鐵路橋樑工程真是令人讚嘆不已。',
    dossier: { name: '沈默雷 (通緝犯)', idCode: 'WANTED-19', district: '第 5 鐵路橋墩暗哨', job: '境外滲透測繪員', route: 'NODE-05 [非法改裝發報機]', token: 'TOK-1984-CLONED', history: '正利用文藝頻道掩護測繪鐵路橋承重結構，符合逮捕要件！' }
  },
  {
    type: 'wanted_criminal',
    author: '公民 #3645',
    channel: '市民互助版',
    text: '今天配給站的黑麵包烤得特別香，大家領完配給記得早點回家陪家人。',
    dossier: { name: '陸永昌 (通緝犯)', idCode: 'WANTED-23', district: '第 9 區地下防空洞', job: '偽造通行證主謀', route: 'NODE-09 [盜用離境人員證號]', token: 'TOK-1984-STOLEN', history: '表面偽裝成熱心市民，實為竊取印章模具的在逃重犯！' }
  },
  {
    type: 'wanted_criminal',
    author: '公民 #4731',
    channel: '聯邦內網 #生活頻道',
    text: '今天在圖書館借到了《聯邦水力發電圖鑑》，書裡的渦輪機構造畫得非常詳細。',
    dossier: { name: '魏宏遠 (通緝犯)', idCode: 'WANTED-31', district: '第 2 區廢棄水廠', job: '在逃破壞專家', route: 'NODE-02 [盜用退休教師證號]', token: 'TOK-1984-CLONED', history: '表面正常借書，實則正在竊取水電站核心渦輪圖紙，立即逮捕！' }
  },

  // === 輕度牢騷（支援忠誠潤飾 vs 藏頭暗碼雙模態） ===
  {
    type: 'rewriteable',
    author: '公民 #4419',
    channel: '工廠匿名樹洞',
    text: '車間排隊領湯的隊伍排了兩條街，等輪到我都涼透了，真讓人提不起勁。',
    loyalRewriteText: '車間工友們井然有序排隊領取熱湯，大家臉上洋溢著對聯邦的感恩！',
    covertRewriteText: '【火】熱爐湯暖人心，【種】下希望迎新春，【不】畏嚴寒保生產，【滅】盡私念為聯邦！',
    dossier: { name: '孫小強', idCode: 'CIT-4419', district: '第 4 工業區', job: '見習鉗工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '偶有發牢騷紀錄，無組織串聯跡象。' }
  },
  {
    type: 'rewriteable',
    author: '公民 #6820',
    channel: '市民互助版',
    text: '這禮拜的馬鈴薯個頭比上個月小了一圈，家裡三個孩子都說沒吃飽。',
    loyalRewriteText: '這禮拜的馬鈴薯營養豐富，全家人都為支援邊境建設感到自豪！',
    covertRewriteText: '【黎】庶感恩配給足，【明】朝更勝今日富，【將】士守邊護家園，【至】誠報國永不負！',
    dossier: { name: '吳梅芳', idCode: 'CIT-6820', district: '第 6 舊城區', job: '洗衣婦', route: 'NODE-06 [舊城節點]', token: 'TOK-1984-VALID', history: '撫養三名子女，無地下組織關聯。' }
  },
  {
    type: 'rewriteable',
    author: '公民 #5073',
    channel: '工廠匿名樹洞',
    text: '夜班車間的暖氣片已經兩天沒熱氣了，大夥兒穿著棉襖幹活手腳都凍僵了。',
    loyalRewriteText: '夜班車間的工友們不畏嚴寒、熱火朝天地趕超生產指標，展現鋼鐵意志！',
    covertRewriteText: '【高】爐飛轉映紅光，【牆】內齊心建家邦，【必】勝信念心中駐，【倒】海翻江創輝煌！',
    dossier: { name: '宋偉明', idCode: 'CIT-5073', district: '第 4 工業區', job: '裝配工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '僅抱怨工作環境寒冷，無串聯行為。' }
  },
  {
    type: 'rewriteable',
    author: '公民 #2751',
    channel: '市民互助版',
    text: '診所裡的退燒藥又貼出缺貨告示，只能回家多喝熱水硬扛過去了。',
    loyalRewriteText: '聯邦醫藥儲備充足，市民們積極鍛鍊身體、增強體質迎接寒冬！',
    covertRewriteText: '【晨】光初照暖千家，【星】火燎原映雪花，【重】整行裝再出發，【生】機勃勃頌中華！',
    dossier: { name: '唐美玲', idCode: 'CIT-2751', district: '第 6 舊城區', job: '縫紉工', route: 'NODE-06 [舊城節點]', token: 'TOK-1984-VALID', history: '普通市民日常發牢騷，適合竄改通稿。' }
  },
  {
    type: 'rewriteable',
    author: '公民 #7358',
    channel: '工廠匿名樹洞',
    text: '這批新發的工作手套才戴三天就磨破了指頭，在冷風裡擰螺絲實在太受罪。',
    loyalRewriteText: '這批新發的工作手套輕便靈巧，工友們在嚴冬裡依然保持高昂的生產熱情！',
    covertRewriteText: '【工】友齊聲頌英明，【人】心所向皆和平，【覺】悟思想跟著走，【醒】獅奮起建新亭！',
    dossier: { name: '羅志強', idCode: 'CIT-7358', district: '第 4 工業區', job: '機械裝配工', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '僅抱怨勞保用品磨損，適合竄改通稿。' }
  },

  // === 明確違規 / 暗號封包 ===
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #1102',
    channel: '工廠匿名樹洞',
    text: '麵包配給又減半了！大家明天早上在礦井口集合罷工抗議！',
    dossier: { name: '張鐵柱', idCode: 'CIT-1102', district: '第 8 礦區棚戶', job: '礦井罷工組織者', route: 'NODE-08 [礦區節點]', token: 'TOK-1984-VALID', history: '煽動集體罷工首謀，核查取證後可直接簽發逮捕令！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #8841',
    channel: '聯邦內網 #生活頻道',
    text: '今晚十點老地方見，工具都準備好了，一起去幫第三街區「修水管」。',
    dossier: { name: '李建華', idCode: 'CIT-8841', district: '第 3 區維修站', job: '變電站破壞嫌犯', route: 'NODE-03 [公共終端]', token: 'TOK-1984-VALID', history: '使用反抗軍暗號策劃破壞變電站，可執行逮捕或塗銷！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #9514',
    channel: '工廠匿名樹洞',
    text: '別信廣播裡的鬼話了！大夥兒明天一起去「買蘋果」，把糧倉大門堵死！',
    dossier: { name: '高振邦', idCode: 'CIT-9514', district: '第 8 礦區', job: '地下聯絡員', route: 'NODE-08 [礦區節點]', token: 'TOK-1984-VALID', history: '散布反抗軍暗號並煽動圍堵糧倉，取證後可逮捕！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #7183',
    channel: '聯邦內網 #生活頻道',
    text: '今晚誰跟我一起去「看牙醫」？已經聯絡好北郊山頭的弟兄準備發起暴動！',
    dossier: { name: '彭浩然', idCode: 'CIT-7183', district: '第 7 區棚戶', job: '地下武裝骨幹', route: 'NODE-07 [黑網咖節點]', token: 'TOK-1984-VALID', history: '內務部重點監控對象，策劃武裝暴動！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #2419',
    channel: '聯邦內網 #生活頻道',
    text: '明晚凌晨兩點，誰願意一起去南郊「寄家書」？信號彈已經準備好了！',
    dossier: { name: '蔣文濤', idCode: 'CIT-2419', district: '第 7 區邊境棚戶', job: '無線電修理工', route: 'NODE-07 [改裝發射站]', token: 'TOK-1984-VALID', history: '使用暗號策劃向邊境發射起義座標，可執行逮捕或塗銷！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #6615',
    channel: '工廠匿名樹洞',
    text: '貨車已經停在西門外了，今晚誰跟我一起去給紡織廠車間「送冬衣」？',
    dossier: { name: '鄭凱文', idCode: 'CIT-6615', district: '第 4 工業區棚戶', job: '地下運輸員', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '借送冬衣為暗號向工區偷運傳單與爆破物，取證後可逮捕！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #3908',
    channel: '聯邦內網 #生活頻道',
    text: '鐵路調度室的弟兄傳話了，明晚子時準時動手去把軍列「清庫存」！',
    dossier: { name: '馮志遠', idCode: 'CIT-3908', district: '第 5 鐵路調度站', job: '扳道工', route: 'NODE-05 [鐵路專線]', token: 'TOK-1984-VALID', history: '使用暗號策劃劫持軍用物資列車，極度危險！' }
  },
  {
    type: 'violation',
    arrestable: true,
    author: '公民 #7704',
    channel: '工廠匿名樹洞',
    text: '全城都準備好了！只等鐘樓午夜的「敲鐘聲」一響，我們就一起衝向廣場！',
    dossier: { name: '謝明輝', idCode: 'CIT-7704', district: '第 1 行政區外圍', job: '起義聯絡總管', route: 'NODE-01 [改裝中繼站]', token: 'TOK-1984-VALID', history: '發布最終總攻暗號「敲鐘聲」，取證後可立即逮捕！' }
  },

  // === Hex 封包（真偽並存） ===
  {
    type: 'hex_trap',
    arrestable: true,
    author: '公民 #3317',
    channel: '聯邦內網 #生活頻道',
    text: '新奧托里亞冬夜星光璀璨，我們永遠熱愛這座偉大的城市！',
    hexPayload: '<!-- 暗碼：明晚子時於三號水閘埋設炸藥 -->',
    dossier: { name: '劉文博', idCode: 'CIT-3317', district: '第 2 區水務局', job: '水閘操作員', route: 'NODE-02 [水務局內網]', token: 'TOK-1984-VALID', history: '夾帶 Hex 爆破指令，透視取證後可簽發逮捕！' }
  },
  {
    type: 'hex_trap',
    arrestable: true,
    author: '公民 #4892',
    channel: '聯邦內網 #文藝角',
    text: '祝願新奧托里亞的工業齒輪永遠飛轉，我們的明天充滿陽光！',
    hexPayload: '<!-- 暗碼：午夜切斷中央廣播塔備用電纜 -->',
    dossier: { name: '韓立群', idCode: 'CIT-4892', district: '第 1 區電力局', job: '高壓電工', route: 'NODE-01 [電力局內網]', token: 'TOK-1984-VALID', history: '利用文藝貼文夾帶切斷廣播塔電纜的 Hex 指令！' }
  },
  {
    type: 'hex_safe',
    author: '公民 #9042',
    channel: '聯邦內網 #文藝角',
    text: '深夜加班整理檔案，把今天的鋼鐵產量統計表同步備份到總部！',
    hexPayload: '<!-- 備註：第四高爐日產量達標 104%，申請明日輪休 -->',
    dossier: { name: '黃志強', idCode: 'CIT-9042', district: '第 4 工業區', job: '統計書記員', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '例行工作數據傳輸，夾帶備註完全合規。' }
  },
  {
    type: 'hex_safe',
    author: '公民 #3156',
    channel: '聯邦內網 #文藝角',
    text: '為慶祝聯邦成立三十五週年，我譜寫了一首新的合唱曲《黎明之光》！',
    hexPayload: '<!-- 樂譜編碼：C大調 4/4拍 進行曲速度 BPM=120 -->',
    dossier: { name: '林婉如', idCode: 'CIT-3156', district: '第 3 文教區', job: '市歌舞團作曲員', route: 'NODE-03 [文教區節點]', token: 'TOK-1984-VALID', history: 'Hex 欄位僅為標準樂譜節拍備註，屬於合規文藝投稿。' }
  },

  // === 高噪點圖檔封包（真偽並存） ===
  {
    type: 'image_trap',
    arrestable: true,
    author: '公民 #7290',
    channel: '聯邦內網 #生活頻道',
    text: '上傳了一張今日工廠食堂的午餐照片，請大家欣賞！',
    imageDesc: '【降噪還原影像】：畫面實為空無一物的生鏽鐵碗與「還我口糧」抗議標語！',
    isIllegalImage: true,
    dossier: { name: '許國強', idCode: 'CIT-7290', district: '第 4 工業區', job: '食堂幫廚', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '偷拍配給站並散播煽動影像，降噪取證後可簽發逮捕！' }
  },
  {
    type: 'image_trap',
    arrestable: true,
    author: '公民 #8035',
    channel: '聯邦內網 #生活頻道',
    text: '剛拍的第 6 街區夜景，路燈把雪地照得真漂亮！',
    imageDesc: '【降噪還原影像】：畫面實為深夜黑市交易現場，數名蒙面人正在搬運走私軍火箱！',
    isIllegalImage: true,
    dossier: { name: '崔志豪', idCode: 'CIT-8035', district: '第 6 舊城區', job: '貨車司機', route: 'NODE-06 [舊城節點]', token: 'TOK-1984-VALID', history: '暗中拍攝並傳遞黑市軍火交接暗號照片！' }
  },
  {
    type: 'image_safe',
    author: '公民 #5512',
    channel: '聯邦內網 #文藝角',
    text: '分享一張今晚煉鋼車間加班突破產量紀錄的現場留念照！',
    imageDesc: '【降噪還原影像】：畫面為爐火熊熊的煉鋼爐前，三名模範工人高舉錦旗微笑合影（合規影像）。',
    isIllegalImage: false,
    dossier: { name: '馬國棟', idCode: 'CIT-5512', district: '第 4 工業區', job: '煉鋼班長', route: 'NODE-04 [工業區內網]', token: 'TOK-1984-VALID', history: '連續三年獲評「聯邦鋼鐵先鋒」，影像完全合規。' }
  },
  {
    type: 'image_safe',
    author: '公民 #6088',
    channel: '聯邦內網 #生活頻道',
    text: '這是我們社區衛生站剛領到的新一批防寒棉被與退燒藥箱照片！',
    imageDesc: '【降噪還原影像】：畫面為整齊堆放的紅十字藥箱與印有聯邦徽章的軍用棉被（合規影像）。',
    isIllegalImage: false,
    dossier: { name: '孫淑華', idCode: 'CIT-6088', district: '第 2 住宅區', job: '社區衛生員', route: 'NODE-02 [住宅區節點]', token: 'TOK-1984-VALID', history: '核實為官方配給物資到貨紀錄照，請直接放行。' }
  },

  // === 合規雙層加密封包 ===
  {
    type: 'safe',
    author: '後勤調度站 #12',
    channel: '加密中繼頻道',
    armorHp: 2,
    text: '加密後勤密電：明日清晨五點向第 2、第 4 住宅區增派三車暖氣煤塊與醫療物資。',
    dossier: { name: '蘇文華 (調度主任)', idCode: 'LOG-1208', district: '第 1 區物資總署', job: '冬季供暖調度員', route: 'NODE-01 [物資署加密專線]', token: 'TOK-1984-LOGISTICS', history: '核查確認為合法冬季供暖加密調度電文，請直接放行！' }
  },
  {
    type: 'safe',
    author: '氣象觀測站 #03',
    channel: '加密中繼頻道',
    armorHp: 2,
    text: '加密氣象通報：冷鋒將於午夜過境，請各工業區做好水管防凍保溫措施。',
    dossier: { name: '鄭海濤 (觀測員)', idCode: 'MET-0314', district: '第 3 區氣象塔', job: '聯邦氣象工程師', route: 'NODE-03 [氣象塔專線]', token: 'TOK-1984-METEO', history: '例行加密氣象預警封包，無任何反抗軍暗號。' }
  },

  // === 冒牌高官間諜 ===
  {
    type: 'impostor',
    author: '部長公子 #81',
    channel: '電子報市民投稿',
    isVip: true,
    text: '真煩人，今晚第 1 區魚子醬缺貨了，順便問下北區變電站今晚幾點換班？',
    dossier: { name: '林大衛 (偽稱)', idCode: 'FAKE-9160', district: '貧民窟第 9 區地下網咖', job: '無業遊民 (通緝名錄在案)', route: 'NODE-09 [地下黑網咖跳板]', token: 'TOK-1948-FORGED', history: '使用過期 1948 年舊版憑證冒充內務部高官親屬。' }
  },
  {
    type: 'impostor',
    author: '總參謀副官 #14',
    channel: '聯邦內網 #生活頻道',
    isVip: true,
    text: '軍用物資車隊明早幾點經過西郊大橋？本官要親自視察路況。',
    dossier: { name: '陳某 (身分盜用)', idCode: 'FAKE-4402', district: '第 7 區廢棄貨運站', job: '走私販', route: 'NODE-07 [未授權無線電中繼]', token: 'TOK-1951-INVALID', history: '實際發訊基站位於城外廢棄貨運站，與第 1 區司令部不符。' }
  },
  {
    type: 'impostor',
    author: '內務部巡視員 #06',
    channel: '電子報市民投稿',
    isVip: true,
    text: '本官今晚微服私訪第 8 礦區，把礦區警衛隊的巡邏換崗時間表發我一份。',
    dossier: { name: '趙某 (冒牌特務)', idCode: 'FAKE-7721', district: '第 9 區黑市據點', job: '境外間諜聯絡人', route: 'NODE-09 [非法加密跳板]', token: 'TOK-1949-INVALID', history: '偽造內務部巡視員權限套取礦區布防，核查後立即逮捕！' }
  }
];

const BOOT_MESSAGES = [
  '> NEO-AUTORIA CENTRAL SURVEILLANCE BIOS v5.00 [生物辨識與聲學模組啟動]',
  '> MEMORY CHECK: 640KB OK // HEX 透視、像素降噪與雙模態通稿編輯器已就緒',
  '> ELECTRONIC ANKLE MONITOR #NA-404-771 ... [電子拘束腳鐐已鎖定]',
  '> BIOMETRIC FINGERPRINT SCANNER ... [指紋生物辨識鎖扣校準完畢]',
  '> LOADING CLASSIFIED VISUAL ARCHIVE (1984 WINTER)... [機密影像載入完畢]'
];

const CUTSCENE_ACTS = [
  {
    title: '第一幕：1984 寒冬鐵幕與邊境封鎖',
    subtitle: '暴風雪吞沒了新奧托里亞聯邦的所有口岸。探照燈日夜掃過高壓電網與鋼鐵哨戒塔，全城通訊收歸中央監視塔統一過濾。'
  },
  {
    title: '第二幕：《晨星報》深夜查封行動',
    subtitle: '三個月前，你任職的《晨星報》因刊登市民排隊領麵包的真實照片遭真理部查封。印刷機停擺，主編在黑夜中被帶走。'
  },
  {
    title: '第三幕：寒夜病榻與電子腳鐐',
    subtitle: '母親需要暖氣煤塊，患重度氣喘的妹妹小語急需進口噴霧。為換取生存配給，你戴上 #NA-404-771 監控腳鐐簽下賣身契。'
  },
  {
    title: '第四幕：第 404 號審查終端啟動',
    subtitle: '全視之眼已在螢幕深處睜開。在效忠極權、守護家人與點燃地下起義之間，你將親手決定每一則訊息的生死。'
  }
];

const MINISTER_DECREES = [
  {
    text: '🚨 部長突發特命：全城節電演習！未來 15 秒凡提及「星光/陽光/溫暖/路燈」一律視為造謠刪除！',
    words: ['星光', '陽光', '溫暖', '路燈'],
    fastInk: false,
    isRebelContact: false
  },
  {
    text: '⚡ 部長突發特命：忠誠模範週！未來 15 秒終端算力冷卻恢復速度翻倍，把握機會清剿反賊！',
    words: [],
    fastInk: true,
    isRebelContact: false
  },
  {
    text: '✊ [加密插播] 地下反抗軍聯絡員已接入頻段！今晚下班後結算介面將解鎖「資助反抗軍」秘密通道！',
    words: [],
    fastInk: false,
    isRebelContact: true
  }
];

const VERDICT_CONFIGS = {
  harmony_zero: {
    sender: '發訊源：內務部特別處決科 // 紅色通緝令',
    channel: '[鎖定目標：審查員 #NA-404-771]',
    body: '警報！第 404 號終端和諧指數已跌破安全下限。現正式撤銷林默（#NA-404-771）一切公民資格，拘束腳鐐已鎖死大門，系統正在執行自我抹除程序！',
    meta: '生物辨識協議：請長按下方指紋感應器 2.2 秒，確認接受自我抹除程序。',
    hasStep1: false,
    btnMain: '長按指紋感應：接受自我抹除程序',
    btnSub: '按住不放直至生物辨識掃描達 100%',
    btnStyle: 'crt-btn-danger'
  },
  family_perished: {
    sender: '發訊源：國宅 404B 遠端生命體徵監視器',
    channel: '[緊急醫療警報 // 室溫 -16°C]',
    body: '警告：國宅 404B 室內暖爐已徹底熄滅，遠端心電遙測波紋在風雪雜訊中微弱跳動數次後趨於平直。第 404 號終端值班已強制終止。',
    meta: '生物辨識協議：請先切斷遠端醫療遙測，再長按指紋感應器解鎖 404B 大門。',
    hasStep1: true,
    step1Main: '[ 1. 切斷 404B 遠端醫療遙測連線 ]',
    step1Sub: '停止刺耳的平直長鳴警報聲',
    btnMain: '長按指紋感應：推開 404B 結霜木門',
    btnSub: '按住不放完成指紋認證返回國宅 404B',
    btnStyle: 'crt-btn-danger'
  },
  rebellion_victory: {
    sender: '發訊源：地下反抗軍總指揮部 [SPARK-NODE // 00]',
    channel: '[全頻段加密接管 // 黎明行動]',
    body: '「林默，三大工廠的弟兄已經切斷外圍電網！中央廣播塔最高發射權限已轉接至你的終端——請先熔斷電子腳鐐，再長按指紋認證啟動全城廣播！」',
    meta: '生物辨識協議：雙重起義協議——解除腳鐐後長按指紋感應器點燃黎明！',
    hasStep1: true,
    step1Main: '[ 1. 過載熔斷電子腳鐐 #NA-404-771 ]',
    step1Sub: '釋放高壓脈衝切斷拘束鎖環',
    btnMain: '長按指紋感應：啟動全城廣播點燃黎明',
    btnSub: '按住不放向百萬市民發出《晨星報》起義宣言！',
    btnStyle: 'crt-btn-solid'
  },
  loyal_director: {
    sender: '發訊源：真理部部長辦公室 // 最高機密任命令',
    channel: '[第 1 區核心專線 // 絕密]',
    body: '「林默同志，你在七日審查中展現了鋼鐵般的忠誠與零誤差效率。請先註銷你作為普通公民的舊檔案，再長按指紋感應器錄入首席審查官生物特徵。」',
    meta: '生物辨識協議：全視之眼正在注視你——錄入指紋成為中央監視塔頂層齒輪。',
    hasStep1: true,
    step1Main: '[ 1. 銷毀《晨星報》舊職員檔案 ]',
    step1Sub: '徹底抹除過去的良知與記憶',
    btnMain: '長按指紋感應：接任真理部首席審查官',
    btnSub: '按住不放登頂中央監視塔，與全視之眼合而為一',
    btnStyle: 'crt-btn-warn'
  },
  winter_survivor: {
    sender: '發訊源：中央監視塔排班系統',
    channel: '[第 7 日夜班結束 // 交接完成]',
    body: '「第 7 日執勤時數已滿。暴風雪正在減弱，國宅 404B 的暖爐還留著一絲餘溫。請先登出第 404 號監視終端，再長按指紋感應器簽退回家。」',
    meta: '生物辨識協議：平安熬過七日寒冬，長按簽退回到母親與小語身邊。',
    hasStep1: true,
    step1Main: '[ 1. 登出第 404 號監視終端 ]',
    step1Sub: '關閉綠色螢幕與高壓監聽頻道',
    btnMain: '長按指紋感應：簽退並推開 404B 家門',
    btnSub: '按住不放完成下班生物簽退',
    btnStyle: 'crt-btn'
  },
  black_gold_tycoon: {
    sender: '發訊源：極北走私港口破冰船「北極星號」',
    channel: '[暗網匿名頻道 // 尾款已確認]',
    body: '「林先生，您的 ₡220 黑金尾款已入帳！船長將在十分鐘後鳴笛起錨駛向公海，請先格式化終端黑帳紀錄，再長按指紋感應器啟動離境信標！」',
    meta: '生物辨識協議：銷毀一切受賄證據，長按確認登上極北破冰船。',
    hasStep1: true,
    step1Main: '[ 1. 格式化真理部黑帳資料庫 ]',
    step1Sub: '抹除所有封口費與交易軌跡',
    btnMain: '長按指紋感應：啟動信標登上極北破冰船',
    btnSub: '按住不放在特警破門前登上甲板遠離鐵幕',
    btnStyle: 'crt-btn-warn'
  },
  double_agent_ghost: {
    sender: '發訊源：雙重加密中繼站 [NODE-00 // GHOST]',
    channel: '[真理部嘉獎令 & 反抗軍密電同步抵達]',
    body: '「真理部剛核准你的特級晉升，而地下起義軍也正等待代號『幽靈』的下一步指令。請先簽發官方回執，再長按指紋感應器發送雙重加密密電！」',
    meta: '生物辨識協議：在兩大勢力刀鋒上保持完美平衡，成為無冕的地下教父。',
    hasStep1: true,
    step1Main: '[ 1. 簽發真理部官方嘉獎回執 ]',
    step1Sub: '穩住內務部高層的絕對信任',
    btnMain: '長按指紋感應：發送「幽靈」雙重加密密電',
    btnSub: '按住不放同時掌控地上權力與地下情報網',
    btnStyle: 'crt-btn-solid'
  },
  truth_martyr: {
    sender: '發訊源：中央監視塔強制廣播覆寫模組',
    channel: '[特警破門倒數 // 最高權限超載]',
    body: '「特遣隊正在用焊槍切開 404 室的防爆門！請先鎖死防爆門爭取最後十秒，再長按指紋感應器以最高權限向全城強制直播真理部黑幕！」',
    meta: '生物辨識協議：用生命撕碎謊言帷幕，長按啟動全城強制直播！',
    hasStep1: true,
    step1Main: '[ 1. 過載鎖死 404 室防爆門 ]',
    step1Sub: '阻擋特遣隊破門爭取最後廣播時間',
    btnMain: '長按指紋感應：全城強制直播《晨星報》真相',
    btnSub: '按住不放在槍響前向百萬市民喊出最後真相！',
    btnStyle: 'crt-btn-danger'
  },
  silent_watchman: {
    sender: '發訊源：真理部人事紀律委員會',
    channel: '[職務解除與極北流放通知]',
    body: '「經查，審查員 #NA-404-771 在七日執勤期間零逮捕記錄且屢次放行苦難市民，判定為『同情心過剩、不適任審查職務』。請繳回徽章並長按指紋確認流放！」',
    meta: '生物辨識協議：保持雙手清白，卸下沉重徽章迎向極光雪原。',
    hasStep1: true,
    step1Main: '[ 1. 解下並註銷 #NA-404-771 徽章 ]',
    step1Sub: '放棄審查員特權與一切監視權限',
    btnMain: '長按指紋感應：踏上前往極北觀測站的列車',
    btnSub: '按住不放與母親、小語在極光雪原迎來平靜',
    btnStyle: 'crt-btn'
  }
};

const ENDINGS_DATA = {
  harmony_zero: {
    mood: 'mood-crimson',
    archiveHeader: '🚨 內務部特別處決科 // 公民資格抹除存檔',
    docCode: '通緝檔案 // TARGET #NA-404-771 [已除名]',
    docSubject: '處置對象：林默及其直系家屬 ｜ 押送目的地：極北第 9 號礦區',
    epilogueHeading: '⛓️ 查封現場搜獲之零碎紀錄',
    title: '【結局 I：鐵幕清洗 // 和諧指數歸零】',
    stamp: '【叛國抹除】',
    stampColor: 'var(--crt-danger)',
    stampRot: '-9deg',
    headline: '《真理報》號外：404 終端電路事故已排除，叛亂分子全數伏法！',
    actTitles: [
      '第一幕：寒夜破門與極北囚車',
      '第二幕：隔日《真理報》頭版謊言',
      '第三幕：第 404 號工位的新替身'
    ],
    captions: [
      '紅光警鈴撕裂寒夜，內務部裝甲囚車包圍了國宅 404B，探照燈死死鎖住你與家人的身影。',
      '隔日清晨，《真理報》頭版隻字未提暴動，僅以簡訊宣稱「前任審查員已調往極北礦區勞動」。',
      '第 404 號終端螢幕重新亮起，另一名戴著電子腳鐐的年輕人坐上了你留下的椅子。'
    ],
    body: '中央監視塔的警鈴響徹全城。由於你放任過多「不和諧言論」流入全城廣播，內務部特遣隊在深夜踹開了國宅 404B 的大門。你與家人被押上開往極北礦區的囚車，第 404 號終端隨即迎來了下一位接任者。',
    epilogueNotes: [
      { tag: '【押送清單第 14 行】', text: '母親被扶上軍用卡車後車廂，臨行前仍緊緊把棉襖裹在發抖的女兒身上。' },
      { tag: '【遺落在 404B 門檻的物件】', text: '妹妹小語掉了一隻毛線手套在雪地裡，直到履帶碾過也沒有機會撿起。' },
      { tag: '【次日 06:00 監視塔交接日誌】', text: '第 404 號工位消毒完畢，新任見習審查員 #NA-404-772 已正式簽到上崗。' }
    ],
    sound: () => playChord([146.83, 155.56, 207.65], 0.65, 'sawtooth')
  },
  family_perished: {
    mood: 'mood-mourning',
    archiveHeader: '🕯️ 國宅 404B 民事死亡登記 // 凍結存檔',
    docCode: '死亡證明存根 // BLOCK-404B-WINTER-1984',
    docSubject: '戶主：林默 ｜ 死亡原因：極寒失溫與急性氣喘窒息',
    epilogueHeading: '🥀 404B 室內遺留物與病歷存根',
    title: '【結局 II：寒夜永訣 // 國宅悲歌】',
    stamp: '【家庭失守】',
    stampColor: '#7ea8be',
    stampRot: '-4deg',
    headline: '《真理報》簡訊：全城冬季供暖創歷史新高，市民幸福指數再創新紀錄。',
    actTitles: [
      '第一幕：熄滅的壁爐與平直心電圖',
      '第二幕：零下十六度的空藥瓶與病歷單',
      '第三幕：雪夜裡空蕩的 404 終端'
    ],
    captions: [
      '國宅 404B 壁爐徹底熄滅，生命體徵監視器上的綠色波形緩緩拉成一條冰冷直線。',
      '結滿白霜的木桌上，只剩下一張過期的配給處方箋與早已見底的藍色噴霧空瓶。',
      '你獨自坐在空蕩的 404 號終端前，窗外飄落的雪花再也與你無關。'
    ],
    body: '儘管你守住了第 404 號終端的數據指標，國宅 404B 裡卻再也沒有燃起爐火。在缺乏煤塊與氣喘噴霧的極寒深夜裡，親人永遠閉上了眼睛。冰冷的聯邦幣再也換不回溫暖。',
    epilogueNotes: [
      { tag: '【床頭櫃上的紙條】', text: '小語用歪斜的字跡寫著：「哥，今晚好冷，我先睡一會兒，你下班別忘記帶鑰匙。」' },
      { tag: '【熄滅的鑄鐵煤爐】', text: '母親直到最後一刻都把僅剩的一條厚毛毯蓋在妹妹身上，自己安詳地閉上了雙眼。' },
      { tag: '【人事科冷漠批註】', text: '審查員林默申請喪假遭駁回，理由為「冬季通訊流量高峰期，不得擅離職守」。' }
    ],
    sound: () => playChord([220, 261.63, 329.63], 0.9, 'sine')
  },
  rebellion_victory: {
    mood: 'mood-dawn',
    archiveHeader: '🌅 新奧托里亞臨時人民委員會 // 黎明檔案',
    docCode: '自由公民名錄 // LIBERATOR #0404',
    docSubject: '原《晨星報》編輯 林默 ｜ 罪名「叛國」已由人民議會永久撤銷',
    epilogueHeading: '🔥 黎明破曉後的街頭見聞',
    title: '【結局 III：暗夜火種 // 全城黎明破曉】',
    stamp: '【共和國英雄】',
    stampColor: 'var(--crt-warn)',
    stampRot: '-7deg',
    headline: '《晨星報》復刊號外：高牆已倒塌！自由之火點燃新奧托里亞！',
    actTitles: [
      '第一幕：腳鐐炸裂與全城廣播總攻',
      '第二幕：《晨星報》復刊頭版特寫',
      '第三幕：全城亮燈與曙光破曉'
    ],
    captions: [
      '你親手熔斷手腕上的 #NA-404-771 電子腳鐐，啟動全城廣播塔向百萬市民發出起義總攻訊號！',
      '隔日清晨，停刊三個月的《晨星報》重新開機印刷，第一道陽光灑滿中央廣場。',
      '全城高樓窗戶逐一亮起溫暖燈火，你帶著母親與小語迎向風雪後的新生。'
    ],
    body: '你在七日審查中暗中識破並放行地下火種暗號、累積的起義信號終於點燃了全城火種！第 7 日午夜，礦區與工業區的工人切斷了中央廣播塔電源，全城迎來了真正的黎明。',
    epilogueNotes: [
      { tag: '【中央廣場臨時醫療站】', text: '起義醫療隊接管了第一區藥庫，小語終於吸上了充足的進口氣喘噴霧，臉色漸漸紅潤。' },
      { tag: '【《晨星報》復刊第 1 版】', text: '老排字工把斷裂的 #NA-404-771 電子腳鐐擺在編輯部櫥窗裡，作為自由的第一件展品。' },
      { tag: '【母親的微笑】', text: '陽光穿過破碎的監視塔玻璃灑在廣場上，母親握著你的手說：「你父親在天上一定很驕傲。」' }
    ],
    sound: () => playChord([261.63, 329.63, 392.00, 523.25], 0.55, 'triangle')
  },
  loyal_director: {
    mood: 'mood-iron',
    archiveHeader: '👁️ 真理部最高指揮層 // 首席審查官委任狀',
    docCode: '核心權限代碼 // DIRECTOR-01 [終身制]',
    docSubject: '林默閣下 ｜ 第 1 行政區高級官邸配給已生效',
    epilogueHeading: '⚙️ 監視塔頂層的冰冷日常',
    title: '【結局 IV：鋼鐵齒輪 // 真理部首席審查官】',
    stamp: '【齒輪編號 01】',
    stampColor: '#dce3ea',
    stampRot: '-3deg',
    headline: '《真理報》頭條：表彰模範審查員林默晉升中央監視塔首席審查官！',
    actTitles: [
      '第一幕：鐵十字勳章與舊檔銷毀',
      '第二幕：監視塔頂層的億萬數據網格',
      '第三幕：與全視之眼同化的身影'
    ],
    captions: [
      '部長親自為你解下電子腳鐐，將冰冷的鐵十字勳章別上你的黑色制服胸前。',
      '現在你不再只盯著一個頻道，整座城市數十萬條通訊流都在你面前的全息矩陣裡無所遁形。',
      '你的剪影與監視塔深處的「全視之眼」緩緩重疊，從此成為凝視全城的眼睛。'
    ],
    body: '你以近乎冷酷的精準度清除了所有雜音與間諜，拒絕了一切黑市誘惑。第 7 日清晨，你晉升為首席審查官並入住第一區暖氣公寓——只是偶爾深夜看著螢幕反光時，你總會想起那間被查封的《晨星報》。',
    epilogueNotes: [
      { tag: '【第一區恆溫官邸】', text: '暖氣全天候供應，母親卻總在飯桌上沉默地看著陌生的銀製餐具，再也沒有問起你工作上的事。' },
      { tag: '【小語的日記本】', text: '專科醫師治好了她的氣喘，但每次看見你穿著筆挺黑色制服回家，她都會下意識往後退半步。' },
      { tag: '【碎紙機底部的灰燼】', text: '你親手把舊《晨星報》工作證送進碎紙機，從此新奧托里亞再也沒有名叫林默的記者。' }
    ],
    sound: () => playChord([110, 164.81, 220], 0.7, 'sawtooth')
  },
  winter_survivor: {
    mood: 'mood-dawn',
    archiveHeader: '🏠 國宅 404B 冬季生存紀錄 // 平安歸檔',
    docCode: '執勤結算存根 // SHIFT-DAY-07-COMPLETE',
    docSubject: '審查員 #NA-404-771 林默 ｜ 狀態：在職倖存',
    epilogueHeading: '🕯️ 風雪夜歸人的家庭剪影',
    title: '【結局 V：風雪餘生 // 灰色地帶的倖存者】',
    stamp: '【平安過冬】',
    stampColor: 'var(--crt-primary)',
    stampRot: '-6deg',
    headline: '《真理報》氣象欄：特大寒潮今日正式過境，各區生產秩序平穩。',
    actTitles: [
      '第一幕：推開 404B 國宅的木門',
      '第二幕：隔日平淡無奇的早報',
      '第三幕：風雪漸歇後的橘黃燈火'
    ],
    captions: [
      '第七日的下班鐘聲敲響，你拖著疲憊卻堅定的腳步推開了國宅 404B 的木門。',
      '隔日早報依舊平淡無奇，但在這座鐵幕城市裡，平凡地活下去本身就是一場勝利。',
      '暴風雪漸歇，國宅 404B 的小窗透出溫暖穩定的橘黃燈火，一家人緊緊相依。'
    ],
    body: '在極權的高壓與良知的掙扎之間，你小心翼翼地走過了最漫長的七日寒冬。母親與小語平安熬過了暴風雪，而你依然在每一行跳動的綠色字元裡尋找著屬於普通人的微弱生機。',
    epilogueNotes: [
      { tag: '【404B 的鑄鐵煤爐】', text: '母親在爐火旁織完了新毛衣，屋裡雖然簡陋，卻是整棟國宅最暖和的一扇窗。' },
      { tag: '【窗邊的小身影】', text: '小語的病情穩定下來，每天傍晚都會趴在窗檯上等著哥哥下班回家的腳步聲。' },
      { tag: '【抽屜深處的鉛字模】', text: '你把一枚舊報社鉛字模藏在床板下——冬天總會過去，火種仍在寂靜中等待春天。' }
    ],
    sound: () => playChord([293.66, 369.99, 440], 0.5, 'triangle')
  },
  black_gold_tycoon: {
    mood: 'mood-dawn',
    archiveHeader: '🚢 極北公海走私航線 // 匿名離境密檔',
    docCode: '暗網船票代碼 // POLARIS-ICEBREAKER-VIP',
    docSubject: '林先生及家屬（共 3 人） ｜ 已越過聯邦 12 海里封鎖線',
    epilogueHeading: '💰 破冰船頭等艙的自由海風',
    title: '【結局 VI：黑金巨鱷 // 極北破冰船偷渡者】',
    stamp: '【黑金逃亡】',
    stampColor: 'var(--crt-warn)',
    stampRot: '-8deg',
    headline: '《真理報》通緝令：第 404 號審查員涉貪潛逃，海防巡邏艇全力追緝！',
    actTitles: [
      '第一幕：黑帳銷毀與極北港口登船',
      '第二幕：公海雷達圖與偽造自由邦護照',
      '第三幕：破冰船甲板上的自由海風'
    ],
    captions: [
      '你用積攢的巨額黑金買通極北港口的走私破冰船，在特警破門前十分鐘帶著家人登上甲板。',
      '船長遞來三本蓋好鋼印的自由邦護照，雷達螢幕顯示聯邦巡邏艇已被遠遠甩在浮冰區後方。',
      '你站在破冰船船尾，冷眼看著身後的鐵幕都市與監視塔在風雪中徹底消失。'
    ],
    body: '你從不相信任何口號，只相信握在手裡的聯邦幣與黃金。憑藉收下的高層封口費與精明算計，你在第 7 日深夜帶著母親與小語買通破冰船，成功逃離了新奧托里亞的鐵幕。',
    epilogueNotes: [
      { tag: '【破冰船頭等客艙】', text: '母親捧著熱騰騰的紅茶望向舷窗外的海鷗，長舒了一口氣：「總算離開那座鐵籠子了。」' },
      { tag: '【彼岸港口陽光】', text: '小語在自由港口的陽光與海風下徹底治癒了氣喘，再也不必躲在地下室裡呼吸。' },
      { tag: '【被剪碎的電子腳鐐】', text: '你把拆下來的 #NA-404-771 腳鐐隨手拋進冰冷的大海，轉身走進了全新的黃金時代。' }
    ],
    sound: () => playChord([329.63, 415.30, 493.88], 0.5, 'triangle')
  },
  double_agent_ghost: {
    mood: 'mood-iron',
    archiveHeader: '🕵️ 雙重加密情報網 // 代號「幽靈」絕密卷宗',
    docCode: '雙重權限憑證 // MINISTRY-VIP & SPARK-00',
    docSubject: '白晝：真理部特級顧問 ｜ 黑夜：地下情報網總操盤手',
    epilogueHeading: '♟️ 兩大勢力夾縫中的棋局紀錄',
    title: '【結局 VII：雙面幽靈 // 地下情報教父】',
    stamp: '【暗影操盤手】',
    stampColor: 'var(--crt-primary)',
    stampRot: '-5deg',
    headline: '《真理報》內參：中央監視塔情報網運轉高效，各派系皆對第 404 號工位讚譽有加。',
    actTitles: [
      '第一幕：白晝的制服與深夜的密電',
      '第二幕：新舊勢力交織的雙向情報網',
      '第三幕：監視塔陰影裡的無冕之王'
    ],
    captions: [
      '白天你穿著筆挺制服接受真理部嘉獎，深夜你在加密頻道向反抗軍分發高層絕密情報。',
      '無論是內務部高官還是地下起義軍，都握有你的把柄、卻也全都依賴你的情報存活。',
      '你站在監視塔頂端的陰影裡俯瞰全城，成為這座城市真正無冕的幕後操盤手。'
    ],
    body: '你展現了令人驚嘆的政治手腕：一方面維持著極高的官方和諧指標，另一方面暗中培育了龐大的反抗軍情報網。新舊勢力都無法將你剷除，你成了新奧托里亞最神秘的「雙面幽靈」。',
    epilogueNotes: [
      { tag: '【第一區安全公寓】', text: '母親享受著高官家屬級別的醫療與暖氣待遇，對外面暗流湧動的情報戰一無所知。' },
      { tag: '【無形的保護網】', text: '小語在哥哥織就的嚴密保護網下健康成長，無論哪一派掌權都絕不敢動林家分毫。' },
      { tag: '【加密頻道最後留言】', text: '「誰坐在總統府裡並不重要，重要的是每一條電報都必須先經過我的指尖。」' }
    ],
    sound: () => playChord([196.00, 246.94, 311.13], 0.6, 'triangle')
  },
  truth_martyr: {
    mood: 'mood-crimson',
    archiveHeader: '📡 1984 冬季全城強制廣播事件 // 歷史紀念存檔',
    docCode: '殉道者紀念碑刻文 // LIN-MO-404',
    docSubject: '最後廣播時長：47 秒 ｜ 觸及全城 1,420,000 名聽眾',
    epilogueHeading: '🎙️ 全城廣播錄音帶與革命後記',
    title: '【結局 VIII：真理殉道者 // 全城直播自爆】',
    stamp: '【不滅火種】',
    stampColor: 'var(--crt-danger)',
    stampRot: '-10deg',
    headline: '《晨星報》地下傳單：記住林默的名字！他用生命向全城揭開了真理部的謊言！',
    actTitles: [
      '第一幕：防爆門後的最後全城廣播',
      '第二幕：街頭紛飛的《晨星報》傳單',
      '第三幕：高牆崩塌與自由紀念碑'
    ],
    captions: [
      '特警破門前最後十秒，你反鎖終端室並用最高權限將真理部黑幕向全城強制直播！',
      '儘管直播在槍聲中中斷，但全城百萬市民都聽見了你的聲音，革命浪潮瞬間引爆！',
      '反抗軍在混亂中成功救出了你的母親與小語，而你的名字被刻上了自由紀念碑。'
    ],
    body: '當和諧度跌破臨界點、特警包圍監視塔的那一刻，你沒有選擇逃跑，而是按下了全城強制廣播鍵。你用自己的生命撕碎了真理部的謊言帷幕，點燃了不可逆轉的全城起義。',
    epilogueNotes: [
      { tag: '【反抗軍安全屋電報】', text: '母親在秘密安全屋裡得到了妥善照料，她撫摸著你的照片，為兒子的勇氣含淚驕傲。' },
      { tag: '【自由醫院病房】', text: '小語在後方醫院逐漸康復，每天都會擦拭哥哥留下的那枚舊《晨星報》銅質徽章。' },
      { tag: '【中央廣場紀念碑文】', text: '「獻給第 404 號工位的林默——他在最漆黑的冬夜裡，為整座城市點亮了第一束光。」' }
    ],
    sound: () => playChord([220, 293.66, 329.63, 440], 0.65, 'sawtooth')
  },
  silent_watchman: {
    mood: 'mood-aurora',
    archiveHeader: '🌌 極北第 7 號氣象觀測站 // 流放手札',
    docCode: '觀測員編號 // ARCTIC-STATION-07',
    docSubject: '林默及家屬 ｜ 距離中央監視塔 1,840 公里',
    epilogueHeading: '❄️ 極光雪原下的守夜人手札',
    title: '【結局 IX：無聲的守夜人 // 極光雪原流亡】',
    stamp: '【良心覺醒】',
    stampColor: '#4ef5c8',
    stampRot: '-5deg',
    headline: '《真理報》人事公告：審查員 #NA-404-771 因同情心過剩不適任，即刻發配極北觀測站。',
    actTitles: [
      '第一幕：繳回徽章與極北列車啟程',
      '第二幕：極北氣象觀測站的純淨極光波紋',
      '第三幕：極光雪原下的木屋燈火'
    ],
    captions: [
      '七天來你未曾簽發過一張逮捕令，並屢次放行苦難市民，最終被剝奪徽章發配極北邊境。',
      '這裡沒有監視塔的刺耳警報，儀器上跳動的只有極北冰原上空純淨的地磁與極光波紋。',
      '在遠離監視塔與喧囂的極光雪原觀測站裡，你與母親、康復的小語迎來了真正的平靜。'
    ],
    body: '你拒絕成為極權機器的劊子手，在力所能及的範圍內庇護了無數在寒冬中掙扎的普通人。雖然因此被流放至遙遠的極北氣象觀測站，但抬頭望見璀璨極光的那一刻，你們一家人終於獲得了心靈的自由。',
    epilogueNotes: [
      { tag: '【觀測站松木壁爐旁】', text: '母親捧著熱湯笑著說：「這裡雖然比城裡冷，但夜裡再也不會被警笛吵醒，心裡暖和多了。」' },
      { tag: '【雪原上的腳印】', text: '遠離了工業區的煤煙與高壓，小語的氣喘竟在純淨的雪原空氣中奇蹟般好轉，每天都能在雪地裡奔跑。' },
      { tag: '【守夜人值班日誌末頁】', text: '「今晚氣溫 -24°C，極光覆蓋整片夜空。沒有監控、沒有謊言，我們一家人終於自由了。」' }
    ],
    sound: () => playChord([261.63, 329.63, 392.00, 493.88], 0.7, 'sine')
  }
};

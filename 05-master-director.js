// [MODULE 05/05] 05-master-director.js — v11.0 電影級美術升級與真結局XIII六幕完整史詩版
// =========================================================================
// Neo-Autoria Terminal v11.0 — High-Craft Cinema & 18-Route Unified Engine
// 1. 移除開頭鄰里橋段，重製 8 幕高精細動態分鏡（體積探照燈、餘燼粒子、雨雪視差、磷光波形）
// 2. 真結局 XIII【晨星破曉・雙星並輝】擴充為 6 幕完整史詩電影過場 + 完整終局檔案
// 3. 18 條路線全階段單一真相來源（第7夜 / 午夜轉場 / 指紋判決 / 過場電影 / 終局報告 / 重看）
// =========================================================================
(function initNeoAutoriaV11MasterDirector() {
  // =======================================================================
  // 一、18 路線完整註冊表（含真結局 XIII 6 幕史詩分鏡劇本）
  // =======================================================================
  const ROUTE_OVERRIDES_18 = {
    twin_stars_dawn: {
      baseKey: 'twin_stars_dawn',
      num: 'XIII',
      shortName: '🌟 晨星破曉・雙星並輝（真結局）',
      mood: 'mood-hope',
      accent: '#ffd166',
      totalActs: 6,
      eveTitle: '🌟 第七日午夜 23:58 // 雙星共振頻段已全線鎖定',
      eveDesc: '塔內防爆閘門的控制燈轉為青金色，城市各區的閣樓窗戶正一盞接一盞亮起微光——灰鴿、老周與《晨星報》總編都在等待你按下最終同步鍵！',
      eveNote: '🌟 夜空中兩顆晨星交會出金色光暈，全城 12 座轉播塔同時進入待機共振狀態……',
      verdict: {
        sender: '發訊源：晨星雙星行動總指揮部 // 塔內外同步頻道',
        channel: '[最高機密・雙星共振鎖定]',
        body: '塔內密道與塔外光纖網已全數就緒！長按生物辨識感應區 2.2 秒，與老周、灰鴿及全城守護者同步點燃零流血黎明！',
        meta: '行動代號：TWIN STARS // 零流血全城光復與北境營救',
        btnMain: '🌟 啟動雙星共振全頻段黎明脈衝',
        btnSub: '長按 2.2 秒見證六幕史詩真結局',
        hint: '▼ 雙星軌道已交會！請按住金色諧振指紋 2.2 秒點亮全城破曉 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：零點雙星・十二塔同步共振',
          '第二幕：防爆閘開啟・不流血的繳械',
          '第三幕：雪原專列・北境歸來的總編',
          '第四幕：銅牌重掛・《晨星報》復刊特號',
          '第五幕：高牆傾頹・春日陽光下的重逢',
          '終章：晨星破曉・雙星並輝'
        ],
        captions: [
          '23:58 脈衝發出的一瞬，金色與青色雙星光環在夜空交會，全城 12 座轉播塔同時亮起晨星頻段，打破了長達數年的資訊封鎖。',
          '內務部吹哨者「灰鴿」從內部開啟監視塔防爆閘門，老周切斷特警武裝頻道；廣場上的年輕守衛在未開一槍的情況下整齊放下步槍。',
          '破曉金光灑滿北境雪原，一列懸掛晨星徽記的專列緩緩駛入中央車站，歷經七日審訊仍堅持不屈的總編沈默舟走下車廂。',
          '你親手卸下右腳踝上的電子拘束腳鐐，與總編一同推開《晨星報》報社大門，將擦拭一新的黃銅招牌重新掛上門楣。',
          '隔離高牆與鐵絲網被市民親手拆除，白鴿掠過蔚藍晴空；病癒的小語牽著母親的手，在開滿白色野花的廣場上奔向朝陽。',
          'TRUE ENDING XIII — 塔內之眼與塔外之火終成晨星，黑夜已盡，黎明長明。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 XIII // TRUE ENDING — 晨星雙星最高榮譽',
        docCode: '🪪 檔案狀態 // #NA-404-771 [晨星雙星・零流血全城光復]',
        docSubject: '對象：林默、沈默舟、老周、灰鴿及全城守護者',
        title: '結局 XIII：【晨星破曉・雙星並輝】',
        stamp: '【雙星並輝】',
        stampColor: '#ffd166',
        body: '零點鐘聲敲響時，塔內之眼與塔外之火在全城 12 座轉播塔同時共振。吹哨者「灰鴿」從內部開啟防爆閘門，老周切斷特警武裝指令，守衛在未開一槍的情況下平靜繳械。清晨第一縷陽光灑在中央廣場時，北境專列護送著活著的《晨星報》總編沈默舟歸來，而你在七日寒夜裡守護過的每一位普通市民都站在國宅樓下，共同點亮了新紀元的晨星燈火。',
        timeline: [
          '第 1～3 日：接通前任審查員繞道頻段，暗中護送小提琴家母女渡河並保存礦災血淚聯署。',
          '第 4～6 日：營救內務部吹哨者「灰鴿」，並與老周完成全城 12 座轉播塔秘密光纖並聯。',
          '第 7 日 23:58：執行「雙星共振」同步指令，零流血光復全城並營救出北境第七監獄總編！'
        ],
        epilogueNotes: [
          { tag: '🌟 林默（#NA-404-771）', text: '卸下電子拘束腳鐐後，你婉拒了臨時政府的高官任命，回到重新開張的《晨星報》編輯部擔任副總編，親手在門口掛回那塊被查封七天的銅牌。' },
          { tag: '🏠 母親與妹妹小語', text: '搬進陽光充足的新修繕公寓後，小語的氣喘在充足醫療照護下徹底康復；春季開學第一天，她背著新書包跑進了再也沒有禁書清單的校園。' },
          { tag: '🚛 老周與吹哨者「灰鴿」', text: '老周出任全城公共通訊委員會總工程師；「灰鴿」則公開了全部內務部物資黑帳，協助建立透明的民生配給監督制度。' },
          { tag: '🧥 陳科長（前內務部第三處處長）', text: '在聽證會上主動交出所有機密檔案並接受公正審判，服刑前託人轉交給你一張 1974 年《晨星報》創刊號剪報：「這一次，你們證明我是錯的。」' },
          { tag: '🎻 蘇菲母女與礦工遺孀', text: '《晨星報》復刊一週年那天，來自邊境電台的小提琴旋律響徹全城，礦工家屬聯署紀念碑在中央廣場落成——春天真的來了。' }
        ]
      }
    },

    tribunal_liquidation: {
      baseKey: 'harmony_zero',
      num: 'I-B',
      shortName: '⚖️ 鐵幕清洗・革命法庭清算',
      mood: 'mood-tragic',
      accent: '#c77dff',
      totalActs: 4,
      eveTitle: '⚖️ 第七日午夜 23:58 // 革命特別法庭卷宗封存',
      eveDesc: '起義軍已包圍中央監視塔外圍，但 404 號檔案櫃裡你親筆簽發的無辜者逮捕令存根也被一併搜出……',
      eveNote: '⚖️ 雙重背叛的紀錄無法抹去，特別法庭的傳票正隨著炮火聲逼近 404 號隔離間。',
      verdict: {
        sender: '發訊源：新奧托里亞革命特別法庭 // 戰時清算委員會',
        channel: '[戰時公審・檔案核對令]',
        body: '監視塔政權已崩潰，但你在職期間簽發的無辜市民逮捕令存根已被工人糾察隊查獲。按下指紋接受特別法庭公開質詢。',
        meta: '案號：#NA-404-771 // 雙重背叛與濫捕罪名核實',
        btnMain: '⚖️ 繳交 404 號印鑑並接受特別法庭公審',
        btnSub: '長按確認接受戰時清算裁決',
        hint: '▼ 歷史不會遺忘任何一枚紅章，請按住指紋面對公審 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：檔案櫃裡的紅色存根',
          '第二幕：特別法庭的公開質詢',
          '第三幕：鐵窗兩側的沉默對視',
          '終章：雙重背叛的歷史註腳'
        ],
        captions: [
          '起義軍攻入中央監視塔後，在 404 號檔案櫃深處翻出了你親筆蓋印的無辜市民逮捕令存根。',
          '革命特別法庭當庭宣讀每一份冤案名單，昔日你試圖兩邊討好的投機紀錄在聚光燈下無所遁形。',
          '法庭宣判剝奪你的赦免資格，押解途中經過看守所鐵柵欄時，你與昔日被你誤捕的工友隔欄相望。',
          'END I-B // 舊秩序已亡，但你親手蓋下的每一枚逮捕印章都成了無法洗刷的烙印。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 I-B // TRIBUNAL LIQUIDATION',
        docCode: '🪪 檔案狀態 // #NA-404-771 [革命法庭公審・雙重背叛]',
        docSubject: '對象：林默 ｜ 罪名：簽發無辜者逮捕令並投機倒戈',
        title: '結局 I-B：【鐵幕清洗・革命法庭清算】',
        stamp: '【雙重背叛】',
        stampColor: '#c77dff',
        body: '起義軍攻入中央監視塔後，在 404 號檔案櫃深處翻出了你親筆蓋印的紅色逮捕令存根。面對昔日被你親手送進看守所的工友與市民，革命特別法庭當庭宣判剝奪你的赦免資格，將你押入北境苦役營服刑贖罪。',
        timeline: [
          '前期執勤：為保住績效與配給，你多次對無辜平民與基層工友按下紅色逮捕鍵。',
          '後期轉向：察覺政權搖搖欲墜後，你試圖轉發起義密電戴罪立功。',
          '終局公審：革命特別法庭認定你構成「雙重背叛」，撤銷赦免並判處北境苦役。'
        ],
        epilogueNotes: [
          { tag: '⚖️ 特別法庭檔案室', text: '那疊蓋著你私人印鑑的逮捕存根被陳列在公審台前，成為歷史轉折中無法抹去的污點。' },
          { tag: '⛓️ 鐵窗兩側的對視', text: '押解途中經過看守所鐵柵欄時，你與昔日被你誤捕的市民隔欄相望，彼此沉默無言。' },
          { tag: '🏠 國宅 404B 的嘆息', text: '門牌上「公審家屬」的標籤讓母親與小語在寒風中抬不起頭，母女倆只能閉門相依為命。' },
          { tag: '✒️ 斷裂的校對紅筆', text: '你當年從《晨星報》帶出的校對紅筆被折成兩段，連同 404 號工牌一起封存入罪證箱。' }
        ]
      }
    },

    family_perished_mom: {
      baseKey: 'family_perished',
      num: 'II-B',
      shortName: '🕯️ 寒夜永訣・孤雛寒夜',
      mood: 'mood-tragic',
      accent: '#48cae4',
      totalActs: 4,
      eveTitle: '🕯️ 寒夜噩耗 // 國宅 404B 爐火熄滅',
      eveDesc: '母親把最後一塊無煙煤與配給黑麵包全留給了小語，自己卻在零下二十度的寒夜裡停止了呼吸……',
      eveNote: '🕯️ 小語緊緊抱著母親未織完的紅圍巾在被窩裡發抖，你必須獨自扛起活下去的重量。',
      verdict: {
        sender: '發訊源：國宅管理處 // 404B 戶籍變更與醫療通知',
        channel: '[家屬註銷・獨撫幼妹備案]',
        body: '404B 戶籍登記者林母已確認病逝。為保留妹妹林小語的唯一配給與醫療資格，請立即按下指紋確認單親監護協議。',
        meta: '狀態：母親已故 // 妹妹林小語（存活・需持續供藥）',
        btnMain: '🕯️ 簽署單親監護協議並保留小語配給',
        btnSub: '長按確認繼續履行審查員職務',
        hint: '▼ 為了讓小語活過這個冬天，請按住指紋簽署協議 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：留給小語的最後一塊煤',
          '第二幕：城西雪塚與未織完的紅圍巾',
          '第三幕：戴上面具的獨行守夜人',
          '終章：孤雛寒夜・餘生相依'
        ],
        captions: [
          '零下二十度的寒夜裡，母親把最後的熱湯與黑麵包推給小語，自己卻在風濕併發與嚴寒中悄然離世。',
          '你強忍悲痛將母親安葬在城西雪塚，把母親枕邊那條未織完的紅毛線圍巾緊緊圍在小語脖子上。',
          '從那天起，你白天戴上冷酷面具準時上工賺取藥費，深夜則守在爐火旁替小語一口口熬藥。',
          'END II-B // 母親用生命護住了小語，而你成了小語在這座冰冷城市裡唯一的依靠。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 II-B // CASE CLOSED [MOTHER]',
        docCode: '🪪 檔案狀態 // #NA-404-771 [家屬部分註銷・獨撫幼妹]',
        docSubject: '對象：母親（已故）、林小語（存活・重度氣喘）',
        title: '結局 II-B：【寒夜永訣・孤雛寒夜】',
        stamp: '【孤雛寒夜】',
        stampColor: '#48cae4',
        body: '母親把最後一塊無煙煤與配給黑麵包全留給了小語，自己卻在零下二十度的寒夜裡因風濕併發衰竭離世。你強忍悲痛將母親安葬在城西雪塚，白天戴上冷酷面具準時上工，深夜則守在爐火旁替小語一口口熬藥。',
        timeline: [
          '寒冬斷暖：連日配給不足下，母親將所有食物與取暖資源全數讓給體弱的小語。',
          '城西雪塚：母親衰竭離世後，你獨力操辦喪事並重新簽署單親監護配給協議。',
          '孤雛相依：你放棄一切冒險念頭，全心賺取穩定薪資與進口噴霧守護妹妹活下去。'
        ],
        epilogueNotes: [
          { tag: '🧣 未織完的紅圍巾', text: '母親枕邊還留著半條剛起針的紅毛線圍巾與生鏽的針線盒，如今成了小語最貼身的護身符。' },
          { tag: '💊 床頭的氣喘噴霧', text: '你把所有加班津貼都換成了最高規格的藥品與無煙煤，再也沒讓 404B 的壁爐熄滅過。' },
          { tag: '🌼 窗台上的小白花', text: '開春融雪後，小語在窗台鐵罐裡種下一株白色野花，每天對著它輕聲說著白天在學校聽來的故事。' }
        ]
      }
    },

    family_perished_sis: {
      baseKey: 'family_perished',
      num: 'II-C',
      shortName: '🧸 寒夜永訣・熄滅的太陽',
      mood: 'mood-tragic',
      accent: '#94a3b8',
      totalActs: 4,
      eveTitle: '🧸 寒夜噩耗 // 404B 再也沒有咳嗽聲',
      eveDesc: '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸……',
      eveNote: '🧸 一夜白髮的母親緊抱著舊布偶枯坐窗前，你披上黑色大衣走向 404 號終端。',
      verdict: {
        sender: '發訊源：國宅管理處 // 404B 戶籍變更與喪葬備案',
        channel: '[家屬註銷・幼妹亡故登記]',
        body: '404B 戶籍登記者林小語已確認因急性呼吸衰竭亡故。按下指紋完成戶籍註銷並領取撫卹配給券。',
        meta: '狀態：林小語已故 // 母親（存活・重度哀傷）',
        btnMain: '🧸 確認戶籍註銷並返回 404 號隔離間',
        btnSub: '長按確認繼續履行審查員職務',
        hint: '▼ 心中最後一絲溫度已隨風雪熄滅，請按住指紋確認 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：斷藥夜的最後一次呼吸',
          '第二幕：一夜白髮的母親與舊布偶',
          '第三幕：冰封的 404 號黑衣審查員',
          '終章：熄滅的太陽・永冬之心'
        ],
        captions: [
          '見底的氣喘藥瓶滾落在地板上，小語在母親顫抖的懷抱裡輕聲說完最後一句「哥哥冷」，便閉上了雙眼。',
          '一夜白髮的母親終日緊抱著小語的舊布偶與塗鴉本枯坐窗前，望著漫天飛雪不發一語。',
          '而你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度，整個真理部都畏懼你的沉默。',
          'END II-C // 沒有了小語的笑聲，404B 的冬天再也沒有真正結束過。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 II-C // CASE CLOSED [SISTER]',
        docCode: '🪪 檔案狀態 // #NA-404-771 [家屬部分註銷・幼妹亡故]',
        docSubject: '對象：林小語（已故・急性呼吸衰竭）、母親（存活）',
        title: '結局 II-C：【寒夜永訣・熄滅的太陽】',
        stamp: '【熄滅的太陽】',
        stampColor: '#94a3b8',
        body: '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸。一夜白髮的母親終日緊抱著小語的舊布偶枯坐窗前；而你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度。',
        timeline: [
          '藥瓶見底：未能及時補足進口氣喘噴霧，小語在寒潮夜裡急性發作離世。',
          '熄滅的太陽：母親因過度悲痛一夜白髮，終日守著小語的舊布偶沉默枯坐。',
          '冰封心扉：你化身為最冷酷無情的黑衣審查員，用高壓與沉默麻痺餘生。'
        ],
        epilogueNotes: [
          { tag: '🧸 窗台上的舊布偶', text: '母親把小語畫滿太陽的塗鴉本整齊疊在床頭，每天擦拭著那隻褪色的絨毛小熊。' },
          { tag: '🖤 冰封的 404 終端', text: '此後你塗銷每一份求助通訊時連眉毛都不曾動一下，整個真理部都畏懼這位沉默的黑衣審查員。' },
          { tag: '❄️ 永不融化的雪', text: '即使到了翌年四月，你每次走過城西那棵小白楊樹下時，總覺得寒風依然刺骨。' }
        ]
      }
    },

    rebellion_bloodless: {
      baseKey: 'rebellion_victory',
      num: 'III-B',
      shortName: '🕊️ 全城解放・零血黎明',
      mood: 'mood-rebel',
      accent: '#00f5d4',
      totalActs: 4,
      eveTitle: '🕊️ 第七日午夜 23:58 // 零流血和平光復倒數',
      eveDesc: '七天執勤期間你保持「零無辜逮捕」紀錄，全城市民與基層士兵在傳單感召下正準備放下武器迎接黎明！',
      eveNote: '🕊️ 沒有一滴無辜者的鮮血沾染你的雙手，今夜的鐘聲將迎來最純淨的和平破曉。',
      verdict: {
        sender: '發訊源：全城和平光復協調委員會 // 404 號和平頻道',
        channel: '[零誤捕認證・和平接管指令]',
        body: '全城 12 區基層守軍已收到你的和平廣播暗號並同意繳械！長按生物辨識指紋 2.2 秒，啟動零流血全城光復！',
        meta: '勳章認證：BLOODLESS DAWN // 七日零無辜逮捕紀錄',
        btnMain: '🕊️ 啟動全城和平廣播與零流血接管',
        btnSub: '長按 2.2 秒見證零血黎明',
        hint: '▼ 民心所向，不戰而屈人之兵！請按住指紋開啟和平黎明 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：放下步槍的年輕哨兵',
          '第二幕：雪地篝火與《晨星報》號外',
          '第三幕：陽光下的《零流血的黎明》',
          '終章：零血黎明・和平光復勳章'
        ],
        captions: [
          '第七日午夜廣播響起時，守衛監視塔的年輕士兵在市民歌聲與傳單感召下主動將步槍整齊放上雪地。',
          '中央廣場沒有響起一聲槍響，士兵與市民圍坐在篝火旁交換熱茶與剛剛印出的《晨星報》復刊號外。',
          '朝陽升起時，母親與小語牽著手走在拆除隔離欄的街道上，頭版大字印著《零流血的黎明》。',
          'END III-B // 你用七天的良知與克制，替整座城市守住了最珍貴的和平黎明。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 III-B // BLOODLESS DAWN',
        docCode: '🪪 檔案狀態 // #NA-404-771 [零誤捕・和平光復勳章]',
        docSubject: '對象：林默、老周及全城和平請願市民',
        title: '結局 III-B：【全城解放・零血黎明】',
        stamp: '【零血黎明】',
        stampColor: '#00f5d4',
        body: '七天執勤期間你未曾誤捕過任何一名無辜市民，全城民心在暗號串聯下高度凝聚。第七日午夜廣播響起時，守衛監視塔的年輕士兵在市民歌聲與傳單感召下主動將步槍整齊放上雪地，新奧托里亞迎來了未流一滴血的和平黎明！',
        timeline: [
          '七日零誤捕：在極權高壓下堅持底線，未簽發任何一張無辜市民逮捕令。',
          '高頻串聯：精準傳遞 12 次以上起義軍與和平請願密電，感召基層守軍倒戈。',
          '零血黎明：午夜鐘響時監視塔守衛主動繳械，全城在歌聲中和平光復。'
        ],
        epilogueNotes: [
          { tag: '🕊️ 雪地上的步槍', text: '中央廣場沒有留下任何彈殼，士兵與市民圍坐在篝火旁交換熱茶與《晨星報》復刊號外。' },
          { tag: '☀️ 陽光下的頭版', text: '《晨星報》復刊頭版以大字印著《零流血的黎明》，母親與小語在無高牆的街道上迎著朝陽漫步。' },
          { tag: '🔧 老周的廣播塔', text: '老周在中央轉播塔頂端親手升起代表和平的白色晨星旗，全城響起久違的鐘聲。' },
          { tag: '🏅 和平光復勳章', text: '臨時市民議會授予你編號 001 的「零流血和平勳章」，表彰你在黑暗中守住的純淨良知。' }
        ]
      }
    },

    rebellion_redemption: {
      baseKey: 'rebellion_victory',
      num: 'III-C',
      shortName: '⚡ 全城解放・贖罪黎明',
      mood: 'mood-rebel',
      accent: '#f4a261',
      totalActs: 4,
      eveTitle: '⚡ 第七日午夜 23:58 // 高壓電閘前的最後贖罪',
      eveDesc: '雖然前期曾迫於壓力簽發過逮捕令，但你已冒死連發高強度起義密電——今夜你將親手拉斷監視塔主電源閘門！',
      eveNote: '⚡ 雙手曾沾染過紅章的重量，唯有冒死切斷高壓電閘才能換回城市的黎明。',
      verdict: {
        sender: '發訊源：工人糾察隊突擊組 // 404 機房高壓變電室',
        channel: '[戴罪立功・主電閘切斷指令]',
        body: '特警突擊隊正沿樓梯強攻 404 機房！長按生物辨識指紋 2.2 秒，冒著高壓電弧親手拉斷監視塔主電源總閘！',
        meta: '行動代號：ATONEMENT // 戴罪立功與高壓斷電突襲',
        btnMain: '⚡ 冒死拉斷監視塔高壓主電源總閘',
        btnSub: '長按 2.2 秒完成最後贖罪',
        hint: '▼ 過去的錯誤無法抹去，但這一刻你可以選擇成為光！按住指紋拉閘 ▼'
      },
      cinema: {
        actTitles: [
          '第一幕：高壓電弧中的最後一拉',
          '第二幕：卸下頭銜的拆牆志願者',
          '第三幕：高牆廢墟上的白樺新芽',
          '終章：贖罪黎明・戴罪立功'
        ],
        captions: [
          '特警破門前的一瞬，你冒著刺眼的高壓電火花親手拉斷監視塔主電源總閘，全城探照燈瞬間熄滅。',
          '光復後你主動放棄一切榮譽頭銜，背起工具箱投入拆除高牆與修復市政供暖管線的重建行列。',
          '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，用餘生靜靜守護這座城市。',
          'END III-C // 真正的救贖不在於忘記過去，而在於用雙手重建被摧毀的明天。'
        ]
      },
      report: {
        archiveHeader: '🏁 終局存檔 III-C // ATONEMENT DAWN',
        docCode: '🪪 檔案狀態 // #NA-404-771 [戴罪立功・贖罪重建者]',
        docSubject: '對象：林默 ｜ 戰後職務：市政基礎設施重建志願隊員',
        title: '結局 III-C：【全城解放・贖罪黎明】',
        stamp: '【戴罪立功】',
        stampColor: '#f4a261',
        body: '儘管執勤初期你曾迫於壓力簽發過逮捕令，但在關鍵時刻你冒死連發高強度起義密電，並在特警破門前冒著高壓電火花親手拉斷監視塔主電源閘門。光復後你主動放棄一切榮譽頭銜，背起工具箱投入拆除高牆與重建家園的行列。',
        timeline: [
          '前期妥協：高壓審查下曾簽發逮捕令，留下沉重的良心債務。',
          '後期覺醒：冒死連發 14 次以上起義密電，引導工人糾察隊攻入監視塔。',
          '高壓斷電：親手拉斷監視塔主電源總閘並獲糾察隊寬恕，戰後投身城市重建。'
        ],
        epilogueNotes: [
          { tag: '⚡ 焦黑的 404 主電閘', text: '那雙被高壓電弧灼傷的掌心，成為你洗刷過往罪責、換取工人糾察隊寬恕的最直接證明。' },
          { tag: '🌱 高牆遺址的新芽', text: '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，靜靜守護這座重生的城市。' },
          { tag: '🧱 市政重建志願隊', text: '你婉拒了所有媒體採訪，每天清晨準時出現在供暖管網搶修工地，用汗水償還昔日的虧欠。' },
          { tag: '🏠 國宅 404B 的新窗', text: '母親與小語親手替你包紮燙傷的雙手，窗外不再有探照燈光束，只有溫暖的春日陽光。' }
        ]
      }
    }
  };

  // v12.17：還原舊版經典高細節劇情描寫與角色後續卡片（避免被精簡短句覆蓋）
  if (ROUTE_OVERRIDES_18.tribunal_liquidation) {
    ROUTE_OVERRIDES_18.tribunal_liquidation.cinema.captions = [
      '起義軍衝進監視塔檔案室，從保險櫃裡翻出數張蓋著你個人印鑑的通緝逮捕令，起義指揮官臉上的笑容瞬間凝固。',
      '曾經與你並肩作戰的工人糾察隊沉默地替你戴上手銬，昔日你親手送進黑獄的同志家屬，在雪地兩旁冷冷注視著你走過廣場。',
      '窗外傳來慶祝自由的鐘聲與歡呼，而你被關進地下單人牢房；隔壁牢房的陳處長隔著鐵門發出一陣刺耳冷笑：「看吧，無論哪一邊，都不會接納一個雙面叛徒。」',
      'END I-B // 自由降臨了這座城市，卻唯獨不屬於雙手沾血的背叛者。'
    ];
    ROUTE_OVERRIDES_18.tribunal_liquidation.report.body =
      '你確實替起義軍打開了城門，卻在黎明到來前倒在了自己親手簽發的逮捕令存根面前。臨時革命軍事法庭公開宣讀了你的雙重背叛罪狀——沒有人能一邊出賣同志換取賞金，一邊以解放者自居。';
    ROUTE_OVERRIDES_18.tribunal_liquidation.report.epilogueNotes = [
      { tag: '⛓️ 林默（#NA-404-771）', text: '被臨時革命法庭以「雙重背叛罪」判處二十年監禁，關押在原內務部地下拘留所，高牆外的自由鐘聲成了你餘生最刺耳的回響。' },
      { tag: '🧥 陳處長（內務部第三處）', text: '在隔壁牢房裡得知你也被起義軍關進大牢後，隔著鐵門發出一陣刺耳的冷笑：「看吧，無論哪一邊，都不會接納一個兩面三刀的雙面叛徒。」' },
      { tag: '🚛 老周（電信局維修工）', text: '在法庭旁聽席上摘下帽子深深看了你一眼，最終沒有替你求情——他比誰都清楚那些被你親手送走年輕聯絡員的名字。' },
      { tag: '🏠 母親與妹妹小語', text: '臨時自治委員會並未株連家屬，仍依人道原則發放了基礎醫療配給，但母親每每提起你親手出賣同志的往事，總是長嘆一聲陷入沉默。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你的簽章連同那幾份逮捕令存根被陳列在「轉型正義警示展廳」裡，提醒著後人不要在黑暗中變成自己最痛恨的怪物。' }
    ];
  }
  if (ROUTE_OVERRIDES_18.family_perished_mom) {
    ROUTE_OVERRIDES_18.family_perished_mom.cinema.captions = [
      '長期缺煤斷暖讓國宅 404B 室溫驟降，母親把僅有的厚毛毯與最後一塊無煙煤全留給小語，自己在寒夜縫補時停止了呼吸，手裡還握著縫了一半的防寒手套。',
      '你強忍悲痛將母親安葬在城西雪塚，鄰居王大姐含淚將嚇壞的小語摟進懷裡，你把母親枕邊未織完的紅毛線圍巾緊緊圍在小語脖子上。',
      '為了賺取送小語去南方療養的最後一筆路費，你白天戴上冷酷面具準時回到 404 號工位機械蓋章，深夜守在爐火旁替小語一口口熬藥。',
      'END II-B // 母親用生命護住了小語，而你成了小語在這座冰冷城市裡唯一的依靠。'
    ];
    ROUTE_OVERRIDES_18.family_perished_mom.report.epilogueNotes = [
      { tag: '🕯️ 母親的針線籃', text: '母親在彌留前仍替小語縫好了左手的防寒毛線手套，右手的毛線針就靜靜擱在結霜的木桌上。' },
      { tag: '👧 妹妹小語與王大姐', text: '鄰居王大姐在 402B 騰出暖和的床位照顧失去母親的小語，小語每天傍晚都會趴在樓梯口等你下班。' },
      { tag: '👤 林默的餘生', text: '你拒絕了所有反抗軍的聯絡，每天準時走進監視塔領取薪水，只為了給小語存夠去南方療養院的車票。' },
      { tag: '📰 《晨星報》舊同仁', text: '地下印刷所的夥伴曾悄悄送來一筆撫卹金，卻被你原封不動退回，附言只有四個字：「別連累她。」' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查零失誤率成為了全塔第一，內務部為你頒發了「模範忠誠獎章」，而你把它隨手鎖進了最底層抽屜。' }
    ];
  }
  if (ROUTE_OVERRIDES_18.family_perished_sis) {
    ROUTE_OVERRIDES_18.family_perished_sis.cinema.captions = [
      '床頭櫃上倒放著已經噴不出半點藥霧的空玻璃瓶，寒潮夜裡小語氣喘急性發作，抱著舊布偶在被窩裡輕聲說完最後一句「哥哥冷」，漸漸沒了聲息。',
      '你攥著剛領到微薄薪水換來的半價藥券衝回家門，推開門卻只看見母親守在床沿、緊抱舊布偶與塗鴉本一夜白頭的背影。',
      '你沒有逃跑也沒有哭喊，只是披上黑色大衣準時回到終端機前按部就班地蓋章，胸前的模範忠誠獎章在冷綠螢幕光下泛著寒意。',
      'END II-C // 沒有了小語的笑聲，404B 的冬天再也沒有真正結束過。'
    ];
    ROUTE_OVERRIDES_18.family_perished_sis.report.epilogueNotes = [
      { tag: '🧸 床頭的舊布偶', text: '小語走得很安詳，懷裡緊緊抱著那隻補丁縫了又縫的舊布偶，窗台上還擺著她用空藥瓶插的紙花。' },
      { tag: '👵 母親的守望', text: '母親一夜之間白了雙鬢，每天傍晚仍會習慣性地在床頭放一杯溫水，對著空蕩蕩的床鋪低聲哼著搖籃曲。' },
      { tag: '👤 林默的餘生', text: '你成了全塔最沉默的審查員，再也沒有放行過任何一則求救訊息，也沒有再看過窗外的雪景一眼。' },
      { tag: '✉️ 鄰居王大姐', text: '王大姐每天都會端來熱粥陪母親說話，生怕這位失去小女兒的老人也跟著垮下去。' },
      { tag: '🖥️ 中央監視塔 404 號工位', text: '你的審查零失誤率成為了全塔第一，內務部為你頒發了「模範忠誠獎章」，而你把它隨手丟進了鍋爐房的灰燼裡。' }
    ];
  }
  if (ROUTE_OVERRIDES_18.rebellion_bloodless) {
    ROUTE_OVERRIDES_18.rebellion_bloodless.cinema.captions = [
      '高達 14 道起義火種提前串聯了全城駐軍與工人，當全頻段解密廣播響起時，監視塔守衛主動放下武器打開了大門。',
      '沒有響起一聲槍響，老周帶著工人糾察隊和平接管了中央廣場與內務部檔案金庫，士兵與市民圍坐篝火交換熱茶，舉著《晨星報》在黎明中相擁而泣。',
      '積雪融化的清晨，國宅門前灑滿暖陽，臨時自治委員會送來了革命撫卹金與足量藥劑，頭版大字印著《零流血的黎明》，小語終於在陽光下自由奔跑。',
      'END III-B // 你用七天的良知與克制，替整座城市守住了最珍貴的和平黎明。'
    ];
  }
  if (ROUTE_OVERRIDES_18.rebellion_redemption) {
    ROUTE_OVERRIDES_18.rebellion_redemption.report.epilogueNotes = [
      { tag: '🔧 基層電網維修員林默', text: '因過往抓捕同夥的血債，你主動辭去一切公職，背著工具箱走遍十二個行政區修復被戰火損毀的供暖與通訊線路，用餘生償還虧欠。' },
      { tag: '⚡ 焦黑的 404 主電閘', text: '那雙被高壓電弧灼傷的掌心，成為你洗刷過往罪責、換取工人糾察隊寬恕的最直接證明。' },
      { tag: '🌱 高牆遺址的新芽', text: '春日融雪後，你與家人在昔日隔離牆的廢墟上種下第一排白樺樹苗，靜靜守護這座重生的城市。' },
      { tag: '🏠 國宅 404B 的新窗', text: '母親與小語親手替你包紮燙傷的雙手，窗外不再有探照燈光束，只有溫暖的春日陽光。' }
    ];
  }

  Object.keys(ROUTE_OVERRIDES_18).forEach((k) => {
    const cfg = ROUTE_OVERRIDES_18[k];
    if (typeof FINAL_EVE_PRESETS !== 'undefined') {
      FINAL_EVE_PRESETS[k] = {
        title: cfg.eveTitle,
        desc: cfg.eveDesc,
        windowMood: k === 'twin_stars_dawn' ? 'twin_stars' : (cfg.mood === 'mood-rebel' ? 'dawn_fire' : 'bleak_snow'),
        note: cfg.eveNote
      };
    }
    if (typeof VERDICT_CONFIGS !== 'undefined') {
      VERDICT_CONFIGS[k] = {
        sender: cfg.verdict.sender,
        channel: cfg.verdict.channel,
        headerTag: cfg.eveTitle,
        title: cfg.verdict.btnMain,
        body: cfg.verdict.body,
        desc: cfg.verdict.body,
        meta: cfg.verdict.meta,
        btnStyle: cfg.mood === 'mood-tragic' ? 'crt-btn-danger' : 'crt-btn-warn',
        btnMain: cfg.verdict.btnMain,
        btnSub: cfg.verdict.btnSub,
        btnLabel: cfg.verdict.btnMain,
        accent: cfg.accent,
        hasStep1: false
      };
    }
    if (typeof ENDINGS_V630 !== 'undefined') {
      ENDINGS_V630[k] = {
        actTitles: cfg.cinema.actTitles,
        captions: cfg.cinema.captions,
        theEnd: {
          bg: '#071124',
          title: cfg.report.title,
          sub: cfg.report.docCode,
          stamp: cfg.report.stamp,
          particle: k === 'twin_stars_dawn' ? 'stars' : 'snow'
        }
      };
    }
    if (typeof ENDINGS_DATA !== 'undefined') {
      ENDINGS_DATA[k] = {
        archiveHeader: cfg.report.archiveHeader,
        docCode: cfg.report.docCode,
        docSubject: cfg.report.docSubject,
        code: cfg.report.archiveHeader,
        stamp: cfg.report.stamp,
        stampColor: cfg.report.stampColor,
        mood: cfg.mood,
        title: cfg.report.title,
        body: cfg.report.body,
        desc: cfg.report.body,
        timeline: cfg.report.timeline,
        epilogueNotes: cfg.report.epilogueNotes
      };
    }
  });

  if (typeof ENDING_ARCHIVE_META !== 'undefined' && Array.isArray(ENDING_ARCHIVE_META)) {
    const _origFind = ENDING_ARCHIVE_META.find.bind(ENDING_ARCHIVE_META);
    ENDING_ARCHIVE_META.find = function(pred, thisArg) {
      const res = _origFind(pred, thisArg);
      if (res) return res;
      for (const k of Object.keys(ROUTE_OVERRIDES_18)) {
        const item = { key: k, num: ROUTE_OVERRIDES_18[k].num, name: ROUTE_OVERRIDES_18[k].shortName };
        if (pred.call(thisArg, item, -1, ENDING_ARCHIVE_META)) return item;
      }
      return undefined;
    };
  }

  // =======================================================================
  // 二、畫布 1920x1080 高精細渲染工具庫（體積光、粒子、電影暗角與膠片顆粒）
  // =======================================================================
  function syncHighResCanvas(canvas, baseW = 1920, baseH = 1080) {
    if (!canvas) return null;
    if (canvas.width !== baseW || canvas.height !== baseH) {
      canvas.width = baseW;
      canvas.height = baseH;
    }
    return canvas.getContext('2d');
  }

  function drawCinematicFrameChrome(ctx, w, h, topTag, bottomTag, accentColor = '#ffd166') {
    ctx.save();
    // 電影鏡頭徑向暗角（突出室內暖光與中央人物輪廓）
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 純黑寬銀幕電影上下遮幅（Letterbox，不繪製重複小字標題）
    const barH = Math.round(h * 0.082);
    ctx.fillStyle = '#020403';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    // 細微電影畫框邊界線
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barH); ctx.lineTo(w, barH);
    ctx.moveTo(0, h - barH); ctx.lineTo(w, h - barH);
    ctx.stroke();
    ctx.restore();
  }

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

  // =======================================================================
  // 三、開頭 8 幕高精細世界觀導讀（已刪除鄰里橋段，聚焦體制、報社、家人與暗碼終端）
  // =======================================================================
  const INTRO_ACTS_8 = [
    {
      title: '第一幕：1984 寒冬・高牆之下的新奧托里亞',
      subtitle: '1984 年寒冬，極權國家新奧托里亞實施全面言論封鎖與「和諧評分」配給制；探照燈日夜掃過冰封的街道，沒有通過審查的文字連同寫字的人都會在深夜消失。'
    },
    {
      title: '第二幕：《晨星報》查封夜・燃燒的鉛字',
      subtitle: '三天前深夜，你任職的獨立報社《晨星報》在印刷揭露配給黑幕的特刊前夕遭真理部突襲查封；輪轉機被貼上封條，特警在火光中焚毀所有鉛版。'
    },
    {
      title: '第三幕：暗室託付・黃銅鑰匙與暗碼表',
      subtitle: '被特警押走前的一瞬，總編沈默舟趁濃煙掩護將一枚刻著晨星徽記的黃銅鑰匙與《修水管暗碼對照頁》塞進你的大衣內袋：「活下去，替黑夜留一扇窗。」'
    },
    {
      title: '第四幕：國宅 404B・斷暖與見底的藥瓶',
      subtitle: '家裡的無煙煤已經見底，患風濕的母親靠深夜縫補勉強撐著，患有重度氣喘的妹妹小語在寒夜裡抱著舊布偶低聲咳嗽；沒有薪水與配給券，你們撐不過這個冬天。'
    },
    {
      title: '第五幕：#NA-404-771・戴罪監管協議',
      subtitle: '內務部陳科長以母親與小語的醫療配給資格為籌碼，強迫你簽下戴罪監管協議；右腳踝上的電子腳鐐內建高壓脈衝模組，一旦越界便會立即電擊鎖死。'
    },
    {
      title: '第六幕：404 號機房・塵封的紅銅中繼閘',
      subtitle: '你被押入中央監視塔第 404 號隔離間——這台舊式終端機竟曾是《晨星報》的緊急廣播中繼台，機箱右側仍隱藏著一條未被拆除的紅銅旁路暗線。'
    },
    {
      title: '第七幕：高壓通訊流・紅章與晨星密電',
      subtitle: '螢幕上無數市民封包如潮水般滾動：按規塗銷違禁詞可換取微薄薪資買煤買藥，但字裡行間也夾雜著地下反抗軍「晨星殘響」的加密求救訊號。'
    },
    {
      title: '第八幕：雪夜跨河橋・七日審判開始',
      subtitle: '為了讓母親與妹妹活過寒冬，還是冒死替黑夜留下一絲火種？你戴上監聽耳機坐上轉椅——磷光螢幕點亮，七日審查正式開始。'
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
    if (subEl) {
      subEl.dataset.fullText = INTRO_ACTS_8[act].subtitle;
      subEl.textContent = INTRO_ACTS_8[act].subtitle;
      subEl.style.color = '#e6ffed';
      subEl.style.display = 'block';
    }
    if (pauseBtn) pauseBtn.textContent = state.cutscene.paused ? '▶ 繼續' : '⏸ 暫停';
    if (nextBtn) nextBtn.textContent = act === totalActs - 1 ? '進入檔案 ▶' : '下一幕 ▶';

    for (let i = 0; i < totalActs; i++) {
      const bar = document.getElementById(`act-prog-${i}`);
      if (bar) bar.style.background = i <= act ? 'var(--crt-primary)' : 'transparent';
    }
  };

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
    ctx.scale(w / 640, h / 360);

    const drawParallaxSnow = (nearCnt, farCnt, wind) => {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.42)';
      for (let i = 0; i < farCnt; i++) {
        const sx = ((i * 73 - t * wind * 0.5) % 640 + 640) % 640;
        const sy = (i * 41 + t * 0.7) % 360;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      for (let i = 0; i < nearCnt; i++) {
        const sx = ((i * 97 - t * wind * 1.4) % 640 + 640) % 640;
        const sy = (i * 53 + t * 1.8) % 360;
        ctx.fillRect(sx, sy, 3.5, 3.5);
      }
    };

    if (act === 0) {
      // 第一幕：1984 寒冬中央監視塔與巨幅宣傳標語
      const sky = ctx.createLinearGradient(0, 0, 0, 360);
      sky.addColorStop(0, '#040812'); sky.addColorStop(0.65, '#0f1c30'); sky.addColorStop(1, '#1e293b');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 360);
      // 遠景城市剪影
      ctx.fillStyle = '#09111e';
      for (let b = 0; b < 14; b++) {
        const bh = 70 + ((b * 37) % 85);
        ctx.fillRect(b * 48, 256 - bh, 42, bh);
      }
      // 中央監視塔
      ctx.fillStyle = '#1e293b'; ctx.fillRect(430, 38, 86, 218);
      ctx.fillStyle = '#334155'; ctx.fillRect(416, 28, 114, 18);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(462, 33, 22, 8);
      // 雙重體積探照燈
      const b1 = 220 + Math.sin(t * 0.022) * 130;
      const b2 = 340 + Math.cos(t * 0.018) * 110;
      const g1 = ctx.createLinearGradient(470, 40, b1, 256);
      g1.addColorStop(0, 'rgba(254, 249, 195, 0.34)'); g1.addColorStop(1, 'rgba(254, 249, 195, 0.02)');
      ctx.fillStyle = g1;
      ctx.beginPath(); ctx.moveTo(466, 40); ctx.lineTo(478, 40); ctx.lineTo(b1 + 65, 256); ctx.lineTo(b1 - 65, 256); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(147, 197, 253, 0.14)';
      ctx.beginPath(); ctx.moveTo(466, 40); ctx.lineTo(478, 40); ctx.lineTo(b2 + 50, 256); ctx.lineTo(b2 - 50, 256); ctx.closePath(); ctx.fill();
      // 左側真理部大樓與巨型紅幅
      ctx.fillStyle = '#0f172a'; ctx.fillRect(46, 98, 228, 158);
      ctx.fillStyle = '#881337'; ctx.fillRect(72, 122, 176, 46);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.strokeRect(76, 126, 168, 38);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(96, 142, 128, 6);
      // 雪地廣場與巡邏哨兵剪影
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 256, 640, 104);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(156, 214, 18, 42); ctx.fillRect(172, 206, 3, 28);
      drawParallaxSnow(55, 45, 1.2);
    } else if (act === 1) {
      // 第二幕：《晨星報》查封夜・燃燒的鉛字與輪轉印刷機
      ctx.fillStyle = '#090707'; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#1c1917'; ctx.fillRect(44, 42, 552, 240);
      // 工業窗戶與夜雪
      ctx.fillStyle = '#0f172a'; ctx.fillRect(72, 64, 110, 96);
      ctx.strokeStyle = '#44403c'; ctx.lineWidth = 4; ctx.strokeRect(72, 64, 110, 96);
      // 輪轉印刷機與紅色查封條
      ctx.fillStyle = '#334155'; ctx.fillRect(108, 134, 176, 148);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(162, 186, 26, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(230, 186, 26, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(196, 194); ctx.rotate(-0.22);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-94, -12, 188, 24);
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-74, -3, 148, 6);
      ctx.restore();
      // 右側焚燒鉛版與報紙的火堆（動態火焰與飛舞火星）
      const flk = Math.sin(t * 0.25) * 7;
      const fireGlow = ctx.createRadialGradient(448, 232, 12, 448, 220, 145);
      fireGlow.addColorStop(0, 'rgba(251, 146, 60, 0.55)'); fireGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = fireGlow; ctx.fillRect(290, 80, 290, 202);
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(448, 236, 48 + flk, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(448, 244, 28 - flk * 0.5, 0, Math.PI * 2); ctx.fill();
      for (let e = 0; e < 18; e++) {
        const ex = 410 + ((e * 19 + Math.sin(t * 0.1 + e) * 18) % 85);
        const ey = 230 - ((t * 1.6 + e * 23) % 150);
        ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.fillRect(ex, ey, 3, 3);
      }
      ctx.fillStyle = '#292524'; ctx.fillRect(0, 282, 640, 78);
    } else if (act === 2) {
      // 第三幕：暗室託付・總編沈默舟交出晨星黃銅鑰匙與暗碼表
      const g = ctx.createLinearGradient(0, 0, 0, 360);
      g.addColorStop(0, '#070b14'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 260, 640, 100);
      // 左側警車紅藍警示燈脈衝
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.14);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.22 + pulse * 0.22})`;
      ctx.beginPath(); ctx.arc(98, 154, 110, 0, Math.PI * 2); ctx.fill();
      // 總編沈默舟與林默特寫剪影
      ctx.fillStyle = '#334155'; ctx.fillRect(226, 166, 36, 94);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(234, 142, 20, 22);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(232, 138, 24, 6); // 銀白短髮
      ctx.fillStyle = '#3c4f3d'; ctx.fillRect(336, 174, 36, 86);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(344, 150, 20, 22);
      // 發光的晨星黃銅鑰匙與暗碼紙頁
      const glint = 0.6 + 0.4 * Math.sin(t * 0.2);
      ctx.fillStyle = `rgba(255, 209, 102, ${glint})`;
      ctx.beginPath(); ctx.arc(300, 212, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(284, 204, 32, 18);
      ctx.fillStyle = '#00f5d4'; ctx.fillRect(290, 210, 20, 4);
      drawParallaxSnow(40, 30, 1.0);
    } else if (act === 3) {
      // 第四幕：國宅 404B・統一 FLOOR_Y = 286，修正煤爐、木床、母親站位與床頭木箱藥瓶
      const FLOOR_Y = 286;
      ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#162033'; ctx.fillRect(48, 36, 544, FLOOR_Y - 36);
      // 地板與踢腳線
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, FLOOR_Y, 640, 360 - FLOOR_Y);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(48, FLOOR_Y - 4, 544, 4);

      // 1. 遠景：結霜的藍冷窗戶與窗外斜向飄雪
      ctx.fillStyle = '#1e3a5f'; ctx.fillRect(84, 68, 96, 110);
      ctx.fillStyle = '#bae6fd'; ctx.fillRect(88, 72, 88, 102);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(130, 68, 4, 110); ctx.fillRect(84, 121, 96, 4);

      // 2. 鑄鐵小煤爐（落地底座 + 煙囪管 + 爐口微弱橘紅餘燼呼吸）
      const emberPulse = 0.55 + 0.45 * Math.sin(t * 0.14);
      const stoveGlow = ctx.createRadialGradient(236, 246, 6, 236, 240, 96);
      stoveGlow.addColorStop(0, `rgba(251, 146, 60, ${0.32 * emberPulse})`);
      stoveGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = stoveGlow; ctx.fillRect(140, 144, 192, 142);
      // 煙囪管（接至天花板）
      ctx.fillStyle = '#1e293b'; ctx.fillRect(230, 36, 12, 152);
      ctx.fillStyle = '#334155'; ctx.fillRect(228, 110, 16, 6);
      // 爐身與四隻落地鑄鐵爐腳
      ctx.fillStyle = '#090d14'; ctx.fillRect(216, 272, 6, 14); ctx.fillRect(250, 272, 6, 14);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(210, 186, 52, 88, 6); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(206, 182, 60, 8);
      // 爐口柵欄與橘紅火光
      ctx.fillStyle = '#090d14'; ctx.fillRect(222, 234, 28, 22);
      ctx.fillStyle = `rgba(234, 88, 12, ${0.65 + 0.35 * emberPulse})`;
      ctx.fillRect(225, 240, 22, 14);
      ctx.fillStyle = `rgba(253, 224, 71, ${0.5 + 0.4 * emberPulse})`;
      ctx.fillRect(229, 245, 14, 7);

      // 3. 中景人物：站在床邊地板上的母親（腳底精準落在 FLOOR_Y = 286）
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath(); ctx.ellipse(326, FLOOR_Y, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(318, FLOOR_Y - 22, 16, 22);
      ctx.fillStyle = '#6d597a'; ctx.fillRect(310, FLOOR_Y - 86, 32, 68);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(316, FLOOR_Y - 108, 20, 22);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(314, FLOOR_Y - 112, 24, 8);

      // 4. 前景家具：落地木床（含床頭板、四隻落地床腳、小語蓋被輪廓）
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(360, FLOOR_Y - 3, 178, 6);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(364, FLOOR_Y - 64, 10, 64);
      ctx.fillRect(524, FLOOR_Y - 46, 10, 46);
      ctx.fillStyle = '#78350f'; ctx.fillRect(364, FLOOR_Y - 42, 170, 14);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(374, FLOOR_Y - 50, 150, 10);
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(396, FLOOR_Y - 42);
      ctx.quadraticCurveTo(455, FLOOR_Y - 66, 522, FLOOR_Y - 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(374, FLOOR_Y - 58, 26, 12);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(382, FLOOR_Y - 64, 18, 16);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(380, FLOOR_Y - 67, 22, 6);

      // 5. 床頭木箱與放置在木箱頂面的見底藥瓶（絕不懸空）
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(542, FLOOR_Y - 38, 34, 38);
      ctx.strokeStyle = '#3f2e21'; ctx.lineWidth = 2; ctx.strokeRect(542, FLOOR_Y - 38, 34, 38);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(553, FLOOR_Y - 56, 12, 18);
      ctx.fillStyle = '#92400e'; ctx.fillRect(555, FLOOR_Y - 60, 8, 4);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(555, FLOOR_Y - 43, 8, 4);
      drawParallaxSnow(24, 18, 0.8);
    } else if (act === 4) {
      // 第五幕：#NA-404-771 戴罪監管協議與電子拘束腳鐐特寫
      ctx.fillStyle = '#090e17'; ctx.fillRect(0, 0, 640, 360);
      // 辦公桌與《戴罪監管協議》公文
      ctx.fillStyle = '#1e293b'; ctx.fillRect(64, 46, 512, 258);
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(132, 62, 218, 226);
      ctx.fillStyle = '#334155';
      for (let ly = 86; ly < 236; ly += 20) ctx.fillRect(156, ly, 170, 5);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
      ctx.strokeRect(246, 232, 82, 34);
      ctx.fillStyle = '#dc2626'; ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText('LOCKED', 260, 254);
      // 右側高壓電子腳鐐特寫
      ctx.fillStyle = '#334155'; ctx.fillRect(426, 98, 86, 168);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(412, 194, 114, 44);
      const blink = Math.floor(t / 12) % 2 === 0;
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.fillRect(458, 206, 24, 20);
      if (blink) {
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2;
        ctx.strokeRect(454, 202, 32, 28);
      }
    } else if (act === 5) {
      // 第六幕：404 號隔離機房・塵封的紅銅旁路中繼閘
      ctx.fillStyle = '#050b08'; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#111c18'; ctx.fillRect(72, 36, 496, 272);
      // 舊式《晨星報》廣播中繼機櫃
      ctx.fillStyle = '#1e293b'; ctx.fillRect(114, 68, 220, 212);
      ctx.fillStyle = '#022c22'; ctx.fillRect(136, 92, 176, 86);
      // 動態綠色示波器正弦波
      ctx.strokeStyle = '#00f5d4'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= 164; x += 4) {
        const y = 135 + Math.sin(x * 0.08 + t * 0.16) * 22;
        if (x === 0) ctx.moveTo(142 + x, y); else ctx.lineTo(142 + x, y);
      }
      ctx.stroke();
      // 右側隱藏紅銅物理覆寫閘門
      ctx.fillStyle = '#451a03'; ctx.fillRect(394, 96, 124, 156);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.strokeRect(394, 96, 124, 156);
      ctx.fillStyle = '#b45309'; ctx.fillRect(446, 124, 20, 96);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(456, 148, 16, 0, Math.PI * 2); ctx.fill();
    } else if (act === 6) {
      // 第七幕：高壓通訊流・紅章塗銷與暗網密電交錯
      ctx.fillStyle = '#020a05'; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#064e3b'; ctx.fillRect(76, 42, 488, 266);
      ctx.fillStyle = '#022c22'; ctx.fillRect(94, 58, 452, 234);
      for (let row = 0; row < 6; row++) {
        const yy = 74 + ((row * 38 + t * 1.1) % 204);
        const isSecret = row === 2 || row === 4;
        ctx.fillStyle = isSecret ? 'rgba(255, 209, 102, 0.22)' : 'rgba(52, 211, 153, 0.16)';
        ctx.fillRect(114, yy, 320, 24);
        ctx.fillStyle = isSecret ? '#ffd166' : '#34d399';
        ctx.fillRect(124, yy + 8, isSecret ? 240 : 190, 8);
        ctx.fillStyle = isSecret ? '#00f5d4' : '#ef4444';
        ctx.fillRect(448, yy + 2, 76, 20);
      }
    } else {
      // 第八幕：雪夜跨河橋・走向 404 號終端的背影
      const g = ctx.createLinearGradient(0, 0, 0, 360);
      g.addColorStop(0, '#050b16'); g.addColorStop(1, '#1b283b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(430, 40, 82, 206);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(528, 78, 68, 168);
      ctx.fillStyle = 'rgba(255, 250, 210, 0.2)';
      ctx.beginPath(); ctx.moveTo(462, 44); ctx.lineTo(476, 44); ctx.lineTo(210, 246); ctx.lineTo(80, 246); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 246, 640, 114);
      ctx.fillStyle = '#64748b';
      for (let gy = 256; gy < 356; gy += 12) ctx.fillRect(0, gy, 640, 4);
      const walkX = 224 + Math.sin(t * 0.025) * 14;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(walkX, 146, 36, 16);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(walkX + 4, 162, 28, 22);
      ctx.fillStyle = '#2d4739'; ctx.fillRect(walkX - 2, 184, 40, 44);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(walkX + 4, 228, 28, 18);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(walkX + 26, 238, 10, 7);
      drawParallaxSnow(60, 45, 1.5);
    }

    ctx.restore();
    const roman = ['ACT I / VIII', 'ACT II / VIII', 'ACT III / VIII', 'ACT IV / VIII', 'ACT V / VIII', 'ACT VI / VIII', 'ACT VII / VIII', 'ACT VIII / VIII'][act];
    drawCinematicFrameChrome(ctx, w, h, `${roman} // 1984 HD ARCHIVE REEL — #NA-404-771`, INTRO_ACTS_8[act].title, '#ffd166');
  };

  // =======================================================================
  // 四、全階段統一路由與真結局 XIII 6 幕史詩電影引擎
  // =======================================================================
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
    if (sig >= E.rebellionMinSignals && typeof checkTwinStarsTrueEndingEligible === 'function' && checkTwinStarsTrueEndingEligible()) {
      return 'twin_stars_dawn';
    }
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
      return 'rebellion_victory';
    }
    if (state.harmony >= (E.loyalMinHarmony || 82) && state.totalBribesTaken === 0 && sig <= 1) {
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
        state.harmony = 76; state.credits = 165; state.stats.rebelSignalsSent = 16;
        state.totalArrestedAllDays = 0; state.arrestedRebelCount = 0; state._innocentArrestedCount = 0;
        state.family.momHealth = 88; state.family.sisHealth = 90; state.family.foodLevel = 86;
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

      const ov = ROUTE_OVERRIDES_18[exactKey];
      if (ov) {
        const banner = document.getElementById('dev-night-lock-banner');
        const nightTitle = document.getElementById('night-summary-title');
        const noteEl = document.getElementById('family-status-note');
        if (banner) banner.textContent = `🔒 [DEV 前一夜鎖死預覽] 目標終局：${ov.num}. ${ov.shortName}（操作面板已鎖定，請點擊下方按鈕迎向最終命運）`;
        if (nightTitle) nightTitle.textContent = ov.eveTitle;
        if (noteEl) noteEl.innerHTML = `<span style="color:${ov.accent}; font-weight:bold;">${ov.eveNote}</span>`;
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
    const ov = ROUTE_OVERRIDES_18[exactKey];
    const dayLabel = document.getElementById('press-day-label');
    if (dayLabel && ov) {
      dayLabel.textContent = `⏳ FINAL EVE // 終局前夕過渡 [${ov.num}. ${ov.shortName}]`;
    }
  };

  const _prevVerdict = enterFinalVerdictStage;
  enterFinalVerdictStage = function(endingKey) {
    const exactKey = getExact18RouteKey(state._lockedVerdictExactKey || state.devLockedEndingKey || endingKey);
    const baseKey = toBaseDictKey(exactKey);
    _prevVerdict.call(this, baseKey);
    state.verdict.endingKey = baseKey;
    state.verdict.exactRouteKey = exactKey;

    const ov = ROUTE_OVERRIDES_18[exactKey];
    if (ov) {
      const sEl = document.getElementById('verdict-packet-sender');
      const cEl = document.getElementById('verdict-packet-channel');
      const bEl = document.getElementById('verdict-packet-body');
      const mEl = document.getElementById('verdict-packet-meta');
      const btnMain = document.getElementById('verdict-btn-main');
      const btnSub = document.getElementById('verdict-btn-sub');
      const hintEl = document.getElementById('verdict-ritual-hint');
      if (sEl) sEl.textContent = ov.verdict.sender;
      if (cEl) cEl.textContent = ov.verdict.channel;
      if (bEl) bEl.textContent = ov.verdict.body;
      if (mEl) mEl.textContent = ov.verdict.meta;
      if (btnMain) btnMain.textContent = ov.verdict.btnMain;
      if (btnSub) btnSub.textContent = ov.verdict.btnSub;
      if (hintEl) hintEl.textContent = ov.verdict.hint;
    }
  };

  // 動態渲染終局過場的進度條數量（真結局 XIII = 6 格，其餘結局 = 3 格）
  function syncEndingProgressGrid(totalActs, currentAct, accentColor) {
    const grid = document.getElementById('end-prog-grid');
    if (!grid) return;
    const barCount = totalActs === 6 ? 6 : 3;
    if (grid.children.length !== barCount) {
      grid.style.gridTemplateColumns = `repeat(${barCount}, 1fr)`;
      grid.innerHTML = Array.from({ length: barCount }, (_, i) =>
        `<div id="end-prog-${i}" style="height:5px; border:1px solid var(--crt-border);"></div>`
      ).join('');
    }
    for (let i = 0; i < barCount; i++) {
      const bar = document.getElementById(`end-prog-${i}`);
      if (bar) bar.style.background = i <= currentAct ? accentColor : 'transparent';
    }
  }

  const _prevOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    const exactKey = getExact18RouteKey(fromArchive ? rawKey : (state._lockedVerdictExactKey || state.verdict?.exactRouteKey || rawKey));
    const baseKey = toBaseDictKey(exactKey);
    _prevOpenCinema.call(this, baseKey, fromArchive);
    if (state.endingAnim) {
      state.endingAnim.key = baseKey;
      state.endingAnim.exactRouteKey = exactKey;
      state.endingAnim.act = 0;
      state.endingAnim.tick = 1;
    }
    updateEndingCinemaUI();
  };

  // 接管終局電影過場的「上一幕 / 下一幕」按鈕，支援真結局 XIII 的 6 幕（0..5）
  document.addEventListener('DOMContentLoaded', () => {
    const rebindCinemaBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el || !el.parentNode) return;
      const clone = el.cloneNode(true);
      el.parentNode.replaceChild(clone, el);
      clone.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn();
      });
    };

    rebindCinemaBtn('btn-end-cinema-prev', () => {
      state.endingAnim.act = Math.max(0, (state.endingAnim.act || 0) - 1);
      state.endingAnim.tick = state.endingAnim.act * 480 + 1;
      state.endingAnim.staticBurst = 10;
      updateEndingCinemaUI();
    });

    rebindCinemaBtn('btn-end-cinema-next', () => {
      const exactKey = getExact18RouteKey(state.endingAnim?.exactRouteKey || state.endingAnim?.key);
      const maxAct = exactKey === 'twin_stars_dawn' ? 5 : 3;
      if ((state.endingAnim.act || 0) < maxAct) {
        state.endingAnim.act += 1;
        state.endingAnim.tick = state.endingAnim.act * 480 + 1;
        state.endingAnim.staticBurst = 10;
        updateEndingCinemaUI();
      } else {
        triggerEnding(exactKey);
      }
    });

    rebindCinemaBtn('btn-end-cinema-finish', () => {
      const exactKey = getExact18RouteKey(state.endingAnim?.exactRouteKey || state.endingAnim?.key);
      triggerEnding(exactKey);
    });

    rebindCinemaBtn('btn-rewatch-end-cinema', () => {
      const exactKey = getExact18RouteKey(state._lastTriggeredExactRouteKey || state.endingAnim?.exactRouteKey || state.endingAnim?.key);
      openEndingCinema(exactKey, Boolean(state.endingAnim?.fromArchive));
    });
  });

  const _prevEndCinemaUI = updateEndingCinemaUI;
  updateEndingCinemaUI = function() {
    const exactKey = getExact18RouteKey(state.endingAnim?.exactRouteKey || state.endingAnim?.key);
    const ov = ROUTE_OVERRIDES_18[exactKey];
    const headerEl = document.getElementById('end-cinema-header');
    if (headerEl) {
      headerEl.textContent = exactKey === 'twin_stars_dawn'
        ? '🌟 TRUE ENDING EPILOGUE // 晨星雙星六幕史詩紀錄'
        : '🎞️ EPILOGUE REEL // 終局電影紀錄';
    }

    if (ov) {
      const maxAct = (ov.totalActs || 4) - 1;
      const act = Math.max(0, Math.min(maxAct, state.endingAnim.act || 0));
      state.endingAnim.act = act;
      const badgeEl = document.getElementById('end-cinema-act-badge');
      const titleEl = document.getElementById('end-cinema-title');
      const subEl = document.getElementById('end-cinema-subtitle');
      const nextBtn = document.getElementById('btn-end-cinema-next');

      const roman6 = ['ACT I / VI', 'ACT II / VI', 'ACT III / VI', 'ACT IV / VI', 'ACT V / VI', 'FINALE // VI'];
      const roman4 = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'THE END'];
      if (badgeEl) badgeEl.textContent = (ov.totalActs === 6 ? roman6[act] : roman4[act]) || 'ACT I';
      if (titleEl) {
        titleEl.textContent = ov.cinema.actTitles[act] || ov.cinema.actTitles[0];
        titleEl.style.color = ov.accent;
      }
      if (subEl) {
        const rawCap = ov.cinema.captions[act] ?? ov.cinema.captions[0];
        const capText = (typeof rawCap === 'string')
          ? rawCap
          : (rawCap && (rawCap.desc || rawCap.text || rawCap.narration || rawCap.subtitle)) || '';
        subEl.dataset.fullText = capText;
        subEl.textContent = capText;
        subEl.style.color = '#fffbeb';
      }
      if (nextBtn) nextBtn.textContent = act >= maxAct ? '📜 查看終局檔案' : '下一幕 ▶';
      syncEndingProgressGrid(ov.totalActs || 4, act, ov.accent);
      return;
    }

    syncEndingProgressGrid(4, Math.min(2, state.endingAnim?.act || 0), 'var(--crt-primary)');
    return _prevEndCinemaUI.apply(this, arguments);
  };

  // =======================================================================
  // 五、真結局 XIII 專屬 6 幕高精細史詩過場畫面渲染器（1920x1080 HD）
  // =======================================================================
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
        if (state.endingAnim.tick % 500 === 0 && state.endingAnim.act < 5) {
          state.endingAnim.act++;
          state.endingAnim.staticBurst = 12;
          updateEndingCinemaUI();
        }
      }

      const act = Math.max(0, Math.min(5, state.endingAnim.act || 0));
      const t = state.endingAnim.tick;
      const w = canvas.width;
      const h = canvas.height;

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.scale(w / 640, h / 360);

      if (act === 0) {
        // 第一幕：零點雙星・全城 12 座轉播塔同時共振
        const sky = ctx.createLinearGradient(0, 0, 0, 360);
        sky.addColorStop(0, '#040917'); sky.addColorStop(0.65, '#0e1f38'); sky.addColorStop(1, '#1e293b');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 360);

        // 星空與交會的金色＆青色雙星
        for (let s = 0; s < 35; s++) {
          ctx.fillStyle = s % 3 === 0 ? '#ffd166' : '#e2e8f0';
          ctx.fillRect((s * 89) % 640, (s * 43) % 165, 2, 2);
        }
        const pulse = (t % 56) * 2.2;
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.78)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(320, 84, 18 + pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.62)';
        ctx.beginPath(); ctx.arc(320, 84, 42 + pulse * 0.85, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(308, 84, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(332, 84, 8, 0, Math.PI * 2); ctx.fill();

        // 城市天際線與 5 座亮起青金訊號的轉播塔
        const towers = [84, 198, 320, 442, 556];
        towers.forEach((tx, idx) => {
          const th = idx === 2 ? 148 : 112;
          ctx.fillStyle = '#0f172a'; ctx.fillRect(tx - 16, 286 - th, 32, th);
          ctx.fillStyle = '#334155'; ctx.fillRect(tx - 3, 256 - th, 6, 30);
          const blink = ((t + idx * 9) % 24) < 16;
          ctx.fillStyle = blink ? '#ffd166' : '#00f5d4';
          ctx.beginPath(); ctx.arc(tx, 254 - th, 6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#090f1d'; ctx.fillRect(0, 286, 640, 74);
      } else if (act === 1) {
        // 第二幕：防爆閘開啟・不流血的繳械
        const g = ctx.createLinearGradient(0, 0, 0, 360);
        g.addColorStop(0, '#071324'); g.addColorStop(1, '#1e293b');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
        // 監視塔開啟的防爆大門與灑出的金色晨光
        ctx.fillStyle = '#1e293b'; ctx.fillRect(48, 92, 146, 188);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(86, 128, 70, 152);
        // 吹哨者灰鴿與老周在門口揮手
        ctx.fillStyle = '#334155'; ctx.fillRect(102, 206, 18, 74);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(104, 186, 14, 18);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(130, 210, 18, 70);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(132, 190, 14, 18);
        // 雪地上整齊放下的步槍與和平站立的年輕守衛
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 280, 640, 80);
        [264, 326, 388].forEach((gx) => {
          ctx.fillStyle = '#2d3142'; ctx.fillRect(gx, 204, 24, 76);
          ctx.fillStyle = '#fde68a'; ctx.fillRect(gx + 4, 182, 16, 20);
        });
        ctx.fillStyle = '#451a03'; ctx.fillRect(468, 256, 108, 24);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(492, 246, 44, 10);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(542, 248, 12, 8);
      } else if (act === 2) {
        // 第三幕：雪原專列・北境歸來的總編沈默舟
        const dawn = ctx.createLinearGradient(0, 0, 0, 360);
        dawn.addColorStop(0, '#c2410c'); dawn.addColorStop(0.5, '#fb923c'); dawn.addColorStop(1, '#fef08a');
        ctx.fillStyle = dawn; ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 266, 640, 94);
        // 北境專列車廂與晨星徽記
        ctx.fillStyle = '#1e293b'; ctx.fillRect(24, 148, 186, 118);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(24, 214, 186, 12);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(182, 184, 14, 0, Math.PI * 2); ctx.fill();
        // 總編沈默舟走下車廂與林默握手重逢
        ctx.fillStyle = '#475569'; ctx.fillRect(244, 188, 28, 78);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(248, 166, 20, 20);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(246, 160, 24, 6);
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(302, 192, 28, 74);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(306, 170, 20, 20);
        // 遠處市民歡呼剪影
        [410, 456, 502, 548].forEach((cx, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? '#588157' : '#457b9d';
          ctx.fillRect(cx, 196, 24, 70);
          ctx.fillStyle = '#fde68a'; ctx.fillRect(cx + 4, 176, 16, 18);
        });
      } else if (act === 3) {
        // 第四幕：銅牌重掛・《晨星報》報社大門重新揭牌
        const sky = ctx.createLinearGradient(0, 0, 0, 360);
        sky.addColorStop(0, '#0369a1'); sky.addColorStop(1, '#fde68a');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 360);
        // 《晨星報》古典磚石門樓
        ctx.fillStyle = '#334155'; ctx.fillRect(116, 56, 408, 234);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(248, 152, 144, 138);
        // 金光閃耀的《晨星報》黃銅匾額
        ctx.fillStyle = '#ffd166'; ctx.fillRect(216, 86, 208, 44);
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.strokeRect(220, 90, 200, 36);
        ctx.fillStyle = '#78350f'; ctx.font = 'bold 20px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE MORNING STAR', 320, 115);
        ctx.textAlign = 'left';
        // 門前派發復刊號外與相擁的林默與總編
        ctx.fillStyle = '#3c4f3d'; ctx.fillRect(268, 206, 28, 84);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(272, 184, 20, 20);
        ctx.fillStyle = '#475569'; ctx.fillRect(324, 204, 28, 86);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(328, 182, 20, 20);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 290, 640, 70);
      } else if (act === 4) {
        // 第五幕：高牆傾頹・春日陽光下母親與小語在白鴿與花海中奔跑
        const g = ctx.createLinearGradient(0, 0, 0, 360);
        g.addColorStop(0, '#0284c7'); g.addColorStop(1, '#bae6fd');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(530, 64, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 256, 640, 104);
        // 拆除的高牆基座與迎風飄揚的晨星白旗
        ctx.fillStyle = '#64748b'; ctx.fillRect(272, 224, 96, 32);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(318, 118, 4, 106);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(322, 118, 66, 36);
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(355, 136, 10, 0, Math.PI * 2); ctx.fill();
        // 母親與康復的小語手牽手漫步在開滿野花的草地上
        ctx.fillStyle = '#6d597a'; ctx.fillRect(156, 184, 28, 72);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(160, 162, 20, 20);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(204, 198, 24, 58);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(208, 178, 16, 18);
        for (let f = 0; f < 16; f++) {
          ctx.fillStyle = f % 2 === 0 ? '#ffffff' : '#fef08a';
          ctx.fillRect(42 + f * 38, 274 + (f % 3) * 14, 6, 6);
        }
        // 飛翔的白鴿群
        for (let b = 0; b < 8; b++) {
          const bx = 68 + b * 72 + ((t * 0.9) % 64);
          const by = 64 + (b % 3) * 26 + Math.sin(t * 0.12 + b) * 6;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, 14, 5);
        }
      } else {
        // 第六幕（終章）：雙星並輝全城燈火與真結局最高榮譽落款
        const bg = ctx.createLinearGradient(0, 0, 0, 360);
        bg.addColorStop(0, '#040a1a'); bg.addColorStop(1, '#0f1e3a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 360);
        const halo = 0.65 + 0.35 * Math.sin(t * 0.08);
        ctx.fillStyle = `rgba(255, 209, 102, ${0.18 * halo})`;
        ctx.beginPath(); ctx.arc(320, 96, 86, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(306, 82, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00f5d4'; ctx.beginPath(); ctx.arc(334, 88, 9, 0, Math.PI * 2); ctx.fill();

        for (let i = 0; i < 16; i++) {
          const bh = 68 + ((i * 31) % 78);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(i * 42, 326 - bh, 36, bh);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(i * 42 + 8, 338 - bh, 6, 6);
          ctx.fillRect(i * 42 + 22, 350 - bh, 6, 6);
        }
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 28px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE END — TRUE ENDING XIII', 320, 166);
        ctx.fillStyle = '#e0fbfc'; ctx.font = 'bold 16px "Courier New", monospace';
        ctx.fillText('THE MORNING STAR // TWIN STARS DAWN', 320, 198);
        ctx.textAlign = 'left';
      }

      ctx.restore();
      const roman6 = ['ACT I / VI', 'ACT II / VI', 'ACT III / VI', 'ACT IV / VI', 'ACT V / VI', 'FINALE // VI'][act];
      const title6 = ROUTE_OVERRIDES_18.twin_stars_dawn.cinema.actTitles[act];
      drawCinematicFrameChrome(ctx, w, h, `${roman6} // TRUE ENDING XIII — TWIN STARS DAWN`, title6, '#ffd166');
      return;
    }

    const savedKey = state.endingAnim.key;
    state.endingAnim.key = exactKey;
    _prevRenderCinema.apply(this, arguments);
    state.endingAnim.key = savedKey;
  };

  // =======================================================================
  // 六、最終報告頁統一鎖定（報告標題、印章、卡片、時間線、首尾對照表）
  // =======================================================================
  if (typeof triggerEnding === 'function') {
    const _prevTriggerEnding = triggerEnding;
    triggerEnding = function(rawKey) {
      const exactKey = getExact18RouteKey(rawKey);
      const baseKey = toBaseDictKey(exactKey);
      _prevTriggerEnding.call(this, baseKey);
      state._lastTriggeredExactRouteKey = exactKey;
      resetAllTransientBranchFlags();

      const ov = ROUTE_OVERRIDES_18[exactKey];
      const data = ov ? ov.report : (ENDINGS_DATA[exactKey] || ENDINGS_DATA[baseKey] || ENDINGS_DATA.winter_survivor);

      const endScreen = document.getElementById('ending-screen');
      const hdr = document.getElementById('ending-archive-header');
      const codeEl = document.getElementById('ending-doc-code');
      const subjEl = document.getElementById('ending-doc-subject');
      const titleEl = document.getElementById('ending-title');
      const bodyEl = document.getElementById('ending-body');
      const sealEl = document.getElementById('ending-stamp-seal');
      const cardsEl = document.getElementById('ending-epilogue-cards');
      const tlEl = document.getElementById('ending-timeline-list');
      const compBox = document.getElementById('ending-dossier-comparison');

      if (ov) {
        if (typeof saveUnlockedEnding === 'function' && exactKey === 'twin_stars_dawn') {
          saveUnlockedEnding('twin_stars_dawn');
        }
        if (endScreen) endScreen.className = `stage-panel crt-box ${ov.mood}`;
        if (hdr) hdr.textContent = data.archiveHeader;
        if (codeEl) codeEl.textContent = data.docCode;
        if (subjEl) subjEl.textContent = data.docSubject;
        if (titleEl) {
          titleEl.textContent = data.title;
          titleEl.style.color = ov.accent;
        }
        if (bodyEl) bodyEl.textContent = data.body;
        if (sealEl) {
          sealEl.textContent = data.stamp;
          sealEl.style.color = data.stampColor;
          sealEl.style.borderColor = data.stampColor;
        }
        if (cardsEl && Array.isArray(data.epilogueNotes)) {
          cardsEl.innerHTML = data.epilogueNotes.map(n => `
            <div class="epilogue-note-card" style="border-left-color:${ov.accent};">
              <div style="font-weight:bold; color:${ov.accent}; margin-bottom:3px;">${n.tag}</div>
              <div>${n.text}</div>
            </div>
          `).join('');
        }
        if (tlEl && Array.isArray(data.timeline)) {
          tlEl.innerHTML = data.timeline.map(line => `<div>• ${line}</div>`).join('');
        }
      }

      if (compBox) {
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
              <div>• 終期定性：${data.title || '已歸檔'}</div>
            </div>
          </div>
        `;
      }
    };
  }

  // =======================================================================
  // 七、v11.1 全結局過場全幅高清化與大氣光影增強（修正非真結局僅佔左上角問題）
  // =======================================================================
  const _v11RenderCinema = renderEndingCinemaCanvas;
  renderEndingCinemaCanvas = function() {
    const canvas = document.getElementById('ending-cinema-canvas');
    if (!canvas || !state.endingAnim || !state.endingAnim.active) return;

    const ctx = syncHighResCanvas(canvas, 1920, 1080);
    const exactKey = getExact18RouteKey(state.endingAnim.exactRouteKey || state.endingAnim.key);

    if (exactKey === 'twin_stars_dawn') {
      return _v11RenderCinema.apply(this, arguments);
    }

    // 先暫時把 canvas 邏輯繪製座標縮放 6 倍（320x190 -> 1920x1080），讓所有舊版 17 條結局分鏡滿版高清呈現！
    const w = canvas.width;
    const h = canvas.height;
    const baseKey = toBaseDictKey(exactKey);
    const savedKey = state.endingAnim.key;
    state.endingAnim.key = baseKey;

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(w / 320, h / 190);
    _prevRenderCinema.apply(this, arguments);
    ctx.restore();

    state.endingAnim.key = savedKey;

    // 疊加電影級大氣光影、專屬粒子特效與上下寬銀幕標題列
    const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
    const t = state.endingAnim.tick || 0;
    const ov = ROUTE_OVERRIDES_18[exactKey];
    const meta = (typeof ENDING_ARCHIVE_META !== 'undefined') ? ENDING_ARCHIVE_META.find(m => m.key === exactKey) : null;
    const endData = (typeof ENDINGS_DATA !== 'undefined' && (ENDINGS_DATA[exactKey] || ENDINGS_DATA[baseKey])) || {};
    const v630 = (typeof ENDINGS_V630 !== 'undefined' && (ENDINGS_V630[exactKey] || ENDINGS_V630[baseKey])) || {};

    let accent = ov ? ov.accent : '#33ff66';
    let tint = 'rgba(0, 0, 0, 0)';
    let particleType = 'snow';

    if (exactKey.includes('harmony_zero') || exactKey === 'tribunal_liquidation') {
      accent = exactKey === 'tribunal_liquidation' ? '#c77dff' : '#ff4d4d';
      tint = exactKey === 'tribunal_liquidation' ? 'rgba(88, 28, 135, 0.22)' : 'rgba(127, 29, 29, 0.20)';
      particleType = 'ash';
    } else if (exactKey.startsWith('family_perished')) {
      accent = exactKey === 'family_perished_mom' ? '#48cae4' : '#94a3b8';
      tint = 'rgba(15, 23, 42, 0.26)';
      particleType = 'heavy_snow';
    } else if (exactKey.startsWith('rebellion_')) {
      accent = exactKey === 'rebellion_bloodless' ? '#00f5d4' : (exactKey === 'rebellion_redemption' ? '#f4a261' : '#ffd166');
      tint = 'rgba(234, 88, 12, 0.16)';
      particleType = 'embers';
    } else if (exactKey === 'loyal_director' || exactKey === 'young_hawk') {
      accent = '#ffd166';
      tint = 'rgba(180, 83, 9, 0.14)';
      particleType = 'dust';
    } else if (exactKey === 'black_gold_tycoon') {
      accent = '#fbbf24';
      tint = 'rgba(245, 158, 11, 0.16)';
      particleType = 'gold';
    } else if (exactKey === 'double_agent_ghost' || exactKey === 'border_ferryman' || exactKey === 'southern_post') {
      accent = '#38bdf8';
      tint = 'rgba(14, 116, 144, 0.16)';
      particleType = 'snow';
    } else if (exactKey === 'truth_martyr') {
      accent = '#f87171';
      tint = 'rgba(220, 38, 38, 0.22)';
      particleType = 'sparks';
    }

    ctx.save();
    // 1. 氛圍色調罩層與頂部柔光
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    const topGlow = ctx.createRadialGradient(w * 0.5, h * 0.18, 40, w * 0.5, h * 0.25, w * 0.55);
    topGlow.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. 電影級前景景深粒子（火星 / 飛雪 / 金粉 / 灰燼）
    const count = particleType === 'heavy_snow' ? 75 : 46;
    for (let i = 0; i < count; i++) {
      let px, py, sz;
      if (particleType === 'embers' || particleType === 'sparks') {
        px = ((i * 137 + Math.sin(t * 0.04 + i) * 42) % w + w) % w;
        py = h - ((t * 2.4 + i * 67) % h);
        sz = particleType === 'sparks' ? 4 : 5;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(251, 146, 60, 0.8)';
      } else if (particleType === 'gold') {
        px = (i * 151 + Math.sin(t * 0.02 + i) * 28) % w;
        py = (i * 89 + t * 1.1) % h;
        sz = 5;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.78)';
      } else {
        const wind = particleType === 'heavy_snow' ? 2.6 : 1.3;
        px = ((i * 173 - t * wind) % w + w) % w;
        py = (i * 97 + t * (particleType === 'heavy_snow' ? 2.4 : 1.4)) % h;
        sz = particleType === 'heavy_snow' ? 5 : 3.5;
        ctx.fillStyle = particleType === 'ash' ? 'rgba(203, 213, 225, 0.52)' : 'rgba(248, 250, 252, 0.78)';
      }
      ctx.fillRect(px, py, sz, sz);
    }

    // 3. 微妙 CRT 掃描線質感
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 6) {
      ctx.fillRect(0, sy, w, 2);
    }
    ctx.restore();

    const roman4 = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'THE END'];
    const routeLabel = meta ? `${meta.num}. ${meta.name}` : (endData.title || exactKey);
    const actTitle = (ov && ov.cinema && ov.cinema.actTitles[act])
      || (v630.actTitles && v630.actTitles[act])
      || routeLabel;
    drawCinematicFrameChrome(ctx, w, h, `${roman4[act]} // ${routeLabel}`, actTitle, accent);
  };

  // =======================================================================
  // 八、v11.1 審核失敗超大顯眼警告橫幅與全螢幕紅框警示
  // =======================================================================
  let _auditSpotlightTimer = null;
  function showAuditFailureSpotlight(rawMsg) {
    const cleanText = String(rawMsg || '').replace(/^🚨\s*/, '');
    let box = document.getElementById('audit-failure-spotlight');
    if (!box) {
      box = document.createElement('div');
      box.id = 'audit-failure-spotlight';
      document.body.appendChild(box);
    }
    box.innerHTML = `
      <div class="afs-kicker">⚠️ AUDIT VIOLATION // 真理部審查失誤警報</div>
      <div class="afs-main">🚨 ${cleanText}</div>
      <div class="afs-sub">請立即核對今日禁詞與封包印鑑，避免和諧指數持續崩跌！</div>
    `;
    box.style.display = 'block';
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = 'auditAlertPop 0.32s ease-out';

    document.body.classList.add('audit-red-flash');
    if (_auditSpotlightTimer) clearTimeout(_auditSpotlightTimer);
    _auditSpotlightTimer = setTimeout(() => {
      if (box) box.style.display = 'none';
      document.body.classList.remove('audit-red-flash');
    }, 3400);
  }

  if (typeof showToast === 'function') {
    const _origShowToast = showToast;
    showToast = function(msg, type = 'normal') {
      _origShowToast.call(this, msg, type);
      const isAuditError = type === 'danger' || /警報|嚴重失職|違規漏放|誤捕|誤刪|審查失誤|特命違規|竄改失敗|扣罰/.test(String(msg));
      if (isAuditError) {
        const container = document.getElementById('toast-container');
        if (container && container.lastElementChild) {
          container.lastElementChild.classList.add('danger');
        }
        const ws = document.getElementById('game-workstation');
        if (ws && !ws.classList.contains('hidden')) {
          showAuditFailureSpotlight(msg);
        }
      }
    };
  }

})();

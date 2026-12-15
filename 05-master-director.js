// [MODULE 05/05] js/05-master-director.js — v10.0 單一真相來源（18路線全階段零回退統一架構）
// =========================================================================
// Neo-Autoria Terminal v10.0 — Single Source of Truth Architecture
// 徹底統一：開頭8幕HD + 18路線（第7夜前夕 / 午夜轉場 / 判決台 / 4幕電影畫面與字幕 / 終局報告 / 首尾對照 / 圖鑑與重看）
// =========================================================================
(function initNeoAutoriaV10MasterArchitecture() {
  // =======================================================================
  // 一、18 路線高階分支與真結局 XIII 完整註冊表（Single Source of Truth）
  // =======================================================================
  const ROUTE_OVERRIDES_18 = {
    twin_stars_dawn: {
      baseKey: 'twin_stars_dawn',
      num: 'XIII',
      shortName: '🌟 晨星破曉・雙星並輝（真結局）',
      mood: 'mood-hope',
      accent: '#ffd166',
      eveTitle: '🌟 第七日午夜 23:58 // 雙星共振頻段已全線鎖定',
      eveDesc: '塔內防爆閘門的控制燈轉為青金色，城市各區的閣樓窗戶正一盞接一盞亮起微光——灰鴿、老周與《晨星報》總編都在等待你按下最終同步鍵！',
      eveNote: '🌟 夜空中兩顆晨星交會出金色光暈，404B 樓下傳來市民低聲傳唱《晨星小夜曲》的旋律……',
      verdict: {
        sender: '發訊源：晨星雙星行動總指揮部 // 塔內外同步頻道',
        channel: '[最高機密・雙星共振鎖定]',
        body: '塔內密道與塔外光纖網已全數就緒！長按生物辨識感應區 2.2 秒，與老周、灰鴿及全城守護者同步點燃零流血黎明！',
        meta: '行動代號：TWIN STARS // 零流血全城光復與北境營救',
        btnMain: '🌟 啟動雙星共振全頻段黎明脈衝',
        btnSub: '長按 2.2 秒見證最終真結局',
        hint: '▼ 雙星軌道已交會！請按住金色諧振指紋 2.2 秒點亮全城破曉 ▼'
      },
      cinema: {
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
          { tag: '🎻 蘇菲母女、礦工遺孀與王大姐', text: '《晨星報》復刊一週年那天，來自邊境電台的小提琴旋律響徹全城，樓下王大姐端著熱騰騰的雜糧粥與母親相視而笑——春天真的來了。' }
        ]
      }
    },

    tribunal_liquidation: {
      baseKey: 'harmony_zero',
      num: 'I-B',
      shortName: '⚖️ 鐵幕清洗・革命法庭清算',
      mood: 'mood-tragic',
      accent: '#c77dff',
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
          { tag: '🏠 國宅 404B 的嘆息', text: '鄰居王大姐偶爾仍會替母親與小語送去熱湯，但門牌上「公審家屬」的標籤讓母女倆在寒風中抬不起頭。' },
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
          { tag: '🚪 402B 的暖湯', text: '王大姐得知噩耗後每天傍晚都會端來一碗熱小米粥，替你照看獨自在家的妹妹小語。' },
          { tag: '💊 床頭的氣喘噴霧', text: '你把所有加班津貼都換成了最高規格的藥品與無煙煤，再也沒讓 404B 的壁爐熄滅過。' },
          { tag: '🌼 窗台上的小白花', text: '開春融雪後，小語在窗台鐵罐裡種下一株白色野花，每天對著它輕聲說著白天在學校聽來的故事。' }
        ]
      }
    },

    family_perished_sis: {
      baseKey: 'family_perished',
      num: 'II-C',
      shortName: '🧸 寒夜永訣・白髮送黑',
      mood: 'mood-tragic',
      accent: '#94a3b8',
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
          '終章：白髮送黑・永冬之心'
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
        title: '結局 II-C：【寒夜永訣・白髮送黑】',
        stamp: '【白髮送黑】',
        stampColor: '#94a3b8',
        body: '斷藥的寒夜裡，小語最終沒能熬過急性氣喘發作，在母親懷裡慢慢停止了呼吸。一夜白髮的母親終日緊抱著小語的舊布偶枯坐窗前；而你披上黑色大衣回到 404 號終端前，再也沒有放行過任何一絲溫度。',
        timeline: [
          '藥瓶見底：未能及時補足進口氣喘噴霧，小語在寒潮夜裡急性發作離世。',
          '白髮送黑：母親因過度悲痛一夜白髮，終日守著小語的舊布偶沉默枯坐。',
          '冰封心扉：你化身為最冷酷無情的黑衣審查員，用高壓與沉默麻痺餘生。'
        ],
        epilogueNotes: [
          { tag: '🧸 窗台上的舊布偶', text: '母親把小語畫滿太陽的塗鴉本整齊疊在床頭，每天擦拭著那隻褪色的絨毛小熊。' },
          { tag: '🖤 冰封的 404 終端', text: '此後你塗銷每一份求助通訊時連眉毛都不曾動一下，整個真理部都畏懼這位沉默的黑衣審查員。' },
          { tag: '🍲 門外的熱粥', text: '王大姐每次把熱粥放在 404B 門口都會輕嘆一口氣，再也不敢提起「春天」這兩個字。' },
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

  // 將 18 路線資料同步註冊進所有基礎字典與圖鑑查詢，消除任何查找落空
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

  // 讓圖鑑查找（ENDING_ARCHIVE_META.find）也支援 5 條高階子分支標籤顯示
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
  // 二、畫布 1920x1080 基準比例同步 & 跨局狀態淨化
  // =======================================================================
  function syncHighResCanvas(canvas, baseW = 1920, baseH = 1080) {
    if (!canvas) return null;
    if (canvas.width !== baseW || canvas.height !== baseH) {
      canvas.width = baseW;
      canvas.height = baseH;
    }
    return canvas.getContext('2d');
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

  // =======================================================================
  // 三、唯一精確路線解析器（getExact18RouteKey / toBaseDictKey）
  // =======================================================================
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
  // 四、開頭 8 幕滿版 HD 導讀與同步字幕
  // =======================================================================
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

  // =======================================================================
  // 五、全階段統一路由管線（判決台 ➔ 4幕電影 ➔ 最終報告 ➔ 重看按鈕）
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

  const _prevOpenCinema = openEndingCinema;
  openEndingCinema = function(rawKey, fromArchive = false) {
    const exactKey = getExact18RouteKey(fromArchive ? rawKey : (state._lockedVerdictExactKey || state.verdict?.exactRouteKey || rawKey));
    const baseKey = toBaseDictKey(exactKey);
    _prevOpenCinema.call(this, baseKey, fromArchive);
    if (state.endingAnim) {
      state.endingAnim.key = baseKey;
      state.endingAnim.exactRouteKey = exactKey;
    }
    updateEndingCinemaUI();
  };

  const _prevEndCinemaUI = updateEndingCinemaUI;
  updateEndingCinemaUI = function() {
    const exactKey = getExact18RouteKey(state.endingAnim?.exactRouteKey || state.endingAnim?.key);
    const ov = ROUTE_OVERRIDES_18[exactKey];
    if (ov) {
      const act = Math.max(0, Math.min(3, state.endingAnim.act || 0));
      state.endingAnim.act = act;
      const badgeEl = document.getElementById('end-cinema-act-badge');
      const titleEl = document.getElementById('end-cinema-title');
      const subEl = document.getElementById('end-cinema-subtitle');
      const nextBtn = document.getElementById('btn-end-cinema-next');
      const roman = ['ACT I / IV', 'ACT II / IV', 'ACT III / IV', 'THE END'];
      if (badgeEl) badgeEl.textContent = roman[act] || 'ACT I / IV';
      if (titleEl) {
        titleEl.textContent = ov.cinema.actTitles[act] || ov.cinema.actTitles[0];
        titleEl.style.color = ov.accent;
      }
      if (subEl) {
        subEl.textContent = ov.cinema.captions[act] || ov.cinema.captions[0];
        subEl.style.color = '#fffbeb';
      }
      if (nextBtn) nextBtn.textContent = act >= 3 ? '📜 查看終局檔案' : '下一幕 ▶';
      for (let i = 0; i < 3; i++) {
        const bar = document.getElementById(`end-prog-${i}`);
        if (bar) bar.style.background = i <= act ? ov.accent : 'transparent';
      }
      return;
    }
    return _prevEndCinemaUI.apply(this, arguments);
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
          updateEndingCinemaUI();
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

  // =======================================================================
  // 六、最終報告頁統一鎖定（報告標題、印章、卡片、時間線、首尾對照表、重看按鈕）
  // =======================================================================
  document.addEventListener('DOMContentLoaded', () => {
    const rewatchBtn = document.getElementById('btn-rewatch-end-cinema');
    if (rewatchBtn && rewatchBtn.parentNode) {
      const clone = rewatchBtn.cloneNode(true);
      rewatchBtn.parentNode.replaceChild(clone, rewatchBtn);
      clone.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const exactKey = getExact18RouteKey(state._lastTriggeredExactRouteKey || state.endingAnim?.exactRouteKey || state.endingAnim?.key);
        openEndingCinema(exactKey, Boolean(state.endingAnim?.fromArchive));
      });
    }
  });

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
})();

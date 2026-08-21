// EXPORTS: ISopStep, ISop, MOCK_SOPS
export interface ISopStep {
  order: number
  title: string
  description: string
  requiredFiles: string[]
  attention: string
  pitfalls: string
}

export interface ISop {
  id: string
  title: string
  category: string
  steps: ISopStep[]
  source?: string
  createdAt: string
  updatedAt: string
}

export const MOCK_SOPS: ISop[] = [
  {
    id: '1',
    title: '員工到職流程',
    category: '到職類',
    source: 'mock',
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-01-15T10:00:00.000Z',
    steps: [
      {
        order: 1,
        title: '寄送到職邀請函',
        description: '向應徵者寄送正式到職邀請函，確認到職日期、地點、需攜帶資料。',
        requiredFiles: ['到職邀請函範本', '應徵者履歷'],
        attention: '需在到職前 7 個工作日內寄送',
        pitfalls: '遺漏薪資待遇說明，導致應徵者反覆確認'
      },
      {
        order: 2,
        title: '到職資料審核',
        description: '核驗身分證、學歷證明、離職證明等資料正本，收取影本歸檔。',
        requiredFiles: ['身分證影本', '學歷證明影本', '離職證明正本'],
        attention: '所有影本需應徵者簽名確認與正本一致',
        pitfalls: '未核對離職證明真實性導致用工風險'
      },
      {
        order: 3,
        title: '勞動契約簽署',
        description: '說明契約條款，應徵者確認無誤後簽署勞動契約及附件。',
        requiredFiles: ['勞動契約書', '保密協議', '員工手冊簽收單'],
        attention: '契約一式兩份，公司與員工各執一份',
        pitfalls: '試用期時長約定不符合法律規定'
      },
      {
        order: 4,
        title: '辦公用品與帳號開通',
        description: '發放識別證、電腦等辦公用品，開通信箱、OA、出勤系統帳號。',
        requiredFiles: ['辦公用品領用登記表', 'IT帳號開通清單'],
        attention: '提前 1 天與IT部門協調設備準備',
        pitfalls: '帳號權限設定錯誤影響首日工作'
      },
      {
        order: 5,
        title: '部門報到與到職訓練',
        description: '帶領新員工到部門報到，安排導師，組織新員工到職訓練。',
        requiredFiles: ['新員工訓練教材', '部門介紹資料'],
        attention: '訓練後需進行考核評估',
        pitfalls: '部門導師未提前溝通導致接待冷場'
      }
    ]
  },
  {
    id: '2',
    title: '員工離職流程',
    category: '離職類',
    source: 'mock',
    createdAt: '2024-01-16T10:00:00.000Z',
    updatedAt: '2024-01-16T10:00:00.000Z',
    steps: [
      {
        order: 1,
        title: '接收離職申請',
        description: '員工提交書面離職申請，HR確認申請日期與預計離職日期。',
        requiredFiles: ['離職申請書'],
        attention: '試用期提前 3 天，正式員工提前 30 天',
        pitfalls: '未保留書面申請紀錄產生勞動爭議'
      },
      {
        order: 2,
        title: '離職面談',
        description: '安排部門負責人與HR共同進行離職面談，了解離職原因。',
        requiredFiles: ['離職面談紀錄表'],
        attention: '面談結果需保密並歸檔',
        pitfalls: '面談流於形式未收集真實回饋'
      },
      {
        order: 3,
        title: '工作交接',
        description: '員工完成工作交接，填寫交接清單，交接人及監交人簽名確認。',
        requiredFiles: ['工作交接清單'],
        attention: '交接內容包括檔案、帳號、物品、待辦事項',
        pitfalls: '交接不完整導致後續工作斷層'
      },
      {
        order: 4,
        title: '薪資與社保結算',
        description: '核算離職當月薪資、年假折算、補償金等，辦理社保公積金減員。',
        requiredFiles: ['離職薪資結算單'],
        attention: '需在離職當月完成社保減員申報',
        pitfalls: '年假折算計算錯誤引發爭議'
      },
      {
        order: 5,
        title: '開立離職證明',
        description: '員工辦理完所有手續後，開立離職證明並完成歸檔。',
        requiredFiles: ['離職證明'],
        attention: '離職證明需註明到職離職日期、職缺、離職原因',
        pitfalls: '離職證明表述不當引發法律風險'
      }
    ]
  },
  {
    id: '3',
    title: '招募面試流程',
    category: '招募類',
    source: 'mock',
    createdAt: '2024-01-17T10:00:00.000Z',
    updatedAt: '2024-01-17T10:00:00.000Z',
    steps: [
      {
        order: 1,
        title: '需求確認與JD發佈',
        description: '與用人部門確認招募需求、職缺說明書，發佈招募資訊。',
        requiredFiles: ['職缺說明書(JD)', '招募管道帳號'],
        attention: 'JD 需經部門負責人簽核後發佈',
        pitfalls: 'JD 職責描述不清導致應徵者匹配度低'
      },
      {
        order: 2,
        title: '履歷篩選',
        description: '收集各管道履歷，進行初步篩選，推薦給用人部門複審。',
        requiredFiles: ['履歷篩選紀錄表'],
        attention: '篩選標準需與用人部門事先對齊',
        pitfalls: '篩選過於嚴苛導致應徵者不足'
      },
      {
        order: 3,
        title: '面試安排',
        description: '協調面試官與應徵者時間，寄送面試通知，準備面試資料。',
        requiredFiles: ['面試邀請郵件範本', '面試評估表'],
        attention: '提前 1 天確認面試官與應徵者到場狀況',
        pitfalls: '面試官臨時爽約影響雇主品牌'
      },
      {
        order: 4,
        title: '面試評估與回饋',
        description: '組織多輪面試，收集面試官評估意見，同步應徵者面試結果。',
        requiredFiles: ['面試評估匯總表'],
        attention: '無論通過與否，3 個工作日內回饋應徵者',
        pitfalls: '回饋不及時導致應徵者接受其他 offer'
      },
      {
        order: 5,
        title: 'offer 發放與到職追蹤',
        description: '簽核通過後發放正式 offer，追蹤應徵者確認到職意向。',
        requiredFiles: ['offer 簽核單', 'offer 範本'],
        attention: 'offer 需明確薪資、職缺、報到時間等關鍵資訊',
        pitfalls: '口頭承諾與書面 offer 不一致引發爭議'
      }
    ]
  },
  {
    id: 'drive_recruit_interview_java',
    title: 'JAVA 面談流程（Jacky / Ben）',
    category: '招募類',
    source: 'mock',
    createdAt: '2026-05-27T04:20:03.849Z',
    updatedAt: '2026-05-27T04:20:03.849Z',
    steps: [
      {
        order: 1,
        title: '確認招募需求',
        description: '收到需求後，找 Jacky 確認招募重點、條件、年資、測驗題目與測驗時間。',
        requiredFiles: ['職缺條件', '測驗題目', '測驗時間資訊'],
        attention: '先確認條件再撈履歷，避免候選人方向錯誤',
        pitfalls: '未確認測驗時間，會影響現場面談節奏'
      },
      {
        order: 2,
        title: '履歷篩選與邀約',
        description: '撈履歷丟群組給 Jacky 篩選，邀約以現場面談為主。',
        requiredFiles: ['候選人履歷', '應徵基本資料表'],
        attention: '邀約成功後需同步敲定候選人與面試官時間',
        pitfalls: '履歷未先給 Jacky 篩選就邀約，可能造成面談不匹配'
      },
      {
        order: 3,
        title: '發行事曆與準備現場資料',
        description: '雙方敲定時間後，發行事曆給 HR、Leon、行政，預約會議室，並列印履歷與資料表。',
        requiredFiles: ['面試事曆', '會議室預約', '紙本履歷', '資料表'],
        attention: '行政與 Leon 都需收到事曆',
        pitfalls: '忘記預約會議室或列印紙本資料，會影響面試當天流程'
      },
      {
        order: 4,
        title: '現場測驗與初面',
        description: '候選人到場後先寫測驗與資料表簽名，告知 Jacky 已到並提供紙本履歷；測驗時間到後收卷給 Jacky 初面。',
        requiredFiles: ['測驗卷', '資料表', '紙本履歷'],
        attention: 'Jacky 面談後會回覆是否要用此人',
        pitfalls: '未即時收卷或未通知 Jacky，會拖延後續面談'
      },
      {
        order: 5,
        title: 'HR 收尾與結果告知',
        description: 'Jacky 面談後由 HR 面談收尾送客，告知約 10 個上班天會有錄取結果。',
        requiredFiles: ['面試評估紀錄'],
        attention: '說明結果回覆時間，降低候選人等待焦慮',
        pitfalls: '未留下清楚回覆時程，候選人可能重複追問'
      },
      {
        order: 6,
        title: '二面書審與 Zoom 安排',
        description: '累積 2 至 3 位候選人後，將面試評估、履歷、資料表提供給 Ben 書審挑人；二面以 Zoom 進行。',
        requiredFiles: ['面試評估', '履歷', '資料表', 'Zoom 會議連結'],
        attention: 'Ben 通常安排下午時段，但仍需雙方確認',
        pitfalls: '面試前未提供會議連結，候選人可能無法準時進會議'
      },
      {
        order: 7,
        title: '追蹤錄取與 offer',
        description: '追蹤 Ben 回覆錄取結果，錄取後先口頭 offer，候選人有意願後再寄正式 offer 信。',
        requiredFiles: ['offer 信件範本', '錄取通知書'],
        attention: '正式 offer 前先確認候選人意願',
        pitfalls: '口頭 offer 與正式信件內容不一致，容易引發爭議'
      }
    ]
  },
  {
    id: 'drive_recruit_interview_frontend_flutter',
    title: '前端 / Flutter 面談流程（Leo / 阿飛）',
    category: '招募類',
    source: 'mock',
    createdAt: '2026-05-27T04:20:03.849Z',
    updatedAt: '2026-05-27T04:20:03.849Z',
    steps: [
      {
        order: 1,
        title: '確認招募需求',
        description: '收到需求後，找 Leo 確認招募重點、條件、年資、測驗題目與測驗時間。',
        requiredFiles: ['職缺條件', '測驗題目', '測驗時間資訊'],
        attention: '前端與 Flutter 需求都先與 Leo 對齊',
        pitfalls: '未確認需求就篩履歷，容易邀約到不適合的人'
      },
      {
        order: 2,
        title: '履歷篩選與現場邀約',
        description: '撈履歷丟群組給 Leo 篩選，邀約以現場面談為主。',
        requiredFiles: ['候選人履歷', '應徵基本資料表'],
        attention: '邀約成功後敲定雙方時間',
        pitfalls: '未同步面試官時間，可能需重排面談'
      },
      {
        order: 3,
        title: '發行事曆與準備資料',
        description: '發行事曆給 HR、Leon、行政，預約會議室，列印履歷與資料表。',
        requiredFiles: ['面試事曆', '會議室預約', '紙本履歷', '資料表'],
        attention: '現場面談前先把紙本資料備好',
        pitfalls: '資料表未列印會讓候選人到場後等待'
      },
      {
        order: 4,
        title: '候選人到場與 Leo 初面',
        description: '候選人到場先完成資料表簽名，告知 Leo 候選人已到並提供紙本履歷；Leo 會自行處理測驗與面談。',
        requiredFiles: ['資料表', '紙本履歷'],
        attention: 'Leo 線不需要 HR 收測驗卷',
        pitfalls: '誤用 JAVA 流程收卷，可能干擾 Leo 的測驗安排'
      },
      {
        order: 5,
        title: 'HR 收尾與結果告知',
        description: 'Leo 面談後由 HR 面談收尾送客，告知約 10 個上班天會有錄取結果。',
        requiredFiles: ['面試評估紀錄'],
        attention: '維持一致的候選人回覆口徑',
        pitfalls: '未告知回覆時間，候選人可能持續詢問進度'
      },
      {
        order: 6,
        title: '阿飛二面安排',
        description: '累積 2 至 3 位候選人後，將面試評估、履歷、資料表提供給阿飛書審挑人；二面以 Zoom 進行。',
        requiredFiles: ['面試評估', '履歷', '資料表', 'Zoom 會議連結'],
        attention: '面試前一天提醒雙方，面試前一小時提供會議連結',
        pitfalls: '候選人進 Zoom 後需提醒不開鏡頭，待阿飛進來介紹後關麥等待'
      },
      {
        order: 7,
        title: '追蹤錄取與 offer',
        description: '追蹤阿飛回覆錄取結果，錄取後先口頭 offer，候選人有意願後再寄正式 offer 信。',
        requiredFiles: ['offer 信件範本', '錄取通知書'],
        attention: '正式 offer 前先確認候選人意願',
        pitfalls: '未先口頭確認意願就寄信，可能造成後續往返'
      }
    ]
  },
  {
    id: 'drive_offboarding_sylvia',
    title: '離職流程（Sylvia 交接版）',
    category: '離職類',
    source: 'mock',
    createdAt: '2026-05-11T08:55:07.897Z',
    updatedAt: '2026-05-11T08:55:07.897Z',
    steps: [
      {
        order: 1,
        title: '確認離職申請與對接窗口',
        description: '員工申請離職後，與 Leon 告知並確認後續由 Leon 對接主管，或由人資對接主管。',
        requiredFiles: ['離職申請資訊'],
        attention: '需確認主管是否慰留以及是否已進行離職面談',
        pitfalls: '未確認對接窗口，容易造成主管與人資重複或漏接'
      },
      {
        order: 2,
        title: '確認最後工作日與離職日期',
        description: '確認最後工作日是否經勞資雙方合意，並確認最後工作日與離職日期是否一樣。',
        requiredFiles: ['離職日期確認紀錄'],
        attention: '日期需與員工、主管、人資三方資訊一致',
        pitfalls: '最後工作日與離職日期混淆，會影響薪資與權限處理'
      },
      {
        order: 3,
        title: '準備離職資料',
        description: '提前提供離職申請單與交接清冊給離職員工填寫，並準備離職證明書。',
        requiredFiles: ['離職申請單', '離職交接清冊', '離職證明書'],
        attention: '離職資料越早給，越能避免離職當天補件',
        pitfalls: '交接清冊未提前填寫，離職當天容易卡關'
      },
      {
        order: 4,
        title: '離職當日列印與用印',
        description: '列印勞健保轉出單兩張，一張留底、一張給員工；列印離職證明書並填寫用印申請單，取得印章後蓋大小章。',
        requiredFiles: ['勞健保轉出單', '離職證明書', '用印申請單'],
        attention: '勞健保轉出單不需用印；離職證明書用印後需複印黑白一張留底',
        pitfalls: '忘記複印用印版離職證明，會缺留底資料'
      },
      {
        order: 5,
        title: '確認交接與薪資',
        description: '與離職員工確認離職申請單及交接清冊內容無誤，請員工自行找對印窗口簽名；薪酬人資確認當月薪資無誤後請員工簽名。',
        requiredFiles: ['離職申請單', '交接清冊', '當月薪資確認'],
        attention: '薪資與交接都完成後，再協助員工退群組',
        pitfalls: '文件未簽完就交付離職證明，後續追補不易'
      },
      {
        order: 6,
        title: '交付離職文件',
        description: '以上事項都確認完成後，才交付離職證明書與勞健保轉出單給員工。',
        requiredFiles: ['離職證明書', '勞健保轉出單'],
        attention: '交付前再確認留底資料完整',
        pitfalls: '文件先交付但內部流程未完成，容易漏留資料'
      },
      {
        order: 7,
        title: '下班前與隔天權限處理',
        description: '下班前將指定期限打勾，指定期限改為員工離職當天並刪除座位圖；隔天刪除指紋門禁後台資料並改為不可通行。',
        requiredFiles: ['座位圖', '指紋門禁後台'],
        attention: '門禁資料包含姓名、別名、工號，需刪除為空白',
        pitfalls: '隔天忘記門禁不可通行設定，會留下權限風險'
      }
    ]
  },
  {
    id: 'drive_attendance_overtime_closing',
    title: '加班處理與出勤結算',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-06-17T03:34:51.527Z',
    updatedAt: '2026-06-17T03:34:51.527Z',
    steps: [
      {
        order: 1,
        title: '確認加班依據',
        description: '確認員工是否留下主管要求加班的訊息，以及回報實際加班時數的訊息。',
        requiredFiles: ['主管要求加班截圖', '實際加班時數回報截圖'],
        attention: '遠端加班與下班後遠端加班都需保留完整截圖',
        pitfalls: '缺少主管要求或工時回報截圖，後續簽核可能被退回'
      },
      {
        order: 2,
        title: '請員工補卡',
        description: '請員工補卡兩張，補卡時間為加班起迄時間，並附全部截圖與加班原因說明。',
        requiredFiles: ['補卡單', '加班原因說明', '截圖附件'],
        attention: '下班後遠端加班需選「下班(後)加班上班」與「下班(後)加班下班」',
        pitfalls: '補卡狀態選錯，會影響後續加班單判讀'
      },
      {
        order: 3,
        title: '補卡簽核完成後填加班單',
        description: '待補卡簽核流程結束後，再通知員工填加班單，並同樣附全部截圖與加班原因。',
        requiredFiles: ['加班單', '補卡簽核完成紀錄', '截圖附件'],
        attention: '流程順序是補卡完成後才填加班單',
        pitfalls: '太早填加班單，資料可能對不起來'
      },
      {
        order: 4,
        title: '月中出勤結算',
        description: '每月 20 號結算 1 號至 20 號資料，請未填假單者儘速送出，並催主管完成簽核。',
        requiredFiles: ['假單', '主管簽核紀錄', '出勤異常統計'],
        attention: '所有單據簽核流程需完畢',
        pitfalls: '假單或主管簽核未完成，會卡住結算'
      },
      {
        order: 5,
        title: '月底出勤結算',
        description: '月底最後一天結算 21 號至月底資料，確認表態全部回覆並完成異常備註。',
        requiredFiles: ['表態回覆', '異常備註', '出勤異常統計'],
        attention: 'Paul、Rex 需特別提醒表態回覆',
        pitfalls: '遲到、早退、忘刷未備註，會造成月底資料不完整'
      },
      {
        order: 6,
        title: '結算前最後檢查',
        description: '檢查是否仍有假單、簽核、表態或異常備註遺漏。',
        requiredFiles: ['結算檢查清單'],
        attention: '月中與月底都要做同樣檢查',
        pitfalls: '只檢查單據，忘記檢查表態與異常備註'
      }
    ]
  },
  {
    id: 'attendance_remote_overtime',
    title: '遠端加班處理',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-08-20T09:15:00.000Z',
    updatedAt: '2026-08-20T09:15:00.000Z',
    steps: [
      {
        order: 1,
        title: '確認主管要求與實際時數訊息',
        description: '確認員工是否有留下主管要求加班的訊息，以及員工回報實際加班時數的訊息。',
        requiredFiles: ['主管要求加班訊息截圖', '實際加班時數回報截圖'],
        attention: '兩種訊息都要確認，缺一項都先請員工補齊截圖。',
        pitfalls: '只確認加班時數，未確認主管要求加班依據，後續簽核可能被退回。'
      },
      {
        order: 2,
        title: '請員工補兩張卡',
        description: '請員工補卡兩張卡，補卡時間為加班起迄時間。',
        requiredFiles: ['補卡單 2 張', '加班起始時間', '加班結束時間'],
        attention: '補卡時間需對應實際加班起迄時間。',
        pitfalls: '只補一張卡或時間未對齊，會造成加班單資料不完整。'
      },
      {
        order: 3,
        title: '補卡附上截圖與加班原因',
        description: '兩張補卡皆須附全部截圖，並說明因加班原因。',
        requiredFiles: ['全部截圖附件', '加班原因說明'],
        attention: '每張補卡都要附完整截圖與原因，不要只附在其中一張。',
        pitfalls: '附件不完整會讓主管或 HR 退回補件。'
      },
      {
        order: 4,
        title: '等待補卡簽核完成',
        description: '確認補卡簽核流程結束後，再通知員工進行下一步填寫加班單。',
        requiredFiles: ['補卡簽核完成紀錄'],
        attention: '流程順序是補卡簽核完成後，才通知填加班單。',
        pitfalls: '補卡尚未簽完就填加班單，資料可能無法正確串接。'
      },
      {
        order: 5,
        title: '通知員工填加班單',
        description: '通知員工填加班單，並於加班單附全部截圖，說明因加班原因。',
        requiredFiles: ['加班單', '全部截圖附件', '加班原因說明'],
        attention: '加班單附件與原因需和補卡資料一致。',
        pitfalls: '補卡與加班單原因不一致，後續核對會耗時。'
      }
    ]
  },
  {
    id: 'attendance_after_work_remote_overtime',
    title: '下班後再遠端加班處理',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-08-20T09:20:00.000Z',
    updatedAt: '2026-08-20T09:20:00.000Z',
    steps: [
      {
        order: 1,
        title: '確認主管要求與實際時數訊息',
        description: '確認員工是否有留下主管要求加班的訊息，以及員工回報實際加班時數的訊息。',
        requiredFiles: ['主管要求加班訊息截圖', '實際加班時數回報截圖'],
        attention: '需先確認加班依據與實際時數都有留下紀錄。',
        pitfalls: '沒有主管要求加班訊息，後續補卡與加班單依據不足。'
      },
      {
        order: 2,
        title: '請員工補兩張下班後加班卡',
        description: '請員工補卡兩張卡，補卡狀態請選「下班(後)加班上班」與「下班(後)加班下班」。',
        requiredFiles: ['補卡單 2 張', '下班(後)加班上班', '下班(後)加班下班'],
        attention: '補卡狀態需選正確，不能用一般補卡狀態代替。',
        pitfalls: '狀態選錯會影響下班後加班的判讀與結算。'
      },
      {
        order: 3,
        title: '確認補卡時間與附件',
        description: '補卡時間為加班起迄時間，兩張補卡皆須附全部截圖，並說明因加班原因。',
        requiredFiles: ['加班起始時間', '加班結束時間', '全部截圖附件', '加班原因說明'],
        attention: '時間、截圖、原因三項都要一致。',
        pitfalls: '起迄時間與員工回報時數不一致，容易被退回確認。'
      },
      {
        order: 4,
        title: '等待補卡簽核完成',
        description: '待補卡簽核流程結束，再通知員工填加班單。',
        requiredFiles: ['補卡簽核完成紀錄'],
        attention: '先確認兩張補卡都完成簽核。',
        pitfalls: '其中一張補卡未完成就通知填加班單，會造成後續資料不完整。'
      },
      {
        order: 5,
        title: '通知員工填加班單',
        description: '通知員工填加班單，皆須附全部截圖，並說明因加班原因。',
        requiredFiles: ['加班單', '全部截圖附件', '加班原因說明'],
        attention: '加班單內容需與下班後補卡資料一致。',
        pitfalls: '補卡資料與加班單附件不一致，月底核對時容易重工。'
      }
    ]
  },
  {
    id: 'attendance_mid_end_month_closing_afei_valson',
    title: '月中/月底考勤結算（阿飛、Valson）',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-08-20T09:25:00.000Z',
    updatedAt: '2026-08-20T09:25:00.000Z',
    steps: [
      {
        order: 1,
        title: '確認結算週期',
        description: '每月同步做兩次結算：20 號結算 1 號至 20 號；月底最後一天結算 21 號至月底。',
        requiredFiles: ['月中結算期間 1-20 號', '月底結算期間 21 號-月底'],
        attention: '阿飛、Valson 的考勤結算需月中與月底各做一次。',
        pitfalls: '只做月底結算，月中缺漏會累積到月底才發現。'
      },
      {
        order: 2,
        title: '催未填假單人員送出',
        description: '檢查是否有人請假但尚未填假單，請未填假單的人員儘速送出。',
        requiredFiles: ['未填假單名單', '請假紀錄'],
        attention: '先把假單補齊，後續結算才不會卡住。',
        pitfalls: '漏催未填假單，會讓異常備註或出勤統計失準。'
      },
      {
        order: 3,
        title: '催主管完成簽核',
        description: '催主管簽核，確認所有單據簽核流程皆已完畢。',
        requiredFiles: ['待簽核單據清單', '主管簽核狀態'],
        attention: '所有單據簽核流程需完畢後再進入結算確認。',
        pitfalls: '單據仍在簽核中就結算，後續可能要重算。'
      },
      {
        order: 4,
        title: '確認表態全部回覆',
        description: '確認表態需全部回覆，Paul、Rex 需特別提醒。',
        requiredFiles: ['表態回覆清單', 'Paul 提醒紀錄', 'Rex 提醒紀錄'],
        attention: 'Paul、Rex 是固定需提醒對象。',
        pitfalls: '表態未回覆會造成結算資料缺口。'
      },
      {
        order: 5,
        title: '完成異常備註',
        description: '完成異常備註，包含遲到、早退、忘刷等狀況。',
        requiredFiles: ['遲到紀錄', '早退紀錄', '忘刷紀錄', '異常備註'],
        attention: '異常備註要能讓月底回看時理解處理原因。',
        pitfalls: '只標已處理但未寫原因，後續追查會不清楚。'
      },
      {
        order: 6,
        title: '最後檢查是否遺漏',
        description: '結算前再次檢查是否仍有假單、簽核、表態、異常備註或人員資料遺漏。',
        requiredFiles: ['考勤結算檢查清單'],
        attention: '月中與月底都需做最後一次總檢查。',
        pitfalls: '只檢查單一項目，忘記交叉核對假單、表態和異常備註。'
      }
    ]
  },
  {
    id: 'attendance_missing_punch_makeup',
    title: '補卡單（上下班忘刷）',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-08-21T00:00:00.000Z',
    updatedAt: '2026-08-21T00:00:00.000Z',
    steps: [
      {
        order: 1,
        title: '看到同仁申請補卡單',
        description: '有看到同仁申請上下班忘刷的補卡單時，先確認補卡類型是上班補卡或下班補卡，並記下補卡日期與同仁姓名。',
        requiredFiles: ['補卡單', '同仁姓名', '補卡日期'],
        attention: '先確認是上下班忘刷補卡，不要和加班補卡混在一起處理。',
        pitfalls: '只看到補卡單就直接登後台，可能漏掉異常 Excel 的累積次數紀錄。'
      },
      {
        order: 2,
        title: '先到異常 Excel 登記',
        description: '先到出勤異常 Excel 登記補卡紀錄與當月累積異常次數，備註格式可寫「下班補卡(8月累積1次異常,補卡1)」。',
        requiredFiles: ['出勤異常 Excel', '當月異常累積次數', '補卡次數'],
        attention: '月份、累積異常次數與補卡次數要一起更新，方便月底核對。',
        pitfalls: '忘記更新累積次數，月底統計會和後台紀錄對不起來。'
      },
      {
        order: 3,
        title: '追蹤補卡流程狀態',
        description: '留意補卡單是否跑完流程，狀態需區分「流程進行中」與「流程已結束」。流程尚未結束時先不要到後台完成登記。',
        requiredFiles: ['補卡單簽核狀態', '流程進行中紀錄', '流程已結束紀錄'],
        attention: '流程進行中只追蹤與註記，不做最終後台登記。',
        pitfalls: '流程未結束就先登後台，後續若補卡單退回或修改，資料會重工。'
      },
      {
        order: 4,
        title: '流程結束後至後台登記',
        description: '確認補卡流程已結束後，再到後台登記異常備註，備註格式可寫「下班補卡(8月累積1次異常,補卡1)」。',
        requiredFiles: ['後台出勤異常資料', '補卡流程完成紀錄', '異常備註'],
        attention: '後台備註需與異常 Excel 一致，方便月中與月底結算時交叉核對。',
        pitfalls: 'Excel 與後台備註格式不一致，後續查核時不容易判斷已處理狀態。'
      }
    ]
  },
  {
    id: 'attendance_late_flexible_buffer',
    title: '遲到（3次彈性緩衝）',
    category: '出勤類',
    source: 'mock',
    createdAt: '2026-08-21T00:00:00.000Z',
    updatedAt: '2026-08-21T00:00:00.000Z',
    steps: [
      {
        order: 1,
        title: '確認遲到是否在 10 分鐘內',
        description: '看到同仁遲到紀錄時，先確認遲到時間是否在 10 分鐘內，並確認是否屬於 3 次彈性緩衝範圍。',
        requiredFiles: ['出勤紀錄', '遲到分鐘數', '當月彈性緩衝次數'],
        attention: '此流程適用於遲到 10 分鐘內的彈性緩衝情境。',
        pitfalls: '未先確認遲到分鐘數就登記，可能把超過緩衝範圍的異常誤列為彈性緩衝。'
      },
      {
        order: 2,
        title: '先到異常 Excel 登記',
        description: '先到出勤異常 Excel 登記遲到紀錄與當月累積異常次數，備註格式可寫「遲到(8月累積1次異常,遲到1)」。',
        requiredFiles: ['出勤異常 Excel', '當月異常累積次數', '遲到次數'],
        attention: '累積異常次數與遲到次數要同步更新，方便後台登記與月底核對。',
        pitfalls: '只記錄遲到但未更新累積次數，後續後台備註容易不一致。'
      },
      {
        order: 3,
        title: '下個工作日至後台登記',
        description: '於下個工作日至後台登記異常備註，備註格式可寫「遲到(8月累積1次異常,遲到1)」。',
        requiredFiles: ['後台出勤異常資料', '異常備註', '出勤異常 Excel'],
        attention: '遲到建議下個工作日再登記，避免刷卡匯入覆蓋原本備註。',
        pitfalls: '當天太早登記後台，備註可能被後續刷卡資料匯入覆蓋。'
      },
      {
        order: 4,
        title: '改已處理並打勾存檔',
        description: '後台填入備註後，將狀態改為「已處理」，勾選該筆資料後存檔。',
        requiredFiles: ['已處理狀態', '勾選確認', '存檔結果'],
        attention: '後台備註需與異常 Excel 一致，例如「遲到(8月累積1次異常,遲到1)」。',
        pitfalls: '只填備註但忘記改已處理、打勾或存檔，系統仍會顯示待處理。'
      }
    ]
  },
  {
    id: 'drive_system_attendance_exception',
    title: '系統出勤異常與帳號處理',
    category: '系統類',
    source: 'mock',
    createdAt: '2026-05-27T08:20:35.476Z',
    updatedAt: '2026-05-27T08:20:35.476Z',
    steps: [
      {
        order: 1,
        title: '出勤異常查詢',
        description: '進入圖形選單 → 作業流程 → 出勤快速上線 → 出勤資料維護作業，使用漏斗條件與放大鏡查詢要更新的員工。',
        requiredFiles: ['出勤資料維護作業'],
        attention: '查詢前先確認欄位名稱與條件',
        pitfalls: '查錯人員會誤改其他員工備註'
      },
      {
        order: 2,
        title: '更新異常備註與狀態',
        description: '選取員工打勾，填寫備註文字，例如「遲到(7月累積1次異常,遲到1)」，並將處理狀態改為已處理。',
        requiredFiles: ['異常備註'],
        attention: '每次刷卡匯入會覆蓋原本備註，遲到建議隔天再備註',
        pitfalls: '補卡備註若在單據流程結束前填寫，可能被覆蓋'
      },
      {
        order: 3,
        title: '特殊出勤備註',
        description: '新人到職當天需補卡，可備註「新人到職,實際上班08:50(監視器)」；主管前晚聚餐隔天允許晚到，可直接改已處理並備註原因。',
        requiredFiles: ['監視器確認', '主管允許紀錄'],
        attention: '特殊狀況需留下可理解的備註',
        pitfalls: '備註太短，月底回看時無法判斷處理原因'
      },
      {
        order: 4,
        title: '簽核流程模擬試跑',
        description: '進入流程設定，展開 HRM-出勤管理，點請假單、加班單、補卡單或出差單，在流程定義空白處按右鍵執行模擬試跑。',
        requiredFiles: ['請假人員編號', '請假部門', '起始帳號'],
        attention: '執行前需輸入請假人員編號、請假部門與起始帳號',
        pitfalls: '起始帳號輸入錯誤，試跑結果會失準'
      },
      {
        order: 5,
        title: '手機綁定移除',
        description: '系統選單 → SCSEIP SYSTEM → 員工專區 → 手機綁定明細，選取員工後按編輯、刪除並存檔。',
        requiredFiles: ['手機綁定明細'],
        attention: '移除前再次確認員工姓名',
        pitfalls: '未存檔會導致綁定仍保留'
      },
      {
        order: 6,
        title: '密碼解鎖與重設',
        description: '原則上先請員工於登入畫面按忘記密碼自行處理；若需協助，至共用 → 設定 → 帳號基本資料解除鎖定或重設用戶密碼。',
        requiredFiles: ['帳號基本資料'],
        attention: '大陸主管可直接協助解鎖或重設密碼',
        pitfalls: '重設後未提醒員工登入修改密碼，會留下安全風險'
      }
    ]
  }
]

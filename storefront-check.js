(() => {
  const form = document.querySelector("#leaseCheckForm");
  const result = document.querySelector("#leaseCheckResult");
  if (!form || !result) return;

  const baseDocuments = [
    "店面完整地址、樓層與預計承租範圍",
    "房東提供的使用執照影本或建物用途資料",
    "核准竣工圖說；若無，先詢問房東或申請圖說",
    "現況平面圖、室內外照片與預計營業內容",
    "預計裝修、隔間、天花與用途範圍說明",
  ];
  const unique = (items) => [...new Set(items)];
  const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((node) => node.value);
  const renderList = (target, items) => {
    target.innerHTML = unique(items)
      .map((item) => `<li${item.includes("【放寬規定建議") ? ' class="lease-rule-advice"' : ""}>${item}</li>`)
      .join("");
  };
  const renderDownloads = (target, items) => {
    const uniqueItems = [...new Map(items.map((item) => [item.href, item])).values()];
    target.innerHTML = uniqueItems
      .map(
        (item) =>
          `<a class="lease-download" href="${item.href}" target="_blank" rel="noreferrer"><strong>${item.title}</strong><span>${item.note}</span><b>${item.direct ? "直接下載" : "開啟表格頁"}</b></a>`,
      )
      .join("");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const use = form.elements.use.value;
    const zone = form.elements.zone.value;
    const floor = form.elements.floor.value;
    const works = checked("works");
    const records = checked("records");
    const building = checked("building");
    const conditions = checked("conditions");
    const area = Number.parseFloat(form.elements.area.value) || null;
    const roadWidth = Number.parseFloat(form.elements.roadWidth.value) || null;
    const setback = Number.parseFloat(form.elements.setback.value) || null;
    const buildingFloors = Number.parseInt(form.elements.buildingFloors.value, 10) || null;
    const documents = [...baseDocuments];
    const checks = [];
    const accessibility = [
      "民國97年7月1日：建築物無障礙設施設計規範開始施行；既有建築應核對原建造執照、使用執照日期及當時適用版本。",
      "民國102年1月1日：無障礙建築物規定擴大；新建、增建及其後辦理變更使用案件，應特別核對現行無障礙通路、樓梯、廁所、昇降設備與停車空間等建管要求。",
      "實際應設項目仍須依建造執照申請日期、變更使用範圍、樓層、面積、既有合法狀況及主管建築機關認定辦理。",
    ];
    const zoning = [];
    const downloads = [
      {
        title: "站內建管實務與表格下載區",
        note: "臺中市建管作業手冊、圖說與本站保存表格",
        href: "building-practice.html#taichung-building-practice-manual",
        direct: false,
      },
      {
        title: "臺中市變更使用執照圖說審查相關書表",
        note: "市府現行審查項目表、書件檢視表、委任書與補正書表",
        href: "https://www.ud.taichung.gov.tw/28928/29030/29036/350581",
        direct: false,
      },
      {
        title: "建築物室內裝修相關書表格式",
        note: "E1-1 至 E1-9 圖說審查、申請與竣工查驗書表",
        href: "https://www.nlma.gov.tw/ch/legislation/regsearch/1228",
        direct: false,
      },
      {
        title: "建築技術規則無障礙建築物規定",
        note: "中央現行第167條至第170條與公共建築物適用範圍",
        href: "https://www.nlma.gov.tw/ch/legislation/law&regusw/6175",
        direct: false,
      },
      {
        title: "都市計畫法臺中市施行自治條例",
        note: "臺中市各土地使用分區的一般使用限制",
        href: "https://law.taichung.gov.tw/LawContent.aspx?id=GL002020",
        direct: false,
      },
      {
        title: "建築物使用類組及變更使用辦法",
        note: "中央使用類組定義、項目舉例與變更使用檢討規定",
        href: "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0070141",
        direct: false,
      },
    ];

    if (use === "restaurant" || use === "large-restaurant") {
      documents.push("餐飲使用範圍、座位區與廚房位置的初步平面配置");
      checks.push("餐飲用途的使用類組、樓層、面積、獨立出入口、避難動線及建管申請需求");
      accessibility.push("餐廳、飲食店、飲料店等場所：樓地板面積達300㎡以上時，屬現行第170條列管的既有公共建築物範圍，應注意無障礙設施改善或檢討。未達300㎡仍不能逕認免設，尤其民國102年1月1日後的新建、增建或變更使用案件。 ");
      if (use === "large-restaurant") checks.push("大型餐飲樓地板面積超過500㎡，另須注意臺中市住宅區的大型飲食店限制條件");
    } else if (use === "gym" || use === "sports-training") {
      documents.push("運動空間、器材配置、使用面積與獨立出入口的初步平面配置");
      checks.push("運動用途的使用類組、樓層、面積、出入口、防火避難與建管變更需求");
      if (use === "gym") {
        zoning.push("【使用類組】一般健身房、健身服務場所原則屬 D-1；不能只因面積未達300㎡就改列 D-5。 ");
      } else {
        zoning.push("【使用類組】運動訓練班使用面積在300㎡以下，且無鍋爐、水療、三溫暖、蒸氣浴、烤箱、按摩、明火及餐飲供應等，並符合運動訓練業、教練及器材條件時，才可能按 D-5 認定；不符即應回到實際用途判斷，健身房通常為 D-1。 ");
        if (area && area > 300) zoning.push("【限制】目前輸入面積超過300㎡，不符合上述運動訓練班 D-5 面積條件。 ");
      }
      accessibility.push("健身房、健身服務場所與運動訓練班仍應依實際使用類組、建照／變更使用日期、樓層及規模檢討無障礙設施；使用類組不同會影響後續建管檢討，不宜僅依招牌名稱判斷。 ");
    } else if (use === "clinic") {
      documents.push("診療空間、候診區、廁所與無障礙動線的初步平面配置");
      checks.push("診所實際使用項目、使用類組、樓層、面積、無障礙通路與建管申請需求");
      accessibility.push("診所類：衛生所及設置病床未達10床的醫院、療養院已列入現行第170條範圍；一般診所仍應依實際使用項目、使用類組及建照／變更使用日期確認，不宜只用『診所』名稱判斷。 ");
    } else if (use === "classroom") {
      documents.push("預計招生人數、教室配置與樓層使用範圍");
      checks.push("補習班用途的樓層、面積、出入口、避難動線與建管申請需求");
      accessibility.push("補習（訓練）班、課後托育中心：樓地板面積達500㎡以上時，屬現行第170條列管的既有公共建築物範圍。未達500㎡仍應依民國102年1月1日後的新建、增建或變更使用規定確認。 ");
    } else if (use === "hotel") {
      documents.push("預計客房數、各層客房配置、公共空間與無障礙動線的初步平面配置");
      checks.push("旅館用途、使用類組、客房數、樓層、無障礙通路及建管變更需求");
      accessibility.push("旅館類：國際觀光旅館、一般觀光旅館及一般旅館均列入現行第170條既有公共建築物範圍；客房總數16至100間時，現行第167條之7規定至少注意1間無障礙客房，之後隨客房數增加。少於16間不代表其他無障礙設施可免檢討。 ");
    } else {
      documents.push("預計使用項目、同時使用人數與空間配置需求");
      checks.push("預計營業用途與使用執照核准用途是否一致");
    }

    if (zone === "unknown") {
      zoning.push("尚未確認土地使用分區：簽約前先取得都市計畫土地使用分區證明或由專業人員查明分區及細部計畫。 ");
    } else if (zone === "residential") {
      if (use === "gym") {
        const allowedFloor = ["ground", "second", "basement"].includes(floor);
        const hasIndependentEntry = conditions.includes("independent-entry");
        const baseAreaFits = area && (area <= 500 || (buildingFloors === 1 && area <= 1500));
        zoning.push("【限制】住宅區原則限制健身房、健身服務場所、室內運動及健身休閒場所；須符合自治條例的放寬條件，不能只因建物現況已有營業即推定合法。 ");
        zoning.push("【放寬規定建議｜第18條之1】本案如要主張住宅區健身休閒場所放寬，建議送件前逐項核對單層面積、是否單一層樓建築物、15公尺臨路或獨棟例外、設置樓層、獨立出入口及公寓大廈同意文件，並在初評或申請圖說上明確註記適用條文。 ");
        if (!area) zoning.push("【仍須確認】尚未輸入本戶同一樓層使用面積，無法比對一般500㎡門檻或單層建築物合計1,500㎡門檻。 ");
        else if (baseAreaFits) zoning.push(`【可能放寬】目前輸入面積 ${area}㎡，在一般500㎡門檻內${buildingFloors === 1 ? "，且屬單層建築時亦可再核對合計1,500㎡條件" : ""}；仍須同時符合樓層、出入口及個別都市計畫規定。 `);
        else zoning.push(`【限制】目前輸入面積 ${area}㎡，超過一般500㎡門檻${buildingFloors === 1 ? "且超過單層建築1,500㎡門檻" : buildingFloors ? `；目前輸入為地上 ${buildingFloors} 層，不能套用單一層樓建築物的1,500㎡條件` : "；若實為單一層樓建築物，請補輸入總樓層數再核對1,500㎡條件"}。若符合15公尺臨路或獨棟條件，仍可再核對面積限制例外。 `);
        if (allowedFloor) zoning.push(`【可能放寬】所在樓層屬自治條例列舉的一樓、二樓或地下一樓範圍；${hasIndependentEntry ? "已勾選獨立出入口" : "仍須確認本戶具有獨立出入口"}。 `);
        else zoning.push("【限制】住宅區放寬樓層限一樓、二樓及地下一樓；目前選擇三樓以上或跨樓層，未符合此項條件。 ");
        if (!hasIndependentEntry) zoning.push("【限制】各樓層該戶應有獨立出入口；同層有不同使用項目時，也應有個別獨立出入口。 ");
        if (roadWidth && roadWidth >= 15) zoning.push(`【可能放寬】主要出入口面臨 ${roadWidth} 公尺道路，達15公尺；特定健身休閒場所可能不受面積限制，但仍須符合樓層、出入口、居住安寧、公共安全衛生及個別計畫條件。 `);
        else if (roadWidth) zoning.push(`【仍須確認】主要出入口面臨道路為 ${roadWidth} 公尺，未達15公尺的面積限制放寬條件。 `);
        if (building.includes("standalone")) zoning.push("【可能放寬】已勾選獨棟建築物；若經確認不妨礙居住安寧、公共安全與衛生，可能不受面積限制，但不是勾選後即自動准許。 ");
        if (building.includes("condominium")) zoning.push("【限制】公寓大廈變更使用時，另應取得管理委員會或管理負責人同意，並核對社區規約。 ");
      } else if (use === "sports-training") {
        zoning.push("【條件式類組】本結果以場所確實符合中央運動訓練班 D-5 認定條件為前提；任一條件不符時，須改依實際用途判斷，不能沿用本段結果。 ");
        if (!area) zoning.push("【仍須確認】尚未輸入面積，無法確認是否符合D-5的300㎡以下條件及臺中市每層500㎡上限。 ");
        else if (area <= 300) zoning.push(`【可能符合】目前輸入 ${area}㎡，符合運動訓練班D-5的300㎡以下面積條件；仍須確認無水療、三溫暖、按摩、明火餐飲等設備與其餘認定要件。 `);
        else zoning.push(`【限制】目前輸入 ${area}㎡，超過運動訓練班D-5的300㎡以下條件；應改按實際使用判斷，不得只以運動訓練班名稱套用D-5。 `);
        if (floor === "upper11") zoning.push("【限制】住宅區及商業區的補習（訓練）班不得設於第十一樓以上。 ");
        if (floor === "upper5to6") zoning.push(roadWidth && roadWidth >= 10 ? `【可能符合】五至六樓主要出入口面臨 ${roadWidth} 公尺道路，達10公尺門檻。 ` : "【限制／資料不足】設於五至六樓時，主要出入口應面臨10公尺以上道路。 ");
        if (floor === "upper7to10") zoning.push(roadWidth && roadWidth >= 12 ? `【可能符合】七至十樓主要出入口面臨 ${roadWidth} 公尺道路，達12公尺門檻。 ` : "【限制／資料不足】設於七至十樓時，主要出入口應面臨12公尺以上道路。 ");
        if (area && area > 500) zoning.push("【限制】住宅區及商業區的補習（訓練）班每層樓地板面積不得超過500㎡。 ");
      } else if (use === "restaurant" || use === "large-restaurant" || use === "retail") {
        const isRetail = use === "retail";
        const largeThreshold = isRetail ? 1000 : 500;
        const useLabel = isRetail ? "商場（店）" : "飲食店";
        const allowedFloor = ["ground", "second", "basement"].includes(floor);
        const hasIndependentEntry = conditions.includes("independent-entry");
        const treatedAsLarge = use === "large-restaurant" || (area && area > largeThreshold);
        zoning.push(`住宅區＋${useLabel}：應先依面積判斷適用第19條的一般許可條件，或第20條的大型${useLabel}面積限制例外。 `);
        if (!area && use !== "large-restaurant") {
          zoning.push(`【仍須確認】尚未輸入面積，無法判斷是否超過${useLabel}${largeThreshold}㎡門檻；未超過時檢查第19條，超過時改檢查第20條，建議先取得核准圖說或測繪面積。 `);
        } else if (!treatedAsLarge) {
          zoning.push(`【放寬規定建議｜第19條】${useLabel}未超過${largeThreshold}㎡時，建議確認設於一樓、二樓或地下一樓，並具有獨立出入口；如使用共同出入口，應先取得公寓大廈區分所有權人會議同意。 `);
          zoning.push(allowedFloor ? "【可能符合】目前樓層位於第19條列舉範圍。 " : "【限制】目前樓層不在第19條列舉的一樓、二樓或地下一樓範圍。 ");
          if (!hasIndependentEntry) zoning.push("【資料不足】尚未勾選獨立出入口；若為共同出入口，應準備區分所有權人會議同意文件。 ");
        } else {
          zoning.push(`【放寬規定建議｜第20條】大型${useLabel}如要不受第18條第12款面積限制，三項條件須同時確認：主要出入口面臨20公尺以上道路、位於一樓／二樓／地下一樓、建築物自道路境界線退縮6公尺以上空地（不包括地下室）。建議在簽約前取得道路寬度與退縮尺寸的可查證資料。 `);
          zoning.push(roadWidth && roadWidth >= 20 ? `【可能符合】目前輸入臨路 ${roadWidth} 公尺，達第20條20公尺門檻。 ` : "【限制／資料不足】目前未確認達到主要出入口面臨20公尺以上道路。 ");
          zoning.push(allowedFloor ? "【可能符合】目前樓層位於第20條列舉範圍。 " : "【限制】目前樓層不在第20條列舉的一樓、二樓或地下一樓範圍。 ");
          zoning.push(setback && setback >= 6 ? `【可能符合】目前輸入退縮 ${setback} 公尺，達第20條6公尺門檻。 ` : "【限制／資料不足】目前未確認建築物自道路境界線退縮達6公尺以上空地。 ");
        }
      } else if (use === "hotel") {
        zoning.push("住宅區＋旅館：旅館原則上屬限制項目，須先確認是否取得目的事業主管機關核准，並另核對住宅區旅館設置及個別細部計畫規定。 ");
      } else if (use === "clinic") {
        zoning.push("住宅區＋診所類：須核對實際使用項目、樓層、道路寬度、面積、出入口及個別都市計畫限制，不因名稱為診所即當然允許。 ");
      } else if (use === "classroom") {
        zoning.push("住宅區＋補習班類：須核對樓層、道路寬度、每層面積、出入口及個別都市計畫限制，不因位於住宅區即當然允許。 ");
      } else {
        zoning.push("住宅區：仍須依實際場所別核對樓層、道路寬度、面積、出入口及個別都市計畫限制。 ");
      }
    } else if (zone === "commercial") {
      zoning.push("商業區：仍有禁止或限制使用項目，不能只因分區為商業區即認定餐飲、診所、補習班或旅館均可設置。 ");
      if (use === "sports-training") {
        zoning.push("【條件式類組】符合中央認定條件的運動訓練班可按D-5檢討；面積超過300㎡或不符設備、營業與教練等條件時，應改按實際用途認定。 ");
        if (area && area > 300) zoning.push(`【限制】目前輸入 ${area}㎡，超過運動訓練班D-5的300㎡以下條件。 `);
        if (area && area > 500) zoning.push("【限制】補習（訓練）班每層樓地板面積不得超過500㎡。 ");
        if (floor === "upper11") zoning.push("【限制】補習（訓練）班不得設於第十一樓以上。 ");
        if (floor === "upper5to6") zoning.push(roadWidth && roadWidth >= 10 ? `【可能符合】五至六樓臨路 ${roadWidth} 公尺，達10公尺門檻。 ` : "【限制／資料不足】五至六樓主要出入口應面臨10公尺以上道路。 ");
        if (floor === "upper7to10") zoning.push(roadWidth && roadWidth >= 12 ? `【可能符合】七至十樓臨路 ${roadWidth} 公尺，達12公尺門檻。 ` : "【限制／資料不足】七至十樓主要出入口應面臨12公尺以上道路。 ");
      }
      zoning.push("應再核對基地所屬細部計畫的使用項目、樓層、道路、停車、都市設計與附帶條件。 ");
    } else if (zone === "industrial") {
      zoning.push("工業區：餐飲、診所、補習班、旅館等非工業使用可能受工業區種類、產業法令及細部計畫限制，應先確認是否准許附屬或獨立設置。 ");
    } else if (zone === "administrative-cultural") {
      zoning.push("行政區／文教區：使用須符合分區目的；餐飲、診所、補習班、旅館是否可設，應依自治條例及個別都市計畫確認。 ");
    } else if (zone === "agricultural-protection") {
      zoning.push("農業區／保護區：允許使用採列舉及核准管制，餐飲、診所、補習班或旅館不得只以既有建物或商業登記推定可設置。 ");
    } else {
      zoning.push("特定專用區／其他分區：應以該專用區計畫書、細部計畫、土地使用分區管制要點及附帶條件為主要判斷依據。 ");
    }

    if (floor !== "ground") checks.push("所在樓層是否允許預計用途，以及直通樓梯與避難路徑條件");
    if (building.includes("condominium") && building.includes("standalone")) checks.push("建築物型態同時勾選集合住宅與獨棟，請依建物登記、使用執照及現況釐清後再判讀放寬條件");
    if (building.includes("condominium")) {
      documents.push("建物測量成果圖（可向所有權人索取，或依案件需要申請）");
      documents.push("社區規約（如有，確認是否有用途或工程排除條款）");
      checks.push("集合住宅的共用部分、外牆、樓梯或管線是否受社區規約及公寓大廈管理約定限制");
      downloads.push({
        title: "（大樓）面積計算表",
        note: "本站保存的臺中市建管作業參考表格 PDF",
        href: "assets/regulations/building-practice/taichung/(大樓)面積計算表-1040615.pdf",
        direct: true,
      });
    }
    if ((use === "restaurant" || use === "large-restaurant") && building.includes("condominium")) {
      checks.push("確認社區規約是否排除或限制餐廳、飲料店或相關使用行為");
    }
    if (works.includes("partition")) checks.push("新增或拆除隔間是否涉及室內裝修許可及避難動線調整");
    if (works.includes("ceiling")) checks.push("天花、牆面與裝修材料是否需要納入室內裝修審查");
    if (works.includes("sign")) {
      checks.push("招牌位置、尺寸、結構及廣告物申請需求");
      downloads.push({
        title: "臺中市招牌廣告及樹立廣告設置許可申請書",
        note: "市府表格頁提供 PDF、DOCX、ODT 與申請流程圖",
        href: "https://www.ud.taichung.gov.tw/350651/post",
        direct: false,
      });
    }
    if (works.includes("stairs")) {
      documents.push("樓梯變更前後的結構平面圖、樓梯平面及剖面詳圖");
      documents.push("樓梯變更涉及結構安全時所需的結構計算書");
      checks.push("樓梯變更是否影響主要構造、直通樓梯、避難寬度、防火區劃及結構安全");
    }
    if (works.includes("facade")) {
      documents.push("立面變更前後的各向立面圖，標示開口、材料、尺寸與招牌位置");
      checks.push("立面變更是否涉及外牆、開口、防火、結構、招牌或集合住宅共用部分");
    }
    const communitySensitiveWorks = ["unit-merge-split", "floor-slab", "facade", "entrance"];
    if (communitySensitiveWorks.some((work) => works.includes(work))) {
      documents.push("社區規約（如有，確認合戶、分戶、樓板、立面或大門位置變更是否有排除或禁止條款）");
      checks.push("若屬集合住宅，先確認社區規約及管理約定是否允許本次變更，避免完成設計後才發現排除條款");
    }
    if (works.includes("unit-merge-split")) checks.push("合戶或分戶是否涉及共用部分、分間牆、權利範圍及建物登記調整");
    if (works.includes("floor-slab")) {
      documents.push("樓板變更前後的結構平面圖及必要的結構計算書");
      checks.push("樓板變更是否影響主要構造、防火區劃、上下層權益及結構安全");
    }
    if (works.includes("entrance")) {
      documents.push("大門位置變更前後的平面圖及相關立面圖");
      checks.push("大門位置變更是否影響共用走廊、避難動線、防火門或集合住宅共用部分");
    }
    if (!records.includes("license")) checks.push("先向房東取得使用執照或合法建物資料，避免簽約後才發現用途不符");
    if (!records.includes("drawings")) checks.push("確認是否能取得核准竣工圖；沒有圖說時需預留申請或測繪時間");

    renderList(document.querySelector("#leaseDocuments"), documents);
    renderList(document.querySelector("#leaseChecks"), checks);
    renderList(document.querySelector("#leaseAccessibility"), accessibility);
    renderList(document.querySelector("#leaseZoning"), zoning);
    renderDownloads(document.querySelector("#leaseDownloads"), downloads);
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
    window.gtag?.("event", "lease_check_complete", {
      planned_use: use,
      floor_type: floor,
      building_type: building.includes("condominium") ? "condominium" : "other",
      zoning_type: zone,
      area_bucket: area ? (area <= 300 ? "up_to_300" : area <= 500 ? "301_to_500" : area <= 1500 ? "501_to_1500" : "over_1500") : "unknown",
    });
  });

  document.querySelector("#printLeaseChecklist")?.addEventListener("click", () => {
    window.gtag?.("event", "checklist_print", { checklist_type: "storefront_lease" });
    window.print();
  });
})();

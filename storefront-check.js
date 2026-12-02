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
    target.innerHTML = unique(items).map((item) => `<li>${item}</li>`).join("");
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
    ];

    if (use === "restaurant" || use === "large-restaurant") {
      documents.push("餐飲使用範圍、座位區與廚房位置的初步平面配置");
      checks.push("餐飲用途的使用類組、樓層、面積、獨立出入口、避難動線及建管申請需求");
      accessibility.push("餐廳、飲食店、飲料店等場所：樓地板面積達300㎡以上時，屬現行第170條列管的既有公共建築物範圍，應注意無障礙設施改善或檢討。未達300㎡仍不能逕認免設，尤其民國102年1月1日後的新建、增建或變更使用案件。 ");
      if (use === "large-restaurant") checks.push("大型餐飲樓地板面積超過500㎡，另須注意臺中市住宅區的大型飲食店限制條件");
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
      if (use === "restaurant" || use === "large-restaurant") {
        zoning.push("住宅區＋餐飲場所：應注意樓層、獨立出入口及面積限制；樓地板面積超過500㎡的大型飲食店另有道路、樓層及退縮等條件。 ");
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

    if (floor === "basement" || floor === "upper") checks.push("所在樓層是否允許預計用途，以及直通樓梯與避難路徑條件");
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
    });
  });

  document.querySelector("#printLeaseChecklist")?.addEventListener("click", () => {
    window.gtag?.("event", "checklist_print", { checklist_type: "storefront_lease" });
    window.print();
  });
})();

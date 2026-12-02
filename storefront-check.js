(() => {
  const form = document.querySelector("#leaseCheckForm");
  const result = document.querySelector("#leaseCheckResult");
  if (!form || !result) return;

  const baseDocuments = [
    "店面完整地址、樓層與預計承租範圍",
    "房東提供的使用執照影本或建物用途資料",
    "核准竣工圖說；若無，先詢問房東或申請圖說",
    "現況平面圖、室內外照片與預計營業內容",
    "預計裝修、隔間、天花與設備配置說明",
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
    const floor = form.elements.floor.value;
    const works = checked("works");
    const records = checked("records");
    const building = checked("building");
    const documents = [...baseDocuments];
    const checks = [];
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
    ];

    if (use === "restaurant") {
      documents.push("座位數、廚房位置、排煙排氣、瓦斯或用電設備需求");
      checks.push("餐飲用途、廚房與排煙排氣設備是否符合建築、消防、環保及衛生相關要求");
    } else if (use === "clinic") {
      documents.push("診療空間、候診區、無障礙與醫療設備需求");
      checks.push("診所用途、無障礙設施、避難與醫療機構相關規定");
    } else if (use === "classroom") {
      documents.push("預計招生人數、教室配置與樓層使用範圍");
      checks.push("補習班或兒童照顧用途的樓層、面積、避難與消防限制");
    } else {
      documents.push("營業項目、預估同時使用人數與主要設備需求");
      checks.push("預計營業用途與使用執照核准用途是否一致");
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
    if (use === "restaurant" && building.includes("condominium")) {
      checks.push("確認社區規約是否排除或限制餐廳、飲料店、油煙、排煙排氣或營業行為");
    }
    if (works.includes("partition")) checks.push("新增或拆除隔間是否涉及室內裝修許可及避難動線調整");
    if (works.includes("ceiling")) checks.push("天花、牆面與裝修材料是否需要納入室內裝修審查");
    if (works.includes("fire")) checks.push("消防設備、排煙與避難指示是否需由相關專業人員整合");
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
    renderDownloads(document.querySelector("#leaseDownloads"), downloads);
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
    window.gtag?.("event", "lease_check_complete", {
      planned_use: use,
      floor_type: floor,
      building_type: building.includes("condominium") ? "condominium" : "other",
    });
  });

  document.querySelector("#printLeaseChecklist")?.addEventListener("click", () => {
    window.gtag?.("event", "checklist_print", { checklist_type: "storefront_lease" });
    window.print();
  });
})();

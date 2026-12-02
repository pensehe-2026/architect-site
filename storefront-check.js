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

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const use = form.elements.use.value;
    const floor = form.elements.floor.value;
    const works = checked("works");
    const records = checked("records");
    const documents = [...baseDocuments];
    const checks = [];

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
    if (works.includes("partition")) checks.push("新增或拆除隔間是否涉及室內裝修許可及避難動線調整");
    if (works.includes("ceiling")) checks.push("天花、牆面與裝修材料是否需要納入室內裝修審查");
    if (works.includes("fire")) checks.push("消防設備、排煙與避難指示是否需由相關專業人員整合");
    if (works.includes("sign")) checks.push("招牌位置、尺寸、結構及廣告物申請需求");
    if (!records.includes("license")) checks.push("先向房東取得使用執照或合法建物資料，避免簽約後才發現用途不符");
    if (!records.includes("drawings")) checks.push("確認是否能取得核准竣工圖；沒有圖說時需預留申請或測繪時間");

    renderList(document.querySelector("#leaseDocuments"), documents);
    renderList(document.querySelector("#leaseChecks"), checks);
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
    window.gtag?.("event", "lease_check_complete", { planned_use: use, floor_type: floor });
  });

  document.querySelector("#printLeaseChecklist")?.addEventListener("click", () => {
    window.gtag?.("event", "checklist_print", { checklist_type: "storefront_lease" });
    window.print();
  });
})();

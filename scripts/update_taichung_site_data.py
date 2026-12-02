from __future__ import annotations

import json
from datetime import datetime, timezone, timedelta
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SITE_JSON = ROOT / "data" / "site-content.json"
SITE_JS = ROOT / "data" / "site-content.js"
TAICHUNG_JSON = ROOT / "data" / "taichung-regulations.json"
TAIPEI = timezone(timedelta(hours=8))
AUTO_UPDATE_LIMIT = 6
RELEVANT_TERMS = (
    "建築",
    "結構",
    "都市計畫",
    "營建",
    "土石方",
    "住宅",
    "室內裝修",
    "使用執照",
    "建造執照",
    "公共設施",
    "危老",
    "都市更新",
)
EXCLUDED_TERMS = (
    "職場霸凌",
    "小額採購",
    "分層負責",
    "廉政",
    "人事",
)


def is_relevant(item: dict) -> bool:
    title = str(item.get("title", ""))
    return any(term in title for term in RELEVANT_TERMS) and not any(term in title for term in EXCLUDED_TERMS)


def main() -> None:
    site = json.loads(SITE_JSON.read_text(encoding="utf-8-sig"))
    taichung = json.loads(TAICHUNG_JSON.read_text(encoding="utf-8-sig"))

    candidates = [
        item
        for category in taichung.get("categories", [])
        for item in category.get("items", [])
        if item.get("date") and is_relevant(item)
    ]
    candidates.sort(key=lambda item: (item.get("date", ""), item.get("id", "")), reverse=True)

    latest_updates = []
    for item in candidates[:AUTO_UPDATE_LIMIT]:
        category_name = item.get("categoryName") or item.get("type") or "法規"
        document_number = item.get("fields", {}).get("發文字號") or "臺中市政府主管法規查詢系統"
        latest_updates.append(
            {
                "date": item["date"],
                "title": item["title"],
                "category": "台中法規",
                "summary": f"{category_name}｜{document_number}",
                "href": f"taichung-regulation-detail.html?id={item['id']}",
            }
        )

    existing_updates = [
        item
        for item in site.get("updates", [])
        if not str(item.get("href", "")).startswith("taichung-regulation-detail.html?id=")
    ]
    site["updates"] = latest_updates + existing_updates

    for regulation in site.get("regulations", []):
        if regulation.get("title") == "台中市建築管理與地方自治規定":
            regulation["description"] = "依臺中市政府主管法規查詢系統都市發展類整理自治條例、自治規則、行政規則、公告與實質意義法規命令。"
            regulation["href"] = "taichung-regulations.html"

    site["version"] = datetime.now(TAIPEI).strftime("%Y.%m.%d-auto")
    site["lastUpdated"] = datetime.now(TAIPEI).replace(microsecond=0).isoformat()

    text = json.dumps(site, ensure_ascii=False, indent=4)
    SITE_JSON.write_text(text + "\n", encoding="utf-8")
    SITE_JS.write_text("window.SITE_CONTENT = " + text + ";\n", encoding="utf-8")
    print(f"updates={len(site['updates'])}")
    for item in latest_updates:
        print(f"{item['date']} {item['title']}")


if __name__ == "__main__":
    main()

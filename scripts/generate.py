#!/usr/bin/env python3
"""Daily Hub 生成脚本 —— 抓取子页面内容并生成汇总首页。"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.request
import urllib.error
from datetime import datetime, timezone, timedelta
from pathlib import Path

# --- 配置 ---
PROJECT_ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = PROJECT_ROOT / "data" / "config.json"
SECTIONS_PATH = PROJECT_ROOT / "docs" / "data" / "sections.json"
README_PATH = PROJECT_ROOT / "README.md"
HISTORY_PATH = PROJECT_ROOT / "data" / "history.json"
TEMPLATE_PATH = PROJECT_ROOT / "templates" / "hub.html"
OUTPUT_LIST = PROJECT_ROOT / "docs" / "list.html"
OUTPUT_FEED = PROJECT_ROOT / "docs" / "feed.json"
ARCHIVE_DIR = PROJECT_ROOT / "docs" / "archive"

# 北京时间
TZ_SHANGHAI = timezone(timedelta(hours=8))

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; DailyHubBot/1.0; +https://chenzhiheng.cn/daily-hub)"
}


def load_config() -> dict:
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def load_sections() -> dict:
    """栏目唯一数据源：zones / rooms / anchors / sections，3D 首页读的是同一份。"""
    with open(SECTIONS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    rooms = {r["id"]: r for r in data.get("rooms", [])}
    anchor_room = {
        a["id"]: a["room"] for a in data.get("anchors", []) if a.get("room") in rooms
    }
    for section in data.get("sections", []):
        room_ids: list[str] = []
        for aid in section.get("anchors", []):
            rid = anchor_room.get(aid)
            if not rid:
                print(f"  ⚠ 栏目 {section['id']} 挂在未定义的锚点 {aid}")
                continue
            if rid not in room_ids:
                room_ids.append(rid)
        section["rooms"] = room_ids
    return data


def load_history() -> dict:
    if HISTORY_PATH.exists():
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_history(history: dict) -> None:
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, indent=2)


def fetch_page(url: str, timeout: int = 15) -> tuple[str | None, str | None]:
    """抓取页面，返回 (html_content, error_message)。"""
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                return None, f"HTTP {resp.status}"
            content_type = resp.headers.get("Content-Type", "")
            charset = "utf-8"
            match = re.search(r"charset=([\w-]+)", content_type)
            if match:
                charset = match.group(1)
            html = resp.read().decode(charset, errors="replace")
            return html, None
    except urllib.error.URLError as e:
        return None, f"网络错误: {e.reason}"
    except Exception as e:
        return None, f"未知错误: {e}"


def extract_snippet(html: str, max_len: int = 120) -> str:
    """从 HTML 中提取正文摘要。优先级：meta description > h1 > 第一段文字。"""
    # 1) meta description
    m = re.search(
        r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)["\']',
        html, re.IGNORECASE,
    )
    if m:
        return m.group(1).strip()[:max_len]

    # 2) 第一个 h1 / h2
    m = re.search(r"<h[12][^>]*>(.*?)</h[12]>", html, re.IGNORECASE | re.DOTALL)
    if m:
        text = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        if text:
            return text[:max_len]

    # 3) 第一段 p 文本
    m = re.search(r"<p[^>]*>(.*?)</p>", html, re.IGNORECASE | re.DOTALL)
    if m:
        text = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        if text:
            return text[:max_len]

    return ""


def extract_title(html: str) -> str | None:
    """从 HTML 中提取页面标题。"""
    m = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
    if m:
        return re.sub(r"<[^>]+>", "", m.group(1)).strip()
    return None


FLOW_NAMES = {
    "in": "输入",
    "out": "输出",
    "loop": "进出",
}

MEDIA_NAMES = {
    "text": "文字",
    "audio": "声音",
    "image": "图片",
    "video": "视频",
}

MEDIA_ORDER = ["text", "audio", "image", "video"]


def format_facets(flow: str, media: list[str]) -> str:
    parts = []
    if flow in FLOW_NAMES:
        parts.append(FLOW_NAMES[flow])
    for mid in MEDIA_ORDER:
        if mid in media and mid in MEDIA_NAMES:
            parts.append(MEDIA_NAMES[mid])
    return " · ".join(parts)


def group_pages_by_zone(data: dict, pages: list[dict]) -> list[dict]:
    """两级分组：区域（主屋 / 工坊）→ 房间。栏目按第一个锚点所在房间归位。

    模板沿用 rooms / room.groups 两层循环：外层是区域，内层是房间。
    """
    rooms = data.get("rooms", [])
    by_room: dict[str, list[dict]] = {}
    extras: list[dict] = []
    for page in pages:
        if page["room"]:
            by_room.setdefault(page["room"], []).append(page)
        else:
            extras.append(page)
    zones = []
    for zone in data.get("zones", []):
        groups = [
            {"id": r["id"], "name": r["name"], "pages": by_room[r["id"]]}
            for r in rooms
            if r.get("zone") == zone["id"] and by_room.get(r["id"])
        ]
        if not groups:
            continue
        zones.append(
            {
                "id": zone["id"],
                "name": f"{zone['name']} · {zone.get('life', '')}".rstrip(" ·"),
                "pages": [p for g in groups for p in g["pages"]],
                "groups": groups,
            }
        )
    if extras:
        zones.append(
            {
                "id": "other",
                "name": "其他",
                "pages": extras,
                "groups": [{"id": "", "name": "", "pages": extras}],
            }
        )
    return zones


README_START = "<!-- sections:start -->"
README_END = "<!-- sections:end -->"


def render_readme_block(data: dict) -> str:
    rooms = data.get("rooms", [])
    room_names = {r["id"]: r["name"] for r in rooms}
    zone_of = {r["id"]: r.get("zone", "") for r in rooms}
    zone_names = {z["id"]: z["name"] for z in data.get("zones", [])}
    sections = data.get("sections", [])

    lines = ["<!-- 本区块由 scripts/generate.py 依据 docs/data/sections.json 自动生成，请勿手改 -->", ""]
    for zone in data.get("zones", []):
        lines += [
            f"### {zone['name']} · {zone.get('life', '')}",
            "",
            "| 房间 | 生活 | 对应分享 |",
            "|------|------|----------|",
        ]
        for r in rooms:
            if r.get("zone") != zone["id"]:
                continue
            names = [s["name"] for s in sections if r["id"] in s["rooms"]]
            lines.append(f"| {r['name']} | {r.get('life', '')} | {' / '.join(names) or '生活场景'} |")
        lines.append("")

    lines += ["### 子页面", "", "| 名称 | 位置 | URL |", "|------|------|-----|"]
    for s in sections:
        where = []
        for rid in s["rooms"]:
            where.append(f"{zone_names.get(zone_of.get(rid, ''), '')} · {room_names.get(rid, rid)}")
        lines.append(f"| {s.get('nameEn') or s['name']} | {' / '.join(where)} | {s['url']} |")
    return "\n".join(lines)


def update_readme(data: dict) -> None:
    if not README_PATH.exists():
        return
    text = README_PATH.read_text(encoding="utf-8")
    start = text.find(README_START)
    end = text.find(README_END)
    if start < 0 or end < start:
        print("  ⚠ README 缺少 sections 标记区块，跳过")
        return
    block = render_readme_block(data)
    new_text = text[: start + len(README_START)] + "\n" + block + "\n" + text[end:]
    if new_text != text:
        README_PATH.write_text(new_text, encoding="utf-8")
    print("  ✓ README 栏目表已同步")


def _render_page_block(template: str, page: dict) -> str:
    block = _strip_if_blocks(template, page)
    for pk, pv in page.items():
        if isinstance(pv, str):
            block = block.replace(f"{{{{ page.{pk} }}}}", pv)
    return block


def _find_for_block(text: str, open_tag: str) -> tuple[int, int, int, int] | None:
    """返回 (open_start, inner_start, inner_end, close_end)，按嵌套匹配 endfor。"""
    start = text.find(open_tag)
    if start < 0:
        return None
    inner_start = start + len(open_tag)
    depth = 1
    pos = inner_start
    while True:
        nxt_for = text.find("{% for ", pos)
        nxt_end = text.find("{% endfor %}", pos)
        if nxt_end < 0:
            return None
        if nxt_for >= 0 and nxt_for < nxt_end:
            depth += 1
            pos = nxt_for + 7
            continue
        depth -= 1
        close_end = nxt_end + len("{% endfor %}")
        if depth == 0:
            return start, inner_start, nxt_end, close_end
        pos = close_end


def render_template(template: str, context: dict) -> str:
    """简易模板渲染（避免额外依赖）。处理 {{ var }} 和 {% for %} {% if %} 块。"""
    result = template
    for key, value in context.items():
        if isinstance(value, str):
            result = result.replace(f"{{{{ {key} }}}}", value)

    while True:
        room_span = _find_for_block(result, "{% for room in rooms %}")
        if not room_span:
            break
        start, inner_start, inner_end, close_end = room_span
        room_template = result[inner_start:inner_end]
        rendered_rooms = []
        for room in context.get("rooms", []):
            block = room_template
            group_span = _find_for_block(block, "{% for group in room.groups %}")
            if group_span:
                g_start, g_inner, g_end, g_close = group_span
                group_tpl = block[g_inner:g_end]
                group_blocks = []
                for group in room.get("groups", []):
                    gb = group_tpl
                    page_span = _find_for_block(gb, "{% for page in group.pages %}")
                    if page_span:
                        p_start, p_inner, p_end, p_close = page_span
                        page_blocks = [
                            _render_page_block(gb[p_inner:p_end], page)
                            for page in group.get("pages", [])
                        ]
                        gb = gb[:p_start] + "\n".join(page_blocks) + gb[p_close:]
                    gb = gb.replace("{{ group.name }}", group.get("name", ""))
                    gb = gb.replace("{{ group.id }}", group.get("id", ""))
                    group_blocks.append(gb)
                block = block[:g_start] + "\n".join(group_blocks) + block[g_close:]
            page_span = _find_for_block(block, "{% for page in room.pages %}")
            if page_span:
                p_start, p_inner, p_end, p_close = page_span
                page_blocks = [
                    _render_page_block(block[p_inner:p_end], page)
                    for page in room.get("pages", [])
                ]
                block = block[:p_start] + "\n".join(page_blocks) + block[p_close:]
            block = block.replace("{{ room.name }}", room.get("name", ""))
            block = block.replace("{{ room.id }}", room.get("id", ""))
            rendered_rooms.append(block)
        result = result[:start] + "\n".join(rendered_rooms) + result[close_end:]

    page_span = _find_for_block(result, "{% for page in pages %}")
    if page_span:
        start, inner_start, inner_end, close_end = page_span
        rendered_blocks = [
            _render_page_block(result[inner_start:inner_end], page)
            for page in context.get("pages", [])
        ]
        result = result[:start] + "\n".join(rendered_blocks) + result[close_end:]
    return result


def _strip_if_blocks(block: str, page: dict) -> str:
    """移除 {% if page.X %} ... {% endif %} 标签，保留内部内容（因为字段值已预填）。"""
    # 匹配 {% if page.xxx %} 任意内容 {% endif %}
    block = re.sub(
        r"\{% if page\.\w+ %\}",
        "",
        block,
    )
    block = re.sub(
        r"\{% endif %\}",
        "",
        block,
    )
    return block


def generate() -> None:
    now = datetime.now(TZ_SHANGHAI)
    date_str = now.strftime("%Y-%m-%d")
    datetime_str = now.strftime("%Y-%m-%d %H:%M:%S")

    config = load_config()
    data = load_sections()
    sub_pages = data["sections"]
    zone_of = {r["id"]: r.get("zone", "") for r in data.get("rooms", [])}

    print(f"[{datetime_str}] 开始抓取 {len(sub_pages)} 个子页面...")

    page_data = []
    for page in sub_pages:
        display_name = page.get("nameEn") or page["name"]
        print(f"  → {display_name} ({page['url']})")
        html, error = fetch_page(page["url"])
        snippet = ""
        updated_at = ""
        if html:
            snippet = extract_snippet(html)
            title = extract_title(html)
            if title:
                updated_at = f"标题: {title}"
        media = [m for m in page.get("media", []) if m in MEDIA_NAMES]
        flow = page.get("flow", "") if page.get("flow") in FLOW_NAMES else ""
        room = page["rooms"][0] if page["rooms"] else ""
        page_data.append(
            {
                "id": page["id"],
                "emoji": page.get("emoji", ""),
                "name": display_name,
                "url": page["url"],
                "description": page["description"],
                "snippet": snippet,
                "error": error if error else "",
                "updated_at": updated_at,
                "room": room,
                "rooms": page["rooms"],
                "zone": zone_of.get(room, ""),
                "flow": flow,
                "media": media,
                "facets": format_facets(flow, media),
            }
        )

    # 读取模板
    with open(TEMPLATE_PATH, "r", encoding="utf-8") as f:
        template = f.read()

    context = {
        "site_title": config["site"]["title"],
        "site_description": config["site"]["description"],
        "date": date_str,
        "generated_at": datetime_str,
        "pages": page_data,
        "rooms": group_pages_by_zone(data, page_data),
    }

    html_output = render_template(template, context)

    # 卡片目录（不覆盖 3D 首页 docs/index.html）
    OUTPUT_LIST.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_LIST, "w", encoding="utf-8") as f:
        f.write(html_output)
    print(f"  ✓ 卡片目录已生成: {OUTPUT_LIST}")

    feed = {
        "generated_at": datetime_str,
        "date": date_str,
        "pages": [
            {
                "id": p["id"],
                "name": p["name"],
                "url": p["url"],
                "description": p["description"],
                "snippet": p["snippet"],
                "error": p["error"],
                "updated_at": p["updated_at"],
                "room": p["room"],
                "rooms": p["rooms"],
                "zone": p["zone"],
                "flow": p.get("flow", ""),
                "media": p.get("media", []),
                "facets": p.get("facets", ""),
            }
            for p in page_data
        ],
    }
    with open(OUTPUT_FEED, "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, indent=2)
    print(f"  ✓ 内容源已生成: {OUTPUT_FEED}")

    update_readme(data)

    # 写入归档
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    archive_path = ARCHIVE_DIR / f"{date_str}.html"
    archive_html = (
        html_output.replace('href="style.css"', 'href="../style.css"')
        .replace('href="./"', 'href="../"')
        .replace('href="archive/"', 'href="./"')
    )
    with open(archive_path, "w", encoding="utf-8") as f:
        f.write(archive_html)
    print(f"  ✓ 归档已保存: {archive_path}")

    # 更新历史
    history = load_history()
    history[date_str] = {
        "generated_at": datetime_str,
        "pages_count": len(page_data),
        "errors": [p["name"] for p in page_data if p["error"]],
    }
    save_history(history)
    print(f"  ✓ 历史已更新")

    # 失败数汇总
    errors = [p["name"] for p in page_data if p["error"]]
    if errors:
        print(f"  ⚠ 抓取失败的页面: {', '.join(errors)}")
    else:
        print(f"  🎉 全部 {len(page_data)} 个页面抓取成功")

    print(f"[{datetime_str}] 生成完成")


if __name__ == "__main__":
    generate()

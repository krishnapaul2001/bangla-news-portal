#!/usr/bin/env python3
"""
Automatic Bengali News Aggregator
Fetches headlines from Google News RSS & newspaper RSS feeds into data/news.json.
Uses Python standard library only (zero external dependencies).
"""

from __future__ import annotations

import concurrent.futures
import email.utils
import hashlib
import html
import json
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT_DIR / "config.json"
DATA_DIR = ROOT_DIR / "data"
OUTPUT_PATH = DATA_DIR / "news.json"

IST = timezone(timedelta(hours=5, minutes=30))

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

SOURCE_ALIASES = {
    "anandabazar": "আনন্দবাজার",
    "anandabazar patrika": "আনন্দবাজার",
    "আনন্দবাজার পত্রিকা": "আনন্দবাজার",
    "bartaman": "বর্তমান",
    "bartaman patrika": "বর্তমান",
    "বর্তমান পত্রিকা": "বর্তমান",
    "sangbad pratidin": "সংবাদ প্রতিদিন",
    "ei samay": "এই সময়",
    "eisamay": "এই সময়",
    "abp ananda": "এবিপি আনন্দ",
    "abp live": "এবিপি আনন্দ",
    "zee 24 ghanta": "Zee 24 ঘণ্টা",
    "24 ghanta": "Zee 24 ঘণ্টা",
    "hindustan times bangla": "HT বাংলা",
    "tv9 bangla": "TV9 বাংলা",
    "news18 bangla": "News18 বাংলা",
    "bbc news বাংলা": "BBC বাংলা",
    "bbc": "BBC বাংলা",
    "indian express bangla": "ইন্ডিয়ান এক্সপ্রেস বাংলা",
    "kolkata 24x7": "কলকাতা ২৪x৭",
}

TAG_RE = re.compile(r"<[^>]+>")
WHITESPACE_RE = re.compile(r"\s+")
IMG_SRC_RE = re.compile(r'<img[^>]+src=["\']([^"\']+)["\']', re.IGNORECASE)
OG_IMAGE_RE = re.compile(
    r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\']([^"\']+)["\']',
    re.IGNORECASE,
)
OG_IMAGE_REV_RE = re.compile(
    r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\']',
    re.IGNORECASE,
)


def load_config() -> dict[str, Any]:
    with CONFIG_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def normalize_source(raw_source: str, fallback: str) -> str:
    cleaned = WHITESPACE_RE.sub(" ", raw_source or "").strip()
    if not cleaned:
        cleaned = fallback
    lowered = cleaned.lower()
    return SOURCE_ALIASES.get(lowered, cleaned)


def clean_html_text(raw_html: str) -> str:
    if not raw_html:
        return ""
    unescaped = html.unescape(raw_html)
    without_tags = TAG_RE.sub(" ", unescaped)
    return WHITESPACE_RE.sub(" ", without_tags).strip()


def split_google_title(raw_title: str, source_hint: str) -> tuple[str, str]:
    title = clean_html_text(raw_title)
    if " - " in title:
        parts = title.rsplit(" - ", 1)
        if len(parts[1]) <= 48:
            return parts[0].strip(), normalize_source(parts[1], source_hint)
    return title, normalize_source(source_hint, "সংবাদ")


def parse_pub_date(raw_date: str) -> datetime:
    if not raw_date:
        return datetime.now(timezone.utc)
    try:
        parsed = email.utils.parsedate_to_datetime(raw_date.strip())
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)
    except Exception:
        return datetime.now(timezone.utc)


def normalize_url(url: str) -> str:
    parts = urllib.parse.urlsplit(url)
    encoded_path = urllib.parse.quote(parts.path, safe="/%:@")
    encoded_query = urllib.parse.quote(parts.query, safe="=&+%:@,/?")
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, encoded_path, encoded_query, parts.fragment))


def fetch_url_bytes(url: str, timeout: int = 12) -> tuple[bytes, str]:
    safe_url = normalize_url(url)
    req = urllib.request.Request(
        safe_url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/rss+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.8",
            "Accept-Language": "bn-IN,bn;q=0.9,en;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read(), resp.geturl()


def extract_rss_image(item: ET.Element, raw_description: str) -> str:
    # Check standard RSS media/enclosure tags
    for elem in item.iter():
        tag_name = elem.tag.split("}")[-1].lower()
        if tag_name in {"content", "thumbnail", "enclosure"}:
            url = elem.attrib.get("url", "").strip()
            media_type = elem.attrib.get("type", "").lower()
            if url and (not media_type or media_type.startswith("image/") or tag_name != "enclosure"):
                if url.startswith("http"):
                    return url

    # Check inline <img> inside description
    if raw_description:
        match = IMG_SRC_RE.search(html.unescape(raw_description))
        if match and match.group(1).startswith("http"):
            return match.group(1)

    return ""


def try_fetch_og_image(article_url: str) -> str:
    """Best-effort og:image fetch for non-Google-encoded article URLs."""
    if not article_url or "news.google.com" in article_url:
        return ""
    try:
        raw, _ = fetch_url_bytes(article_url, timeout=5)
        snippet = raw[:65536].decode("utf-8", errors="ignore")
        for pattern in (OG_IMAGE_RE, OG_IMAGE_REV_RE):
            match = pattern.search(snippet)
            if match:
                img_url = html.unescape(match.group(1).strip())
                if img_url.startswith("http"):
                    return img_url
    except Exception:
        return ""
    return ""


def fetch_single_feed(feed: dict[str, Any], max_per_feed: int) -> list[dict[str, Any]]:
    feed_name = feed.get("name", "সংবাদ")
    category = feed.get("category", "west-bengal")
    url = feed["url"]
    results: list[dict[str, Any]] = []

    try:
        xml_bytes, _ = fetch_url_bytes(url, timeout=15)
        root = ET.fromstring(xml_bytes)
    except Exception as exc:
        print(f"[WARN] Feed failed ({feed_name}): {exc}")
        return results

    items = root.findall(".//item")[:max_per_feed]
    for item in items:
        raw_title = item.findtext("title", default="")
        link = (item.findtext("link", default="") or "").strip()
        if not raw_title or not link:
            continue

        source_elem = item.find("source")
        source_text = source_elem.text.strip() if source_elem is not None and source_elem.text else ""
        title, source = split_google_title(raw_title, source_text or feed_name)

        raw_desc = item.findtext("description", default="")
        summary = clean_html_text(raw_desc)
        # Google News descriptions often repeat the title + source; trim noisy duplicate
        if summary.startswith(title):
            summary = summary[len(title):].lstrip(" -—:।").strip()
        if summary == source or len(summary) < 15:
            summary = f"{source} থেকে প্রকাশিত সর্বশেষ প্রতিবেদন — বিস্তারিত পড়তে মূল সংবাদপত্রে যান।"
        elif len(summary) > 180:
            summary = summary[:177].rstrip() + "..."

        pub_dt = parse_pub_date(item.findtext("pubDate", default=""))
        image = extract_rss_image(item, raw_desc)
        article_id = hashlib.sha1(f"{title}|{source}".encode("utf-8")).hexdigest()[:12]

        results.append(
            {
                "id": article_id,
                "title": title,
                "summary": summary,
                "url": link,
                "source": source,
                "category": category,
                "image": image,
                "publishedAt": pub_dt.isoformat(),
                "publishedTimestamp": int(pub_dt.timestamp()),
            }
        )

    print(f"[OK] {feed_name}: {len(results)} items")
    return results


def deduplicate_and_sort(articles: list[dict[str, Any]], max_articles: int) -> list[dict[str, Any]]:
    seen_titles: set[str] = set()
    seen_urls: set[str] = set()
    unique: list[dict[str, Any]] = []

    # Sort newest first before deduplication so newest wins
    sorted_items = sorted(articles, key=lambda x: x["publishedTimestamp"], reverse=True)

    for art in sorted_items:
        norm_title = re.sub(r"[^\w\u0980-\u09FF]+", "", art["title"].lower())
        if not norm_title or norm_title in seen_titles or art["url"] in seen_urls:
            continue
        seen_titles.add(norm_title)
        seen_urls.add(art["url"])
        unique.append(art)
        if len(unique) >= max_articles:
            break

    return unique


def enrich_images(articles: list[dict[str, Any]], enabled: bool) -> None:
    if not enabled:
        return
    targets = [art for art in articles[:24] if not art.get("image")]
    if not targets:
        return

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        future_map = {pool.submit(try_fetch_og_image, art["url"]): art for art in targets}
        for future in concurrent.futures.as_completed(future_map):
            art = future_map[future]
            try:
                img = future.result()
                if img:
                    art["image"] = img
            except Exception:
                pass


def main() -> None:
    config = load_config()
    feeds = config.get("feeds", [])
    max_per_feed = int(config.get("maxPerFeed", 12))
    max_articles = int(config.get("maxArticles", 60))
    fetch_og = bool(config.get("fetchOgImages", True))

    all_articles: list[dict[str, Any]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(fetch_single_feed, feed, max_per_feed) for feed in feeds]
        for future in concurrent.futures.as_completed(futures):
            all_articles.extend(future.result())

    if not all_articles:
        print("[WARN] No articles fetched from any feed. Keeping existing data if present.")
        return

    final_articles = deduplicate_and_sort(all_articles, max_articles)
    enrich_images(final_articles, fetch_og)

    now_utc = datetime.now(timezone.utc)
    now_ist = now_utc.astimezone(IST)

    breaking = [
        {
            "id": art["id"],
            "title": art["title"],
            "source": art["source"],
            "url": art["url"],
            "category": art["category"],
        }
        for art in final_articles[:8]
    ]

    sources = sorted({art["source"] for art in final_articles})

    payload = {
        "updatedAt": now_utc.isoformat(),
        "updatedAtIST": now_ist.strftime("%d %b %Y, %I:%M %p IST"),
        "totalCount": len(final_articles),
        "sources": sources,
        "breaking": breaking,
        "articles": final_articles,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"[DONE] Saved {len(final_articles)} articles to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()

"""Collect recent original articles from approved Andhra Pradesh publisher sections."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
import hashlib
from html.parser import HTMLParser
import json
import re
from urllib.parse import urlsplit

from sqlalchemy import select

from .discovery import Links, fetch_bytes, normalize_link
from .models import IngestionSnapshot, Source
from .pipeline_schedule import ZONE

PUBLISHERS = {
    "publisher-tnie": ("The New Indian Express", "https://www.newindianexpress.com/states/andhra-pradesh"),
    "publisher-hindu": ("The Hindu", "https://www.thehindu.com/news/national/andhra-pradesh/"),
    "publisher-hans": ("The Hans India", "https://www.thehansindia.com/andhra-pradesh"),
}
NEWS_KEYWORDS = re.compile(
    r"approv|invest|project|infrastruct|industrial|plant|manufactur|launch|open|inaugurat|"
    r"agreement|development|commission|foundation|scheme|construction|cabinet|power|port|"
    r"airport|rail|road|facilit|park|mou|hospital|school", re.I,
)
WINDOW = timedelta(days=3)


class ArticleMetadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.script = None
        self.documents = []

    def handle_starttag(self, tag, attrs):
        if tag == "script" and dict(attrs).get("type") == "application/ld+json":
            self.script = []

    def handle_data(self, data):
        if self.script is not None:
            self.script.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.script is not None:
            try:
                self.documents.append(json.loads("".join(self.script)))
            except ValueError:
                pass
            self.script = None


def article_nodes(value):
    pending = value if isinstance(value, list) else [value]
    for item in pending:
        if isinstance(item, dict):
            kind = item.get("@type", [])
            if isinstance(kind, str):
                kind = [kind]
            if isinstance(kind, list) and set(("NewsArticle", "Article", "ReportageNewsArticle")).intersection(
                value for value in kind if isinstance(value, str)
            ):
                yield item
            yield from article_nodes(item.get("@graph", []))


def article_from_html(raw, start, now):
    parser = ArticleMetadata()
    parser.feed(raw.decode("utf-8", errors="replace"))
    for data in article_nodes(parser.documents):
        try:
            published = datetime.fromisoformat(data.get("datePublished", ""))
            title = " ".join(data.get("headline", "").split())[:300]
            body = " ".join(data.get("articleBody", "").split())[:18000]
        except (ValueError, TypeError, AttributeError):
            continue
        if not published.tzinfo or not start <= published <= now or not title or len(body) < 180:
            continue
        authors = data.get("author", [])
        if isinstance(authors, dict):
            authors = [authors]
        byline = ", ".join(a["name"] for a in authors if isinstance(a, dict)
                           and isinstance(a.get("name"), str)) if isinstance(authors, list) else ""
        byline = " ".join(byline.split())[:200]
        return title, f"Byline: {byline}\n{body}", published.astimezone(ZONE).date()
    return None


def read_publisher(publisher, start, now, fetcher):
    _, section = PUBLISHERS[publisher]
    prefix = urlsplit(section).path.rstrip("/") + "/"
    _, raw = fetcher(section)
    parser = Links()
    parser.feed(raw.decode("utf-8", errors="replace"))
    links = {}
    for href, title in parser.links:
        url = normalize_link(href, section)
        if url and urlsplit(url).path.startswith(prefix) and NEWS_KEYWORDS.search(url + " " + title):
            links[url] = None
    articles, errors = [], 0
    for url in list(links)[:6]:
        try:
            mime, raw = fetcher(url)
            article = article_from_html(raw, start, now) if mime == "text/html" else None
            if article:
                articles.append((url, *article))
        except (ValueError, OSError):
            errors += 1
    return articles, errors


def save_article(db, key, name, url, title, body, published):
    digest = hashlib.sha256(f"{url}\n{body}".encode()).hexdigest()
    existing = db.scalar(select(IngestionSnapshot).where(
        IngestionSnapshot.source_key == key, IngestionSnapshot.content_hash == digest,
    ))
    if existing:
        return existing, False
    if db.scalar(select(Source.id).where(Source.url == url)) is None:
        kind = "government" if key in {"publisher-pib", "publisher-nhai", "publisher-parliament", "publisher-apiic"} else "news"
        db.add(Source(title=title, url=url, source_type=kind, published_on=published))
    snapshot = IngestionSnapshot(source_key=key, source_name=name, url=url, title=title,
                                 content_hash=digest, body_text=body, excerpt=body.split("\n", 1)[1][:1500])
    db.add(snapshot)
    db.flush()
    return snapshot, True


def collect_updates(db, slot, now, fetcher=fetch_bytes):
    def collect(publisher):
        try:
            return read_publisher(publisher, slot - WINDOW, now, fetcher)
        except (ValueError, OSError):
            return [], 1

    errors = snapshots = 0
    with ThreadPoolExecutor(max_workers=len(PUBLISHERS)) as pool:
        reports = list(pool.map(collect, PUBLISHERS))
    for (key, (name, _)), (articles, failures) in zip(PUBLISHERS.items(), reports):
        errors += failures
        for url, title, body, published in articles:
            _, created = save_article(db, key, name, url, title, body, published)
            snapshots += int(created)
    db.commit()
    return {"new_snapshots": snapshots, "errors": errors}

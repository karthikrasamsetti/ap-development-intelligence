"""Read-only source-first news feed. Never publishes extracted AI drafts as articles."""
from urllib.parse import urlparse
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import IngestionSnapshot, DiscoveryProposal

router = APIRouter(prefix='/api/v1/public', tags=['daily-news'])

def safe_url(url):
    try:
        p=urlparse(url or '')
        return p.scheme in ('https','http') and bool(p.hostname) and p.hostname not in ('localhost','127.0.0.1')
    except (ValueError, TypeError):
        return False

def excerpt(s, limit=500):
    return ' '.join((s or '').split())[:limit]

@router.get('/daily-news')
def daily_news(limit: int=Query(100, ge=1, le=200), db: Session=Depends(get_db)):
    snapshots=db.scalars(select(IngestionSnapshot).order_by(IngestionSnapshot.fetched_at.desc(),IngestionSnapshot.id.desc()).limit(400)).all()
    articles=[]; seen=set()
    for s in snapshots:
        if not safe_url(s.url): continue
        key=(s.url or '').rstrip('/').lower()
        if key in seen:continue
        seen.add(key)
        articles.append({'id':f'snapshot-{s.id}','title':excerpt(s.title,240) or 'Source update',
            'summary':excerpt(s.excerpt or s.body_text,450),'source_name':s.source_name,
            'source_url':s.url,'source_key':s.source_key,'collected_at':s.fetched_at.isoformat() if s.fetched_at else None,
            'published_on':None,'verification':'source_collected','type':'source_update',
            'notice':'Original source content collected by APDI. Its claims have not been independently verified. Collection date is not publication date.'})
        if len(articles)>=limit:break
    proposals=db.scalars(select(DiscoveryProposal).order_by(DiscoveryProposal.created_at.desc(),DiscoveryProposal.id.desc()).limit(400)).all()
    links=[]; link_seen=set(seen)
    for p in proposals:
        if not safe_url(p.url):continue
        key=p.url.rstrip('/').lower()
        if key in link_seen:continue
        link_seen.add(key)
        links.append({'id':f'discovery-{p.id}','title':excerpt(p.title,240) or 'Discovered source link',
            'source_url':p.url,'source_key':p.parent_source_key,'discovered_at':p.created_at.isoformat() if p.created_at else None,
            'status':p.status,'notice':'Discovered external link, not an independently checked news report. Open original source to read.'})
        if len(links)>=limit:break
    return {'articles':articles,'discovered_links':links,'counts':{'collected_sources':len(articles),'discovered_links':len(links)},
        'notice':'Source-first personal news desk. Articles are collected source snapshots, not verified journalism or an exhaustive latest-news feed. No invented dates or claims.'}

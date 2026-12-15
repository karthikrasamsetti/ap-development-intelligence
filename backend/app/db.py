import os
from urllib.parse import quote, unquote
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


def _normalize_db_url(raw: str) -> str:
    url = raw.strip()
    if url.startswith('postgres://'):
        url = 'postgresql+psycopg://' + url[len('postgres://'):]
    elif url.startswith('postgresql://'):
        url = 'postgresql+psycopg://' + url[len('postgresql://'):]

    if '://' in url:
        scheme, rest = url.split('://', 1)
        # Split on the LAST '@' so any '@' inside the password stays part of userinfo
        if '@' in rest:
            userinfo, hostpart = rest.rsplit('@', 1)
            if ':' in userinfo:
                user, raw_pw = userinfo.split(':', 1)
                safe_pw = quote(unquote(raw_pw), safe='')
                userinfo = f'{user}:{safe_pw}'
            url = f'{scheme}://{userinfo}@{hostpart}'

    if ('supabase.co' in url or 'supabase.com' in url) and 'sslmode=' not in url:
        url += ('&' if '?' in url else '?') + 'sslmode=require'
    return url


DATABASE_URL = _normalize_db_url(
    os.environ.get('DATABASE_URL', 'postgresql+psycopg://apdi:apdi_dev_password@localhost:5432/apdi')
)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    with SessionLocal() as session:
        yield session

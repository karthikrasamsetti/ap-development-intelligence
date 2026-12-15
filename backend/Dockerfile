FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
COPY alembic ./alembic
COPY alembic.ini ./alembic.ini
COPY tests ./tests
CMD ["sh", "-c", "if [ \"$APDI_AUTO_MIGRATE\" = \"1\" ]; then alembic upgrade head && python -c 'from app.db import engine, Base; from app import models; Base.metadata.create_all(bind=engine)'; fi && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

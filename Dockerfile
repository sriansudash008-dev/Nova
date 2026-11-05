# NOVA® — all-in-one image: Python API serving the vanilla frontend.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=4000

WORKDIR /app

# deps first for layer caching
COPY server/requirements.txt server/requirements.txt
RUN pip install --no-cache-dir -r server/requirements.txt

# app code: backend + static frontend (Flask serves ../frontend)
COPY server/ server/
COPY frontend/ frontend/

EXPOSE 4000

# production WSGI server
CMD ["sh", "-c", "gunicorn -w 2 -b 0.0.0.0:${PORT:-4000} --chdir server app:app"]

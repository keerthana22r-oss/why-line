# One container for a host that takes a Docker image. Build from the repo root,
# because the app reads `content/` and the design tokens in `prototype/assets/`:
#
#   docker build -t whyline .
#   docker run -p 8000:8000 --env-file .env whyline
#
# The database file is not in the image (see .dockerignore). Mount a volume at
# /app/app to keep it between releases, or run the pilot as one release.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    WHYLINE_PORT=8000

WORKDIR /app

COPY app/requirements.txt /app/app/requirements.txt
RUN pip install --no-cache-dir -r /app/app/requirements.txt

COPY content /app/content
COPY prototype/assets /app/prototype/assets
COPY app /app/app

WORKDIR /app/app
EXPOSE 8000
CMD ["sh", "deploy/start.sh"]

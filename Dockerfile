FROM node:22-slim

WORKDIR /app

# Install backend dependencies
COPY backend/package*.json ./backend/
RUN npm --prefix backend ci --omit=dev

# Install frontend dependencies and build production bundle
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend ci

COPY frontend ./frontend
RUN npm --prefix frontend run build

# Copy backend source
COPY backend ./backend

ENV NODE_ENV=production
ENV PORT=5050
ENV SERVE_STATIC=true
ENV DB_CLIENT=sqlite
ENV DB_SQLITE_PATH=/app/backend/data/imh_it_portal.sqlite
ENV CORS_ORIGIN=*

EXPOSE 5050

CMD ["sh", "-c", "npm --prefix backend run db:init && npm --prefix backend start"]

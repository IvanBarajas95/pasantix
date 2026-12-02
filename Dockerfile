# ==============================================================
# Imagen de producción de Pasantix (API + frontend en una sola URL)
# Etapa 1: compila el frontend React.  Etapa 2: ejecuta la API.
# ==============================================================
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine
ENV NODE_ENV=produccion
WORKDIR /app
COPY database/ ./database/
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev
COPY backend/src ./backend/src
COPY --from=frontend /app/frontend/dist ./frontend/dist
EXPOSE 3000
CMD ["node", "backend/src/server.js"]

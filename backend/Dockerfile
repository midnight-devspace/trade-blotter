# Build stage
FROM node:24-bookworm-slim AS builder

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm ci

COPY backend/ ./

RUN npm run build


# Runtime stage
FROM node:24-bookworm-slim AS runtime

WORKDIR /app/backend

ENV NODE_ENV=production

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/backend/dist ./dist

COPY database/migrations /app/database/migrations

EXPOSE 3000

CMD ["sh", "-c", "node node_modules/typeorm/cli.js migration:run -d dist/data-source.js && exec node dist/main.js"]
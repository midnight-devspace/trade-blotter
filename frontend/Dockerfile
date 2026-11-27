# Build stage
FROM node:24-bookworm-slim AS builder

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

ARG VITE_API_BASE_URL=http://localhost:3000/api/v1

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build


# Runtime stage
FROM nginx:alpine AS runtime

COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
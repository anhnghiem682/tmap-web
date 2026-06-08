# Stage 1: Build — multi-arch
FROM --platform=$BUILDPLATFORM node:22-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --frozen-lockfile

COPY . .

# Build args injected by docker-compose (or CI)
ARG VITE_API_BASE_URL=/api/v1
ARG VITE_MAPBOX_ACCESS_TOKEN=
ARG VITE_ENABLE_MOCK_API=false
ARG VITE_MAP_DEFAULT_LAT=21.654
ARG VITE_MAP_DEFAULT_LNG=105.752
ARG VITE_MAP_DEFAULT_ZOOM=12

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_MAPBOX_ACCESS_TOKEN=$VITE_MAPBOX_ACCESS_TOKEN
ENV VITE_ENABLE_MOCK_API=$VITE_ENABLE_MOCK_API
ENV VITE_MAP_DEFAULT_LAT=$VITE_MAP_DEFAULT_LAT
ENV VITE_MAP_DEFAULT_LNG=$VITE_MAP_DEFAULT_LNG
ENV VITE_MAP_DEFAULT_ZOOM=$VITE_MAP_DEFAULT_ZOOM

RUN npm run build

# Stage 2: Serve via nginx
FROM nginx:alpine AS runner

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf.template

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -q -O /dev/null http://localhost/health || exit 1

# Default BACKEND_URL cho docker-compose local (override khi deploy Railway)
ENV BACKEND_URL=http://backend:8080

# Dùng envsubst để inject BACKEND_URL, sau đó khởi động nginx
CMD ["/bin/sh", "-c", "envsubst '$BACKEND_URL' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]

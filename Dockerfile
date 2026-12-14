# Mountain Enterprises Ice Cream BMS - React/Vite Frontend
FROM node:20-alpine AS deps

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Lint stage (used by CI)
FROM deps AS lint
COPY . .
RUN npm run lint

# Build stage
FROM deps AS builder

# Build-time environment variables for Vite
ARG VITE_USE_MOCK=false
ARG VITE_API_BASE_URL=http://31.220.77.166:8003/api
ARG VITE_APP_TITLE="Mountain Enterprises BMS"

ENV VITE_USE_MOCK=$VITE_USE_MOCK \
    VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_APP_TITLE=$VITE_APP_TITLE

# Copy source and build production bundle
COPY . .
RUN npm run build

# Production Nginx stage
FROM nginx:1.27-alpine

# Copy built static assets to match Vite base: '/icecream/'
COPY --from=builder /app/dist /usr/share/nginx/html/icecream
COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

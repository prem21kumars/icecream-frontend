# Frontend Server Deployment Guide (Docker + Nginx + Jenkins)

## 1. Quick Start with Docker & Nginx

1. Copy `.env.example` to `.env` and configure your backend API URL and port:
   ```bash
   cp .env.example .env
   ```
   Key variables:
   - `APP_PORT=8004` (exposed host port for Nginx)
   - `VITE_USE_MOCK=false`
   - `VITE_API_BASE_URL=http://31.220.77.166:8003/api`
2. Build and start the container:
   ```bash
   docker compose up -d --build
   ```
3. Verify the frontend is online:
   ```bash
   curl -I http://localhost:8004/icecream/
   ```
   Expected response: `HTTP/1.1 200 OK`. Open `http://localhost:8004/icecream/` in your browser.

---

## 2. Jenkins CI/CD Setup

The included `Jenkinsfile` runs:
1. **Checkout** from SCM
2. **Lint & Typecheck** (`npm ci && npm run lint` inside `node:20-alpine`)
3. **Build Docker Image** (multi-stage build with `VITE_USE_MOCK`, `VITE_API_BASE_URL`, `VITE_APP_TITLE`)
4. **Generate `.env`**
5. **Deploy** (`docker-local` on the Jenkins server, or `docker-ssh` to a remote Linux server)
6. **Health Check** (`GET /icecream/` expecting `<div id="root">`)

### Required Jenkins Credentials
1. **`deploy-ssh-key`** (*SSH Username with private key*, only needed for `docker-ssh` mode): Private key with SSH access to `REMOTE_USER@REMOTE_HOST`.

### Required Jenkins Plugins / Tools
- Docker & Docker Compose v2 on the Jenkins agent (and target server if using `docker-ssh`)
- *SSH Agent* plugin (if using `docker-ssh`)

---

## 3. Bare-Metal Ubuntu / Debian Setup (Without Docker)

If you prefer running Nginx directly on the server:
1. Build the production bundle locally or on the server (Node.js 18+):
   ```bash
   npm ci
   npm run build
   ```
2. Install Nginx and copy the built `dist/` folder into `/var/www/icecream-frontend/icecream`:
   ```bash
   sudo apt update && sudo apt install -y nginx
   sudo mkdir -p /var/www/icecream-frontend/icecream
   sudo cp -r dist/* /var/www/icecream-frontend/icecream/
   sudo chown -R www-data:www-data /var/www/icecream-frontend
   ```
3. Configure Nginx using `deploy/nginx/icecream-frontend.conf`:
   ```bash
   sudo cp deploy/nginx/icecream-frontend.conf /etc/nginx/sites-available/icecream-frontend
   sudo ln -s /etc/nginx/sites-available/icecream-frontend /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```
4. For HTTPS, run Certbot:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d app.yourdomain.com
   ```

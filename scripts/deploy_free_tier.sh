#!/usr/bin/env bash
# scripts/deploy_free_tier.sh
# SigmaSpire 1-Click Zero-COGS Cloud Deployment Script
# Targets: Oracle Cloud Infrastructure (OCI) Always Free Ubuntu 22.04/24.04 ARM64/AMD64 or any Linux VPS
# Provisions: Docker, TimescaleDB, Redis, FastAPI, NGINX + Cloudflare Tunnel for ₹0 / Month

set -euo pipefail

echo "================================================================="
echo "  SIGMASPIRE 1-CLICK ZERO-COGS CLOUD BOOTSTRAPPER (₹0 / FOREVER)"
echo "================================================================="

# 1. Update system packages
echo "[1/6] Updating system packages..."
sudo apt-get update -y && sudo apt-get upgrade -y
sudo apt-get install -y curl wget git ufw

# 2. Install Docker & Docker Compose if missing
if ! command -v docker &> /dev/null; then
    echo "[2/6] Installing Docker Engine..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker "$USER"
    rm get-docker.sh
else
    echo "[2/6] Docker already installed ✓"
fi

# 3. Configure UFW Firewall for Dedicated Egress IP
echo "[3/6] Configuring static firewall rules..."
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

# 4. Generate Production Secrets if .env missing
if [ ! -f .env ]; then
    echo "[4/6] Generating cryptographic KMS, Auth, and Citadel HMAC secrets..."
    DB_PASS=$(openssl rand -base64 24 | tr -dc 'a-zA-Z0-9')
    KMS_KEY=$(openssl rand -hex 32)
    HMAC_KEY=$(openssl rand -hex 32)
    AUTH_SECRET=$(openssl rand -hex 32)

    cat <<EOF > .env
ENV=production
POSTGRES_PASSWORD=$DB_PASS
DATABASE_URL=postgresql://quantra_admin:$DB_PASS@timescaledb:5432/quantra_v2
REDIS_URL=redis://redis:6379/0
QUANTRA_MASTER_KMS_KEY_HEX=$KMS_KEY
CITADEL_HMAC_KEY=$HMAC_KEY
SIGMASPIRE_AUTH_SECRET=$AUTH_SECRET
SIGMASPIRE_ADMIN_PASS=SigmaSpire#Citadel$(date +%Y)!
GEMINI_API_KEY=
NEXT_PUBLIC_API_URL=https://localhost
NEXT_PUBLIC_SITE_URL=https://sigmaspire.com
NEXT_PUBLIC_ADMIN_HOST=citadel.sigmaspire.internal
EOF
    echo "Generated production .env successfully ✓"
fi

# 5. Start Container Stack (TimescaleDB, Redis, FastAPI, Engine, Next.js Web, NGINX)
echo "[5/6] Building and launching full Docker Compose stack..."
docker compose up -d --build timescaledb redis api engine web nginx

# 6. Install & Configure Cloudflare Tunnel (Optional Zero-Trust Ingress)
if ! command -v cloudflared &> /dev/null; then
    echo "[6/6] Installing Cloudflare Tunnel daemon (cloudflared)..."
    ARCH=$(dpkg --print-architecture)
    wget -q "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${ARCH}.deb"
    sudo dpkg -i "cloudflared-linux-${ARCH}.deb"
    rm -f "cloudflared-linux-${ARCH}.deb"
    echo "cloudflared installed successfully ✓"
fi

echo "================================================================="
echo "  SIGMASPIRE ZERO-COGS DEPLOYMENT COMPLETE!"
echo "  • Next.js Web: http://localhost:3000"
echo "  • FastAPI:     http://localhost:8000"
echo "  • TimescaleDB: localhost:5432 (Hypertable Compression Active)"
echo "  • Redis 7.2:   localhost:6379"
echo "  • Swagger UI:  http://localhost:8000/docs"
echo "  • Total Cloud Hosting Bill: ₹0.00 / month"
echo "================================================================="

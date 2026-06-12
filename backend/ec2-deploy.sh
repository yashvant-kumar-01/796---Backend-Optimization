#!/bin/bash
# ─────────────────────────────────────────────
# ec2-deploy.sh — Deploy Backend to AWS EC2
# Task 796: Deploy Backend Server to Render/EC2
# ─────────────────────────────────────────────
# Usage: chmod +x ec2-deploy.sh && ./ec2-deploy.sh

set -e  # Exit on any error

echo "🚀 Starting EC2 Deployment for Task 796 - Backend Optimization"

# ── 1. Update System ──────────────────────────
echo "📦 Updating system packages..."
sudo apt update -y && sudo apt upgrade -y

# ── 2. Install Node.js 18 LTS ─────────────────
echo "🟢 Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

echo "Node version: $(node -v)"
echo "NPM version:  $(npm -v)"

# ── 3. Install PM2 (Process Manager) ──────────
echo "⚙️  Installing PM2..."
sudo npm install -g pm2

# ── 4. Clone / Pull Repository ────────────────
APP_DIR="/var/www/backend-optimization"

if [ -d "$APP_DIR" ]; then
  echo "📂 Updating existing repository..."
  cd $APP_DIR
  git pull origin main
else
  echo "📂 Cloning repository..."
  sudo mkdir -p $APP_DIR
  sudo chown $USER:$USER $APP_DIR
  git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git $APP_DIR
  cd $APP_DIR
fi

# ── 5. Install Dependencies ───────────────────
echo "📥 Installing npm dependencies..."
cd $APP_DIR/backend
npm install --production

# ── 6. Setup Environment Variables ───────────
echo "🔐 Setting up environment variables..."
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "⚠️  Please edit .env with your actual values!"
  echo "    nano $APP_DIR/backend/.env"
fi

# ── 7. Start/Restart with PM2 ────────────────
echo "🔄 Starting application with PM2..."
pm2 stop backend-optimization 2>/dev/null || true
pm2 start server.js \
  --name "backend-optimization" \
  --instances max \           # Use all CPU cores (cluster mode)
  --exec-mode cluster \
  --env production

# ── 8. Auto-start PM2 on reboot ───────────────
echo "⚙️  Configuring PM2 startup..."
pm2 startup
pm2 save

# ── 9. Setup Nginx Reverse Proxy ──────────────
echo "🌐 Configuring Nginx..."
sudo apt install -y nginx

sudo tee /etc/nginx/sites-available/backend-optimization << 'NGINX'
server {
    listen 80;
    server_name _;  # Replace with your domain: your-domain.com

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

sudo ln -sf /etc/nginx/sites-available/backend-optimization /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx

# ── 10. Open Firewall ─────────────────────────
echo "🔓 Configuring firewall..."
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
sudo ufw --force enable

echo ""
echo "✅ EC2 Deployment Complete!"
echo "   Server URL: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)"
echo "   Health:     http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)/api/health"
echo "   PM2 Status: pm2 status"
echo "   PM2 Logs:   pm2 logs backend-optimization"

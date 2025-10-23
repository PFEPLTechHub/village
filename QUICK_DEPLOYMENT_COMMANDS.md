# 🚀 QUICK DEPLOYMENT COMMANDS
## Village Task Management - Hostinger VPS

Copy and paste these commands in order. Replace placeholders with your actual values!

---

## 📝 **YOUR INFORMATION**

Before starting, fill in these values:

```
VPS_IP=YOUR_VPS_IP                    # Example: 123.45.67.89
DOMAIN=YOUR_DOMAIN                     # Example: village.yourdomain.com
DB_USER=YOUR_DB_USER                   # Example: village_admin
DB_PASS=YOUR_DB_PASSWORD               # Example: SecurePass123!
PROJECT_PATH=C:\Users\Rutaab\Downloads\village_task\village_task\bulk-task-ui
```

---

## 💻 **STEP 1: CONNECT TO VPS**

```bash
ssh root@YOUR_VPS_IP
```

---

## 📦 **STEP 2: INSTALL EVERYTHING**

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PM2, Nginx, MySQL
npm install -g pm2
apt install -y nginx mysql-server

# Start services
systemctl start nginx mysql
systemctl enable nginx mysql
```

---

## 🗄️ **STEP 3: CONFIGURE DATABASE**

```bash
# Secure MySQL
mysql_secure_installation

# Create database and user
mysql -u root -p << 'EOF'
CREATE DATABASE village_assign DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'YOUR_DB_USER'@'localhost' IDENTIFIED BY 'YOUR_DB_PASSWORD';
GRANT ALL PRIVILEGES ON village_assign.* TO 'YOUR_DB_USER'@'localhost';
FLUSH PRIVILEGES;
EXIT;
EOF
```

---

## 📂 **STEP 4: CREATE PROJECT DIRECTORY**

```bash
mkdir -p /var/www/village-task
cd /var/www/village-task
```

---

## ⬆️ **STEP 5: UPLOAD FILES (On Windows)**

Open NEW PowerShell window:

```powershell
cd "C:\Users\Rutaab\Downloads\village_task\village_task\bulk-task-ui"
scp -r * root@YOUR_VPS_IP:/var/www/village-task/
```

Or use WinSCP: https://winscp.net/eng/download.php

---

## 🔧 **STEP 6: INSTALL DEPENDENCIES**

```bash
cd /var/www/village-task
npm install
cd village-assign-api
npm install
cd ..
```

---

## ⚙️ **STEP 7: CONFIGURE ENVIRONMENT**

```bash
cd /var/www/village-task/village-assign-api

cat > .env << 'EOF'
DB_HOST=localhost
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=village_assign
DB_PORT=3306
PORT=3360
EOF

chmod 600 .env
```

---

## 💾 **STEP 8: IMPORT DATABASE**

```bash
cd /var/www/village-task/village-assign-api
mysql -u YOUR_DB_USER -p village_assign < database-setup.sql
mysql -u YOUR_DB_USER -p village_assign < setup-data.sql
mysql -u YOUR_DB_USER -p village_assign -e "SHOW TABLES;"
```

---

## 🏗️ **STEP 9: BUILD FRONTEND**

```bash
cd /var/www/village-task

cat > .env.production << 'EOF'
VITE_API_URL=https://YOUR_DOMAIN
EOF

npm run build
ls -la dist/
```

---

## ▶️ **STEP 10: START BACKEND**

```bash
cd /var/www/village-task/village-assign-api
pm2 start server.js --name village-api
pm2 save
pm2 startup systemd
# Copy and run the command it outputs
curl http://localhost:3360/api/health
```

---

## 🌐 **STEP 11: CONFIGURE NGINX**

```bash
cat > /etc/nginx/sites-available/village-task << 'EOF'
server {
    listen 80;
    server_name YOUR_VPS_IP YOUR_DOMAIN;
    root /var/www/village-task/dist;
    index index.html;

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3360;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
EOF

ln -s /etc/nginx/sites-available/village-task /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

---

## 🔥 **STEP 12: CONFIGURE FIREWALL**

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
ufw status
```

---

## 🌍 **STEP 13: TEST WITH IP**

Open browser: `http://YOUR_VPS_IP`

Login: admin / admin

---

## 🔐 **STEP 14: ADD DOMAIN & SSL**

**Add DNS A Record:**
- Type: A
- Name: village (or @)
- Value: YOUR_VPS_IP
- TTL: 3600

**Wait 10 minutes, then:**

```bash
cd /var/www/village-task
nano .env.production
# Change to: VITE_API_URL=https://YOUR_DOMAIN
npm run build
pm2 restart village-api
systemctl restart nginx

# Install SSL
apt install -y certbot python3-certbot-nginx
certbot --nginx -d YOUR_DOMAIN
```

---

## ✅ **VERIFICATION COMMANDS**

```bash
# Check all services
pm2 status
systemctl status nginx
systemctl status mysql

# View logs
pm2 logs village-api
tail -f /var/log/nginx/error.log

# Test APIs
curl http://localhost:3360/api/health
curl https://YOUR_DOMAIN/api/health
```

---

## 🔄 **COMMON OPERATIONS**

### **Restart Everything:**
```bash
pm2 restart village-api
systemctl restart nginx
```

### **View Logs:**
```bash
pm2 logs village-api --lines 50
```

### **Update Application:**
```bash
cd /var/www/village-task
# Upload new files via SCP/WinSCP
npm install
npm run build
pm2 restart village-api
systemctl restart nginx
```

### **Backup Database:**
```bash
mysqldump -u YOUR_DB_USER -p village_assign > backup_$(date +%Y%m%d).sql
```

### **Restore Database:**
```bash
mysql -u YOUR_DB_USER -p village_assign < backup_20251023.sql
```

---

## 🆘 **TROUBLESHOOTING**

```bash
# Backend not working
pm2 logs village-api --lines 100
pm2 restart village-api

# Nginx issues
nginx -t
systemctl restart nginx
tail -f /var/log/nginx/error.log

# Database issues
mysql -u YOUR_DB_USER -p village_assign -e "SHOW TABLES;"
systemctl restart mysql

# Check disk space
df -h

# Check memory
free -h
```

---

## 📞 **FINAL TEST CHECKLIST**

- [ ] Visit `https://YOUR_DOMAIN`
- [ ] Login with admin/admin
- [ ] Check Dashboard shows employees
- [ ] Create a test task in "Assign Task"
- [ ] View task in "My Tasks"
- [ ] Verify logout works
- [ ] Test on mobile device

---

**✅ Done! Your app is live at: `https://YOUR_DOMAIN`**

Login: **admin** / **admin**


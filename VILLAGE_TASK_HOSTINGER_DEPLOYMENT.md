# 📋 VILLAGE TASK MANAGEMENT - HOSTINGER VPS DEPLOYMENT GUIDE

**Project:** Village Task Management System  
**Version:** 1.0  
**Created:** October 2025  
**Tech Stack:** React + Node.js + MySQL

> **Important:** Replace all placeholder values with your actual information before running commands!

---

## 🎯 **WHAT WILL BE DEPLOYED**

- ✅ **Frontend**: React + Vite (Village Task UI)
- ✅ **Backend API**: Express.js (village-assign-api)
- ✅ **Database**: MySQL (village_assign)
- ✅ **Web Server**: Nginx
- ✅ **SSL**: Free HTTPS Certificate
- ✅ **Process Manager**: PM2
- ✅ **Login System**: admin/admin authentication

---

## 📋 **PREREQUISITES**

Before starting, make sure you have:

- ✅ Hostinger VPS (Ubuntu 20.04/22.04/24.04)
- ✅ Domain name (e.g., `yourdomain.com`)
- ✅ SSH access to your VPS
- ✅ Root password for VPS
- ✅ Your project files ready

**You'll need these details:**
- VPS IP Address: `YOUR_VPS_IP`
- Domain/Subdomain: `YOUR_DOMAIN` (e.g., `village.yourdomain.com`)
- Database Name: `village_assign`
- Database User: `YOUR_DB_USER` (e.g., `village_admin`)
- Database Password: `YOUR_DB_PASSWORD` (create a strong password)

---

## 🚀 **DEPLOYMENT STEPS**

### **STEP 1: Connect to Your VPS**

Open PowerShell or Command Prompt:

```bash
ssh root@YOUR_VPS_IP
# Example: ssh root@123.45.67.89
# Enter your root password when prompted
```

---

### **STEP 2: Update System & Install Software**

```bash
# Update system packages
apt update && apt upgrade -y

# Install Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Verify Node.js installation
node -v  # Should show v20.x.x
npm -v   # Should show npm version

# Install PM2 (Process Manager)
npm install -g pm2

# Install Nginx (Web Server)
apt install -y nginx

# Install MySQL
apt install -y mysql-server

# Start services
systemctl start nginx
systemctl enable nginx
systemctl start mysql
systemctl enable mysql

# Check services are running
systemctl status nginx
systemctl status mysql
```

---

### **STEP 3: Configure MySQL Database**

```bash
# Secure MySQL installation
mysql_secure_installation

# Follow prompts:
# - Set root password: YES (create a strong password)
# - Remove anonymous users: YES
# - Disallow root login remotely: YES
# - Remove test database: YES
# - Reload privilege tables: YES

# Login to MySQL
mysql -u root -p
# Enter the root password you just created
```

**In MySQL prompt, run these commands:**

```sql
-- Create database
CREATE DATABASE village_assign
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

-- Create user (replace YOUR_DB_USER and YOUR_DB_PASSWORD)
CREATE USER 'YOUR_DB_USER'@'localhost' IDENTIFIED BY 'YOUR_DB_PASSWORD';

-- Grant privileges
GRANT ALL PRIVILEGES ON village_assign.* TO 'YOUR_DB_USER'@'localhost';
FLUSH PRIVILEGES;

-- Verify database
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

---

### **STEP 4: Create Project Directory**

```bash
# Create application directory
mkdir -p /var/www/village-task
cd /var/www/village-task
```

---

### **STEP 5: Upload Project Files**

**Option A: Using SCP (Recommended)**

Open a **NEW PowerShell window** on your Windows machine:

```powershell
# Navigate to your project directory
cd "C:\Users\Rutaab\Downloads\village_task\village_task\bulk-task-ui"

# Upload entire project
scp -r * root@YOUR_VPS_IP:/var/www/village-task/

# Example: scp -r * root@123.45.67.89:/var/www/village-task/
```

**Option B: Using WinSCP (GUI Tool - Easier)**

1. Download WinSCP: https://winscp.net/eng/download.php
2. Install and open WinSCP
3. Connect with:
   - **Host**: `YOUR_VPS_IP`
   - **Username**: `root`
   - **Password**: Your root password
   - **Port**: `22`
4. On the right side, navigate to `/var/www/village-task/`
5. On the left side, navigate to your project folder
6. Select all files and folders
7. Drag and drop to upload

---

### **STEP 6: Install Dependencies**

Back in your SSH session:

```bash
cd /var/www/village-task

# Install frontend dependencies
npm install

# Install backend dependencies
cd village-assign-api
npm install
cd ..
```

---

### **STEP 7: Configure Environment Variables**

```bash
cd /var/www/village-task/village-assign-api

# Create .env file for backend
cat > .env << 'EOF'
DB_HOST=localhost
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=village_assign
DB_PORT=3306
PORT=3360
EOF

# Replace YOUR_DB_USER and YOUR_DB_PASSWORD with your actual values
# You can use nano to edit if needed:
nano .env

# Set proper permissions
chmod 600 .env
```

---

### **STEP 8: Import Database Schema**

```bash
cd /var/www/village-task/village-assign-api

# Import database structure
mysql -u YOUR_DB_USER -p village_assign < database-setup.sql
# Enter your database password when prompted

# Import initial data (employees and villages)
mysql -u YOUR_DB_USER -p village_assign < setup-data.sql

# Verify tables were created
mysql -u YOUR_DB_USER -p village_assign -e "SHOW TABLES;"
```

You should see tables:
- `employee`
- `village`
- `village_assign`

---

### **STEP 9: Build Frontend**

```bash
cd /var/www/village-task

# Create production environment file
cat > .env.production << 'EOF'
VITE_API_URL=https://YOUR_DOMAIN
EOF

# Replace YOUR_DOMAIN with your actual domain
# Example: VITE_API_URL=https://village.yourdomain.com
nano .env.production

# Build frontend (creates dist/ folder)
npm run build

# Verify dist folder was created
ls -la dist/
```

---

### **STEP 10: Start Backend with PM2**

```bash
cd /var/www/village-task/village-assign-api

# Start backend server
pm2 start server.js --name village-api

# Save PM2 configuration
pm2 save

# Enable PM2 to start on boot
pm2 startup systemd
# Copy and run the command it outputs

# Check if backend is running
pm2 status
pm2 logs village-api

# Test backend locally
curl http://localhost:3360/api/health
```

Expected response: `{"ok":true,"ts":"2025-10-23T..."}`

---

### **STEP 11: Configure Nginx**

```bash
# Create Nginx configuration
nano /etc/nginx/sites-available/village-task
```

**Paste this configuration** (replace YOUR_VPS_IP and YOUR_DOMAIN):

```nginx
server {
    listen 80;
    server_name YOUR_VPS_IP YOUR_DOMAIN;

    # Frontend (React app)
    root /var/www/village-task/dist;
    index index.html;

    # Serve static files with caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Serve frontend - Single Page Application
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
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

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

**Save and exit**: Press `Ctrl+O`, then `Enter`, then `Ctrl+X`

**Enable the site:**

```bash
# Enable site
ln -s /etc/nginx/sites-available/village-task /etc/nginx/sites-enabled/

# Remove default site
rm -f /etc/nginx/sites-enabled/default

# Test Nginx configuration
nginx -t

# If test passes, restart Nginx
systemctl restart nginx

# Check Nginx status
systemctl status nginx
```

---

### **STEP 12: Configure Firewall**

```bash
# Allow HTTP, HTTPS, and SSH
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS

# Enable firewall
ufw --force enable

# Check firewall status
ufw status
```

---

### **STEP 13: Test with IP Address**

Open your browser and visit:
```
http://YOUR_VPS_IP
```

You should see the Village Task Management login page!

- **Username**: `admin`
- **Password**: `admin`

---

### **STEP 14: Set Up Custom Domain**

#### **A. Add DNS Record**

Go to your domain registrar (where you bought your domain) and add an A record:

```
Type: A
Name: village (or @ for root domain)
Value: YOUR_VPS_IP
TTL: 3600
```

**Examples:**
- `village.yourdomain.com` → Create A record: `village` → `YOUR_VPS_IP`
- `yourdomain.com` → Create A record: `@` → `YOUR_VPS_IP`

**Wait 5-30 minutes for DNS propagation.**

#### **B. Update Frontend API URL**

```bash
cd /var/www/village-task

# Update production environment file
nano .env.production

# Change VITE_API_URL to your domain
# VITE_API_URL=https://village.yourdomain.com

# Rebuild frontend
npm run build

# Restart services
pm2 restart village-api
systemctl restart nginx
```

#### **C. Test Domain**

Open browser:
```
http://village.yourdomain.com
```

---

### **STEP 15: Install SSL Certificate (HTTPS)**

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d YOUR_DOMAIN

# Example: certbot --nginx -d village.yourdomain.com

# Follow prompts:
# - Enter email address
# - Agree to terms (Y)
# - Share email with EFF (optional)
# - Choose redirect HTTP to HTTPS (option 2)
```

**Now your site is secure! 🎉**

Access via: `https://YOUR_DOMAIN`

---

## 🧪 **TESTING YOUR DEPLOYMENT**

### **Test URLs:**

Replace `YOUR_DOMAIN` with your actual domain:

- ✅ `https://YOUR_DOMAIN` - Main application
- ✅ `https://YOUR_DOMAIN/api/health` - Backend health check
- ✅ `https://YOUR_DOMAIN/api/employees` - Employees API
- ✅ `https://YOUR_DOMAIN/api/villages` - Villages API

### **Test Login:**

1. Visit `https://YOUR_DOMAIN`
2. Login with:
   - **Username**: `admin`
   - **Password**: `admin`
3. You should see the Dashboard

### **Test Features:**

- ✅ Dashboard - Shows employee task overview
- ✅ Assign Task - Create new task assignments
- ✅ My Tasks - View and update tasks
- ✅ Logout - Returns to login page

---

## 🔧 **MAINTENANCE COMMANDS**

### **View Logs:**

```bash
# Backend logs
pm2 logs village-api

# Nginx access logs
tail -f /var/log/nginx/access.log

# Nginx error logs
tail -f /var/log/nginx/error.log

# MySQL logs
tail -f /var/log/mysql/error.log
```

### **Restart Services:**

```bash
# Restart backend
pm2 restart village-api

# Restart all PM2 processes
pm2 restart all

# Restart Nginx
systemctl restart nginx

# Restart MySQL
systemctl restart mysql
```

### **Check Service Status:**

```bash
# PM2 status
pm2 status

# Nginx status
systemctl status nginx

# MySQL status
systemctl status mysql

# Check running processes
pm2 list
```

### **Update Application:**

```bash
cd /var/www/village-task

# Pull latest changes (if using Git)
git pull

# Or upload new files via SCP/WinSCP

# Install new dependencies
npm install
cd village-assign-api && npm install && cd ..

# Rebuild frontend
npm run build

# Restart services
pm2 restart village-api
systemctl restart nginx
```

### **Database Backup:**

```bash
# Create backup
mysqldump -u YOUR_DB_USER -p village_assign > backup_$(date +%Y%m%d).sql

# Restore from backup
mysql -u YOUR_DB_USER -p village_assign < backup_20251023.sql
```

### **Add More Employees:**

```bash
cd /var/www/village-task/village-assign-api
node add-new-employees.js
```

### **Add More Villages:**

```bash
cd /var/www/village-task/village-assign-api
node add-new-villages.js
```

### **Add Dummy Tasks for Testing:**

```bash
cd /var/www/village-task/village-assign-api
node create-more-tasks.js
```

---

## 🚨 **TROUBLESHOOTING**

### **Problem: Backend not working**

```bash
# Check PM2 logs
pm2 logs village-api --lines 100

# Check if backend is running
pm2 status

# Test backend locally
curl http://localhost:3360/api/health

# Restart backend
pm2 restart village-api
```

### **Problem: Database connection failed**

```bash
# Test MySQL connection
mysql -u YOUR_DB_USER -p village_assign -e "SHOW TABLES;"

# Check MySQL is running
systemctl status mysql

# Restart MySQL
systemctl restart mysql

# Check .env file
cd /var/www/village-task/village-assign-api
cat .env
```

### **Problem: Nginx not serving files**

```bash
# Test Nginx configuration
nginx -t

# Check Nginx status
systemctl status nginx

# View error logs
tail -f /var/log/nginx/error.log

# Restart Nginx
systemctl restart nginx
```

### **Problem: Domain not working**

- Check DNS propagation: https://www.whatsmydns.net/
- Verify A record in domain registrar
- Wait 5-30 minutes for DNS changes
- Clear browser cache (Ctrl+Shift+Del)

### **Problem: SSL certificate issues**

```bash
# Check certificates
certbot certificates

# Renew certificate manually
certbot renew

# Test renewal (dry run)
certbot renew --dry-run
```

### **Problem: Frontend shows blank page**

```bash
# Check if dist folder exists
ls -la /var/www/village-task/dist/

# Rebuild frontend
cd /var/www/village-task
npm run build

# Check browser console for errors
# Visit https://YOUR_DOMAIN and press F12
```

### **Problem: API calls failing**

```bash
# Check .env.production
cd /var/www/village-task
cat .env.production

# Make sure VITE_API_URL matches your domain
# Rebuild after any changes
npm run build
systemctl restart nginx
```

---

## 📊 **SYSTEM INFORMATION**

### **Server Details:**
- **OS**: Ubuntu (20.04/22.04/24.04)
- **IP**: YOUR_VPS_IP
- **Domain**: YOUR_DOMAIN
- **Backend Port**: 3360
- **Frontend Port**: 80/443

### **Database Details:**
- **Host**: localhost
- **Database**: village_assign
- **User**: YOUR_DB_USER
- **Password**: YOUR_DB_PASSWORD

### **Application Details:**
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MySQL 8.0
- **Process Manager**: PM2
- **Web Server**: Nginx

### **Project Structure:**
```
/var/www/village-task/
├── dist/                  # Built frontend (served by Nginx)
├── src/                   # Frontend source code
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── VillageMultiSelect.jsx
│   └── pages/
│       ├── Login.jsx
│       ├── Dashboard.jsx
│       ├── AssignTask.jsx
│       └── Employee.jsx
├── village-assign-api/    # Backend API
│   ├── server.js         # Main server file
│   ├── database-setup.sql
│   ├── setup-data.sql
│   └── .env              # Database credentials
├── package.json
└── .env.production       # Frontend API URL
```

---

## ✅ **DEPLOYMENT CHECKLIST**

Use this checklist to track your deployment progress:

- [ ] 1. Connected to VPS via SSH
- [ ] 2. Updated system packages
- [ ] 3. Installed Node.js, PM2, Nginx, MySQL
- [ ] 4. Configured MySQL (root password, database, user)
- [ ] 5. Created `/var/www/village-task` directory
- [ ] 6. Uploaded project files to VPS
- [ ] 7. Installed npm dependencies (frontend & backend)
- [ ] 8. Created `.env` file for backend
- [ ] 9. Imported database schema (`database-setup.sql`)
- [ ] 10. Imported initial data (`setup-data.sql`)
- [ ] 11. Created `.env.production` for frontend
- [ ] 12. Built frontend (`npm run build`)
- [ ] 13. Started backend with PM2
- [ ] 14. Configured Nginx
- [ ] 15. Configured firewall (UFW)
- [ ] 16. Tested with IP address
- [ ] 17. Added DNS A record for domain
- [ ] 18. Updated frontend API URL
- [ ] 19. Rebuilt frontend with domain
- [ ] 20. Tested with domain (HTTP)
- [ ] 21. Installed SSL certificate (Certbot)
- [ ] 22. Tested with HTTPS
- [ ] 23. Verified login works (admin/admin)
- [ ] 24. Tested all features (Dashboard, Assign Task, My Tasks)
- [ ] 25. Set up PM2 to start on boot

---

## 🎉 **CONGRATULATIONS!**

Your Village Task Management System is now live at:
**https://YOUR_DOMAIN**

### **Login Credentials:**
- **Username**: `admin`
- **Password**: `admin`

### **Features Available:**
- ✅ Secure login system
- ✅ Dashboard with employee performance charts
- ✅ Task assignment to villages
- ✅ Employee task management
- ✅ Status tracking (Pending, In Progress, Completed)
- ✅ Date range filtering
- ✅ MySQL database with 8 employees and 600+ villages

---

## 📞 **SUPPORT & NEXT STEPS**

### **Security Improvements:**
1. **Change default login credentials** (update in your code)
2. **Set up regular backups** (MySQL + files)
3. **Monitor SSL certificate** (auto-renews with Certbot)
4. **Update system regularly**: `apt update && apt upgrade`

### **Performance Monitoring:**
```bash
# Monitor server resources
htop

# Check disk space
df -h

# Check memory usage
free -h

# Monitor PM2 processes
pm2 monit
```

### **Auto SSL Renewal:**
Certbot automatically renews certificates. Test it:
```bash
certbot renew --dry-run
```

---

**Document Version:** 1.0  
**Project:** Village Task Management System  
**Created:** October 2025  
**Last Updated:** October 23, 2025

---

*This deployment guide was created specifically for the Village Task Management System deployment on Hostinger VPS.*

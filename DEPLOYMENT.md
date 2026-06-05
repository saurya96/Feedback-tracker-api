# Deployment Guide

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] `.env` file created with production values
- [ ] `JWT_SECRET` set to strong random string
- [ ] `NODE_ENV=production`
- [ ] Database connection tested
- [ ] All tests passed
- [ ] Code committed to git

## Option 1: Docker Deployment (Recommended)

### Prerequisites
- Docker installed
- Docker Compose installed

### Steps

1. **Build and Run with Docker Compose**
```bash
docker-compose up -d
```

2. **Verify Services**
```bash
docker-compose ps
# Should show:
# - feedback_tracker_mongodb (running)
# - feedback_tracker_api (running)
```

3. **Test API**
```bash
curl http://localhost:5000/health
```

4. **View Logs**
```bash
docker-compose logs api
docker-compose logs mongodb
```

5. **Stop Services**
```bash
docker-compose down
```

### Docker Configuration

The `docker-compose.yml` includes:
- **MongoDB**: Port 27017 (data persisted in volume)
- **API**: Port 5000 (with health check)
- **Network**: Both services on same network
- **Environment**: Pre-configured for development

### Production Docker Setup

For production, create a separate `docker-compose.prod.yml`:

```yaml
version: '3.8'
services:
  api:
    image: feedback-tracker:latest
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb+srv://user:pass@cluster.mongodb.net/db
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

Deploy with:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## Option 2: Heroku Deployment

### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git installed

### Step-by-Step

1. **Login to Heroku**
```bash
heroku login
```

2. **Create Heroku App**
```bash
heroku create feedback-tracker-app
```

3. **Setup MongoDB Atlas**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create free account
   - Create cluster
   - Copy connection string

4. **Configure Environment Variables**
```bash
heroku config:set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/db"
heroku config:set JWT_SECRET="your-super-secret-key-here"
heroku config:set NODE_ENV="production"
```

5. **Deploy Code**
```bash
git push heroku main
```

6. **View Logs**
```bash
heroku logs --tail
```

7. **Open App**
```bash
heroku open
```

### Heroku Procfile

The `Procfile` specifies how to start the app:
```
web: npm start
```

### Test Deployed App
```bash
curl https://feedback-tracker-app.herokuapp.com/health
```

### Scaling (if needed)
```bash
heroku ps:scale web=2
```

---

## Option 3: AWS EC2 Deployment

### Prerequisites
- AWS Account
- EC2 instance (Ubuntu 20.04 recommended)
- SSH key pair

### Setup Steps

1. **Connect to Instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

2. **Update System**
```bash
sudo apt update && sudo apt upgrade -y
```

3. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

4. **Install MongoDB**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-4.4.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

5. **Clone Repository**
```bash
git clone https://github.com/your-repo/feedback-tracker.git
cd feedback-tracker
```

6. **Install Dependencies**
```bash
npm install
```

7. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with your values
sudo nano .env
```

8. **Install PM2**
```bash
sudo npm install -g pm2
pm2 start src/server.js --name "feedback-tracker"
pm2 startup
pm2 save
```

9. **Install Nginx**
```bash
sudo apt-get install -y nginx
```

10. **Configure Nginx**
```bash
sudo tee /etc/nginx/sites-available/default > /dev/null <<EOF
server {
    listen 80 default_server;
    server_name _;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
```

11. **Enable SSL (Let's Encrypt)**
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

12. **Update Nginx for SSL**
```bash
sudo tee /etc/nginx/sites-available/default > /dev/null <<EOF
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://\$server_name\$request_uri;
}
EOF
```

13. **Restart Nginx**
```bash
sudo systemctl restart nginx
```

---

## Option 4: DigitalOcean Deployment

### Prerequisites
- DigitalOcean account
- Droplet created (Ubuntu 20.04)

### Quick Setup

1. **Use the setup script**
```bash
ssh root@your-droplet-ip
curl -fsSL https://raw.githubusercontent.com/your-repo/setup.sh | bash
```

2. **Configure with PM2**
```bash
pm2 start src/server.js --name "api"
pm2 startup
pm2 save
```

3. **Setup reverse proxy with Nginx**
```bash
sudo apt install -y nginx
# Configure as AWS EC2 above
```

---

## Option 5: Render Deployment

### Steps

1. **Connect GitHub Repository**
   - Go to https://render.com
   - Click "New +"
   - Select "Web Service"
   - Connect your GitHub repo

2. **Configure**
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**:
     - `MONGODB_URI`: Your Atlas URI
     - `JWT_SECRET`: Strong secret
     - `NODE_ENV`: production

3. **Deploy**
   - Click "Create Web Service"
   - Service will auto-deploy
   - Get URL from dashboard

---

## Monitoring & Maintenance

### Health Check Endpoint
```bash
# Check if service is running
curl https://your-domain.com/health

# Expected response:
# {
#   "success": true,
#   "message": "Server is running",
#   "timestamp": "2024-05-06T10:00:00.000Z"
# }
```

### View Logs

**Docker**:
```bash
docker logs feedback_tracker_api
```

**Heroku**:
```bash
heroku logs --tail
```

**AWS/VPS**:
```bash
pm2 logs feedback-tracker
```

### Monitor Performance

**Node.js Process Manager (PM2)**:
```bash
pm2 monit
```

**Database**:
- Use MongoDB Atlas UI for cloud
- Use `mongosh` for local database

---

## Backup Strategy

### Database Backup

**MongoDB Atlas** (automatic):
- Automatic daily backups
- Snapshots available in Atlas UI

**Manual Backup**:
```bash
# Export database
mongoexport --db feedback-tracker --out backup.json

# Import database
mongoimport --db feedback-tracker --file backup.json
```

### Application Code
```bash
git push origin main  # Always push to git
```

---

## Troubleshooting Deployment

### 502 Bad Gateway (Nginx)
- Check if app is running: `pm2 logs`
- Verify port 5000 is listening: `lsof -i :5000`
- Check Nginx configuration

### MongoDB Connection Error
- Verify MONGODB_URI in environment
- Check network access (firewall)
- Verify database credentials
- Test connection: `mongosh "connection-string"`

### SSL Certificate Error
- Renew certificate: `sudo certbot renew`
- Force renewal: `sudo certbot renew --force-renewal`

### Out of Memory
- Check server resources: `free -h`
- Increase swap space if needed
- Scale up server size

### High Response Time
- Check database performance
- Add indexes to frequently queried fields
- Implement caching (Redis)
- Check network latency

---

## Security Checklist for Production

- [ ] HTTPS/SSL enabled
- [ ] Environment variables configured
- [ ] Strong JWT_SECRET (32+ characters)
- [ ] Database authentication enabled
- [ ] Firewall configured
- [ ] Rate limiting implemented
- [ ] CORS configured for specific origins
- [ ] Security headers added (helmet.js)
- [ ] Logging and monitoring enabled
- [ ] Regular backups scheduled
- [ ] Database encrypted
- [ ] API key authentication if needed

---

## Post-Deployment Testing

1. **Test Health Endpoint**
```bash
curl https://your-domain.com/health
```

2. **Test Registration**
```bash
curl -X POST https://your-domain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"pass123"}'
```

3. **Test Login**
```bash
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123"}'
```

4. **Use Postman Collection**
   - Update base URL to your domain
   - Test all endpoints

---

## Rollback Procedure

If something goes wrong:

**Docker**:
```bash
docker-compose down
# Fix issue
docker-compose up -d
```

**Heroku**:
```bash
heroku releases
heroku rollback v123  # Previous working version
```

**VPS/PM2**:
```bash
pm2 stop feedback-tracker
git revert HEAD
pm2 start src/server.js
```

---

## Auto-Scaling Setup

**For high traffic**, consider:
- Load balancer (HAProxy, Nginx)
- Multiple application instances
- Database replication
- Redis caching
- CDN for static content

Example with Kubernetes:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: feedback-tracker
spec:
  replicas: 3
  selector:
    matchLabels:
      app: feedback-tracker
  template:
    metadata:
      labels:
        app: feedback-tracker
    spec:
      containers:
      - name: api
        image: feedback-tracker:latest
        ports:
        - containerPort: 5000
        env:
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: uri
```

---

## Useful Deployment Commands

```bash
# Check system resources
top
free -h
df -h

# Check running services
systemctl status mongod
systemctl status nginx
pm2 list

# View logs in real-time
tail -f /var/log/nginx/access.log
pm2 logs

# Restart services
sudo systemctl restart nginx
pm2 restart feedback-tracker

# Check network
netstat -tuln | grep 5000
curl -v http://localhost:5000
```

---

Good luck with your deployment! 🚀

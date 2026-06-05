# Quick Start Guide

## Local Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start MongoDB
```bash
# macOS with Homebrew
brew services start mongodb-community

# Linux
sudo service mongod start

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your connection string
```

### 3. Start the Server
```bash
npm dev
```

Expected output:
```
✓ MongoDB Connected: localhost
✓ Feedback Tracker API started
✓ Server running on http://localhost:5000
✓ Environment: development
```

### 4. Test Health Endpoint
```bash
curl http://localhost:5000/health
```

## Testing with Postman

### Import Collection
1. Open Postman
2. Click **Import** → Select `postman_collection.json`
3. Click **Import**

### Test Workflow

**Step 1: Register User**
- Go to `Authentication → Register`
- Click **Send**
- Copy the `token` from response

**Step 2: Set Token for All Requests**
- In Postman, click the collection name
- Go to **Variables** tab
- Set `token` = your token from step 1
- Requests will automatically use `{{token}}`

**Step 3: Create Feedback**
- Go to `Feedback → Create Feedback`
- Click **Send**
- Response will contain feedback ID

**Step 4: Get All Feedback**
- Go to `Feedback → Get All Feedback`
- Click **Send**

**Step 5: Add Comment**
- Go to `Feedback → Add Comment`
- Replace `FEEDBACK_ID` with actual ID from step 3
- Click **Send**

## Docker Deployment

### Single Command Start
```bash
docker-compose up
```

This will:
- Start MongoDB on port 27017
- Start API on port 5000
- Connect both services

### Access
```
API: http://localhost:5000
MongoDB: localhost:27017
```

## Production Deployment (Heroku Example)

### Prerequisites
- Heroku account
- Heroku CLI installed
- MongoDB Atlas account (free tier)

### Deploy in 2 Minutes

```bash
# 1. Create Heroku app
heroku create my-feedback-tracker

# 2. Set environment variables
heroku config:set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/feedback-tracker
heroku config:set JWT_SECRET=your_production_secret_key
heroku config:set NODE_ENV=production

# 3. Deploy
git push heroku main

# 4. Check if running
heroku open
```

## API Flow Diagram

```
User Input
    ↓
[Registration/Login] → Generate JWT Token
    ↓
[Request with Token] → Authentication Middleware
    ↓
[Valid Token] → Authorization Check
    ↓
[Permission OK] → Controller Logic
    ↓
[Database Operation] → Error Handling
    ↓
[Response] → Client
```

## Key Endpoints

| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| POST | /api/auth/register | ❌ No |
| POST | /api/auth/login | ❌ No |
| GET | /api/auth/me | ✅ Yes |
| POST | /api/feedback | ✅ Yes |
| GET | /api/feedback | ✅ Yes |
| GET | /api/feedback/:id | ✅ Yes |
| PUT | /api/feedback/:id | ✅ Yes |
| DELETE | /api/feedback/:id | ✅ Yes |
| POST | /api/feedback/:id/comments | ✅ Yes |

## Common Issues & Solutions

### Issue: "MongoDB connection failed"
**Solution:**
- Check if MongoDB is running: `mongosh` (or `mongo`)
- If not: `brew services start mongodb-community` (macOS)
- Use MongoDB Atlas if local is not working

### Issue: "Invalid token" error
**Solution:**
- Register/login again to get new token
- Ensure token is in `Authorization: Bearer TOKEN` format
- Check if token has expired

### Issue: "Port 5000 already in use"
**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Issue: "Cannot POST /api/feedback"
**Solution:**
- Ensure you're sending `Authorization: Bearer TOKEN` header
- Check token format and expiration
- Verify token has valid userId and role

## Performance Tips

1. **Add indexes** to frequently queried fields
2. **Use pagination** for large datasets
3. **Cache** common queries if needed
4. **Monitor** database performance

## Security Checklist

Before production deployment:
- [ ] Change `JWT_SECRET` to strong random string
- [ ] Use MongoDB Atlas with authentication
- [ ] Enable HTTPS/SSL
- [ ] Set `NODE_ENV=production`
- [ ] Add rate limiting
- [ ] Configure CORS for specific domains
- [ ] Enable MongoDB backup
- [ ] Use environment variables for all secrets
- [ ] Implement request logging
- [ ] Monitor error logs regularly

## Next Steps

1. ✅ Understand API structure (this guide)
2. ✅ Test all endpoints locally
3. ✅ Deploy to production (Docker or Heroku)
4. ✅ Monitor and scale as needed
5. ✅ Add additional features (notifications, analytics, etc.)

## Support

For detailed API documentation, see [README.md](README.md)

For code examples and implementation details, check the respective files in `src/` directory.

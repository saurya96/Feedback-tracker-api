# Getting Started with Feedback Tracker

## 📖 Documentation Index

Choose the right guide based on your needs:

### 🚀 For Quick Setup (5 min)
→ Start with **[QUICK_START.md](QUICK_START.md)**
- Install dependencies
- Configure environment
- Start the server
- Test endpoints

### 📚 For Complete API Documentation
→ Read **[README.md](README.md)**
- Full API reference
- All endpoints explained
- Authentication details
- Error codes and responses
- Security information

### 🏗️ For Understanding Architecture
→ Review **[ARCHITECTURE.md](ARCHITECTURE.md)**
- System design diagrams
- Request/response flows
- Middleware chain
- Database schema
- Security implementation

### 🚢 For Deployment
→ Follow **[DEPLOYMENT.md](DEPLOYMENT.md)**
- Docker deployment
- Heroku setup
- AWS EC2 setup
- DigitalOcean
- Production checklist

### 🎓 For Viva/Interviews
→ Study **[VIVA_PREPARATION.md](VIVA_PREPARATION.md)**
- Expected questions & answers
- Key concepts explained
- Code walkthroughs
- Practice questions

### 📋 For Project Overview
→ Check **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)**
- What was built
- Technology stack
- Key features
- Quick reference

---

## ⚡ Quick Start (2 Commands)

```bash
# 1. Install and setup
npm install

# 2. Start server (requires MongoDB running)
npm dev
```

Visit `http://localhost:5000/health`

---

## 📁 Project Structure at a Glance

```
src/
├── config/           Database connection
├── controllers/      Business logic (auth, feedback)
├── middleware/       CORS, logging, auth, error handling
├── models/          Database schemas (User, Feedback)
├── routes/          API endpoints
├── utils/           Validation rules
└── server.js        Main application entry point
```

---

## 🔑 Key Files to Know

| File | Purpose |
|------|---------|
| `src/server.js` | Main app, starts server |
| `src/models/User.js` | User schema with password hashing |
| `src/models/Feedback.js` | Feedback schema |
| `src/middleware/auth.js` | JWT authentication |
| `src/controllers/authController.js` | Login/register logic |
| `src/controllers/feedbackController.js` | Feedback CRUD logic |
| `package.json` | Dependencies and scripts |
| `.env` | Environment variables (create from .env.example) |

---

## 🔐 Authentication Quick Reference

### Register
```
POST /api/auth/register
{
  "name": "John",
  "email": "john@example.com",
  "password": "pass123"
}
→ Returns JWT token
```

### Login
```
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "pass123"
}
→ Returns JWT token
```

### Use Token
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 📊 API Endpoints Quick Reference

### Feedback Operations
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/feedback` | ✅ |
| GET | `/api/feedback` | ✅ |
| GET | `/api/feedback/:id` | ✅ |
| PUT | `/api/feedback/:id` | ✅ |
| DELETE | `/api/feedback/:id` | ✅ |
| POST | `/api/feedback/:id/comments` | ✅ |

---

## 🧪 Testing

### With Postman
1. Import `postman_collection.json`
2. Register user → Copy token
3. Test all endpoints

### With Curl
```bash
# Health check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"pass123"}'
```

---

## 🐳 Deployment

### Easiest (Docker)
```bash
docker-compose up
```

### Cloud (Heroku)
```bash
heroku create my-app
heroku config:set MONGODB_URI="..."
git push heroku main
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for full options.

---

## ❓ Common Questions

**Q: Where do I configure the database?**
A: In `.env` file, set `MONGODB_URI`

**Q: How long is the token valid?**
A: 7 days by default, configurable via `JWT_EXPIRE` in `.env`

**Q: Can I use MongoDB Atlas instead of local?**
A: Yes, just set `MONGODB_URI` to your Atlas connection string

**Q: How do I test the APIs?**
A: Use Postman collection or curl commands

**Q: Is this ready for production?**
A: Yes, follow DEPLOYMENT.md and security checklist

---

## 🔍 Troubleshooting

### Server won't start
```bash
# Check MongoDB is running
mongosh

# Check environment variables
cat .env

# Check port availability
lsof -i :5000
```

### MongoDB connection error
```bash
# Verify connection string in .env
# Test: mongosh "connection-string"
```

### Token errors
- Re-login to get new token
- Ensure `Authorization: Bearer TOKEN` format
- Check token hasn't expired

---

## 📞 Need Help?

- **Quick Questions?** Check [QUICK_START.md](QUICK_START.md)
- **API Details?** Read [README.md](README.md)
- **How it Works?** Study [ARCHITECTURE.md](ARCHITECTURE.md)
- **Deployment Help?** Follow [DEPLOYMENT.md](DEPLOYMENT.md)
- **Interview Prep?** Use [VIVA_PREPARATION.md](VIVA_PREPARATION.md)

---

## ✨ What's Implemented

✅ JWT Authentication
✅ Password Hashing (bcryptjs)
✅ Middleware (logging, error handling, auth)
✅ MongoDB with Mongoose
✅ CRUD Operations
✅ Input Validation
✅ Error Handling
✅ Pagination & Filtering
✅ Comments System
✅ Authorization Checks
✅ Docker Configuration
✅ Postman Collection
✅ Comprehensive Documentation

---

## 🎯 Next Steps

1. **Read** → Choose appropriate documentation above
2. **Setup** → Follow QUICK_START.md
3. **Test** → Use Postman collection
4. **Understand** → Review ARCHITECTURE.md
5. **Deploy** → Follow DEPLOYMENT.md
6. **Prepare** → Study VIVA_PREPARATION.md

---

**Feedback Tracker - Ready for Production** ✅

*Last Updated: May 6, 2026*

# Feedback Tracker API

A comprehensive Node.js and Express-based feedback management system with JWT authentication, MongoDB integration, and complete CRUD operations.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Deployment](#deployment)
- [Testing](#testing)

## Features

✅ **User Authentication**
- JWT-based token authentication
- Secure password hashing with bcryptjs
- User registration and login
- Token expiration management

✅ **Middleware Implementation**
- Request logging middleware
- Global error handling middleware
- JWT authentication middleware
- Role-based authorization

✅ **Feedback Management**
- Create, Read, Update, Delete (CRUD) operations
- Category and priority filtering
- Status tracking (open, in-progress, resolved, closed)
- Comment functionality
- Rating system

✅ **Security Features**
- Password encryption
- JWT token validation
- Input validation with express-validator
- CORS enabled
- Role-based access control

✅ **Error Handling**
- Comprehensive error messages
- Validation error responses
- Database error handling
- Try-catch blocks throughout

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- Postman (for API testing)

## Installation

### 1. Clone and Setup

```bash
cd "Feedback Tracker"
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/feedback-tracker
JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3. Start MongoDB

**Using Local MongoDB:**
```bash
mongod
```

**Using MongoDB Atlas:**
Update `MONGODB_URI` in `.env` with your Atlas connection string.

### 4. Start the Server

```bash
npm dev    # Development with nodemon
npm start  # Production
```

Server will run on `http://localhost:5000`

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/feedback-tracker |
| JWT_SECRET | JWT signing secret | (required) |
| JWT_EXPIRE | Token expiration time | 7d |
| NODE_ENV | Environment mode | development |

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: { token, user }
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: { token, user }
```

#### Get Current User
```
GET /auth/me
Authorization: Bearer TOKEN
```

### Feedback Endpoints

#### Create Feedback
```
POST /feedback
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Feedback Title",
  "description": "Detailed feedback description",
  "category": "feature|bug|improvement|other",
  "priority": "low|medium|high",
  "rating": 1-5
}
```

#### Get All Feedback
```
GET /feedback?page=1&limit=10&status=open&category=bug&priority=high
Authorization: Bearer TOKEN

Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 10)
- status: Filter by status
- category: Filter by category
- priority: Filter by priority
```

#### Get Feedback by ID
```
GET /feedback/:id
Authorization: Bearer TOKEN
```

#### Get User's Feedback
```
GET /feedback/my-feedback
Authorization: Bearer TOKEN
```

#### Update Feedback
```
PUT /feedback/:id
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "in-progress",
  "priority": "high"
}

Note: Only feedback creator or admin can update
```

#### Add Comment
```
POST /feedback/:id/comments
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "text": "Comment text"
}
```

#### Delete Feedback
```
DELETE /feedback/:id
Authorization: Bearer TOKEN

Note: Only feedback creator or admin can delete
```

## Authentication

### JWT Token Usage

1. **Register/Login** to get a token
2. **Include token** in all protected endpoints:
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### Token Structure
```javascript
{
  userId: "user_id",
  role: "user|admin",
  iat: 1234567890,
  exp: 1234567890
}
```

### Token Expiration
- Default: 7 days
- Configure in `.env` with `JWT_EXPIRE`

## Error Handling

### Error Response Format
```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Errors

| Status | Error | Solution |
|--------|-------|----------|
| 400 | Bad Request | Check input validation |
| 401 | Unauthorized | Provide valid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Check resource ID |
| 500 | Server Error | Check server logs |

### Implemented Error Handling

- ✅ Mongoose validation errors
- ✅ Duplicate key errors
- ✅ JWT validation errors
- ✅ Token expiration handling
- ✅ Try-catch blocks in all controllers
- ✅ Custom error messages
- ✅ Input validation with express-validator

## Deployment

### Option 1: Docker Deployment

```bash
# Build Docker image
docker build -t feedback-tracker .

# Run with docker-compose
docker-compose up

# Access at http://localhost:5000
```

### Option 2: Heroku Deployment

```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set PORT=5000
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set JWT_SECRET=your_secret_key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

### Option 3: Manual Deployment (VPS/Server)

1. **SSH into server**
```bash
ssh user@server-ip
```

2. **Setup Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install MongoDB**
```bash
sudo apt-get install -y mongodb
```

4. **Clone and Setup**
```bash
git clone your-repo-url
cd feedback-tracker
npm install
```

5. **Configure environment**
```bash
cp .env.example .env
# Edit .env with production values
```

6. **Install PM2 (Process Manager)**
```bash
npm install -g pm2
pm2 start src/server.js --name "feedback-tracker"
pm2 startup
pm2 save
```

7. **Setup Nginx Reverse Proxy**
```bash
sudo apt-get install nginx
# Configure nginx to proxy to localhost:5000
```

8. **Enable SSL with Let's Encrypt**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

## Testing

### Using Postman

1. **Import Collection**
   - Open Postman
   - Click "Import"
   - Select `postman_collection.json`

2. **Test Workflow**
   - Register a new user
   - Copy the returned token
   - Set `Authorization` header with token
   - Test feedback endpoints

3. **Test Cases**
   - ✅ User registration with valid/invalid data
   - ✅ Login with correct/incorrect credentials
   - ✅ Create feedback with complete data
   - ✅ Get feedback with filters
   - ✅ Update own feedback
   - ✅ Add comments
   - ✅ Authorization checks

### API Health Check
```bash
curl http://localhost:5000/health
```

Expected Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-05-06T10:00:00.000Z"
}
```

## Project Structure

```
feedback-tracker/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── feedbackController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── logging.js
│   ├── models/
│   │   ├── User.js
│   │   └── Feedback.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── feedbackRoutes.js
│   ├── utils/
│   │   └── validators.js
│   └── server.js
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── Procfile
├── package.json
├── postman_collection.json
└── README.md
```

## Key Implementation Details

### Authentication Flow
1. User registers/logs in
2. Server generates JWT token
3. Token stored in client (usually localStorage)
4. Token sent in `Authorization: Bearer TOKEN` header
5. Middleware verifies token before processing request

### Error Handling Flow
1. Input validation in routes
2. Try-catch in controllers
3. Mongoose schema validation
4. Global error handler middleware catches all errors
5. Formatted error response sent to client

### Middleware Stack
1. CORS middleware
2. JSON parser
3. URL encoder
4. Request logger
5. Route handlers (with auth middleware)
6. Global error handler

## Security Practices

- ✅ Password hashing with bcryptjs (salt rounds: 10)
- ✅ JWT token validation
- ✅ CORS configuration
- ✅ Input validation and sanitization
- ✅ Role-based access control
- ✅ Environment variable protection
- ✅ SQL/NoSQL injection prevention
- ✅ XSS protection via JSON parsing

## Troubleshooting

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify network access (for Atlas)

**JWT Token Errors**
- Token might be expired (register/login again)
- Ensure correct `Authorization` header format
- Check `JWT_SECRET` matches in `.env`

**CORS Errors**
- CORS is enabled for all origins by default
- Configure origin restrictions in `server.js` if needed

**Port Already in Use**
- Change `PORT` in `.env`
- Or kill existing process: `lsof -i :5000`

## License

ISC

## Author

Created for Feedback Tracker Project

---

**Ready to explain:**
- ✅ Complete API flow and authentication system
- ✅ Middleware implementation and error handling
- ✅ Database schema and relationships
- ✅ Deployment process and configuration
- ✅ Security measures and best practices

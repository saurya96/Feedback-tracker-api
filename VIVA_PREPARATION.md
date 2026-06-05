# Viva Preparation Guide

## Expected Questions & Answers

### 1. Project Overview

**Q: What is the Feedback Tracker project?**

A: It's a complete REST API built with Node.js and Express that allows users to:
- Register and authenticate using JWT tokens
- Submit, track, and manage feedback
- Organize feedback by category, priority, and status
- Add comments to feedback items
- View and filter feedback with pagination

**Q: Why did you build this project?**

A: To demonstrate:
- Full-stack API development skills
- JWT authentication implementation
- Middleware and error handling
- Database integration (MongoDB)
- Production-ready deployment practices

---

### 2. Technology Stack

**Q: Why did you choose Node.js and Express?**

A: 
- Node.js: Non-blocking I/O, JavaScript full-stack capability
- Express: Minimal, flexible, middleware-based routing
- Perfect for building scalable REST APIs

**Q: Why MongoDB instead of relational databases?**

A:
- Schema flexibility (feedback can have optional fields)
- Document-based model matches our data structure
- Easy to scale horizontally
- Built-in support for arrays (comments)
- Perfect for rapid development

**Q: What are the key dependencies?**

A:
- **mongoose**: MongoDB ODM for schema validation and relationships
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Password hashing for security
- **express-validator**: Input validation
- **cors**: Cross-origin requests support

---

### 3. Authentication & Security

**Q: How does JWT authentication work in your project?**

A:
1. User registers with email/password
2. Password is hashed using bcryptjs (10 salt rounds)
3. User data saved to MongoDB
4. JWT token generated with userId and role
5. Client stores token and sends with every request
6. Middleware verifies token signature and expiration
7. User claims extracted from token payload

**Q: Where is the JWT token stored?**

A:
- Payload: `{userId, role, iat, exp}`
- Expiration: 7 days (configurable)
- Secret: Stored in environment variable
- Verification: Done on every protected request

**Q: How do you compare passwords during login?**

A:
- During registration: Hash with bcryptjs before saving
- During login:
  1. Find user by email
  2. Use bcryptjs.compare() to check if provided password matches stored hash
  3. Returns true/false, never stores plain password

**Q: What security features are implemented?**

A:
- Password hashing (bcryptjs)
- JWT token validation
- Input validation (express-validator)
- Authorization checks (role-based)
- CORS enabled
- Environment variables for secrets
- Error messages don't leak sensitive info

**Q: How do you prevent SQL injection?**

A:
- Using MongoDB (not SQL)
- Mongoose parameterized queries (no string concatenation)
- Input validation before database operations
- Schema validation at model level

---

### 4. API Endpoints & CRUD

**Q: What are the main API endpoints?**

A:
```
Authentication:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

Feedback:
- POST /api/feedback (create)
- GET /api/feedback (read all with filters)
- GET /api/feedback/:id (read one)
- GET /api/feedback/my-feedback (user's feedback)
- PUT /api/feedback/:id (update)
- DELETE /api/feedback/:id (delete)
- POST /api/feedback/:id/comments (add comment)
```

**Q: How is pagination implemented?**

A:
- Query parameters: `page` and `limit`
- Calculate skip: `(page - 1) * limit`
- Database query: `.skip(skip).limit(limit)`
- Response includes: `total`, `pages`, `count`
- Improves performance for large datasets

**Q: How do you handle authorization for feedback?**

A:
- Only creator or admin can update/delete
- Check: `feedback.submittedBy.toString() === userId`
- Return 403 Forbidden if not authorized
- Prevents unauthorized modifications

**Q: What filtering is available?**

A:
- Status: open, in-progress, resolved, closed
- Category: bug, feature, improvement, other
- Priority: low, medium, high
- Combination filters supported

---

### 5. Middleware & Error Handling

**Q: What middleware is implemented?**

A:
1. **CORS**: Allow cross-origin requests
2. **JSON Parser**: Parse JSON request bodies
3. **URL Encoder**: Parse URL-encoded data
4. **Logger**: Log all requests with timestamp/method/path
5. **Authentication**: Verify JWT tokens
6. **Error Handler**: Catch and format all errors

**Q: How does error handling work?**

A:
1. Input validation in routes (express-validator)
2. Try-catch in controllers
3. Mongoose schema validation
4. Custom error messages
5. Global error handler middleware catches all
6. Returns formatted JSON response

**Q: What error codes are implemented?**

A:
- 400: Bad Request (validation errors)
- 401: Unauthorized (missing/invalid token)
- 403: Forbidden (insufficient permissions)
- 404: Not Found (resource doesn't exist)
- 500: Server Error

**Q: Can you show an error response example?**

A:
```json
{
  "success": false,
  "message": "Please provide a valid email",
  "errors": [
    {
      "field": "email",
      "msg": "Invalid email format"
    }
  ]
}
```

**Q: How do you log requests?**

A:
- Timestamp, method, path, IP address in logs
- Response status codes logged
- Helps with debugging and monitoring
- Console output shows request flow

---

### 6. Database & Models

**Q: Describe the User model schema.**

A:
```javascript
{
  name: String (required, min 3 chars),
  email: String (required, unique),
  password: String (hashed, required),
  role: String (user|admin, default: user),
  isActive: Boolean (default: true),
  timestamps: {createdAt, updatedAt}
}
```

**Q: Describe the Feedback model schema.**

A:
```javascript
{
  title: String (required, 5-100 chars),
  description: String (required, 10-1000 chars),
  category: String (bug|feature|improvement|other),
  status: String (open|in-progress|resolved|closed),
  priority: String (low|medium|high),
  rating: Number (1-5),
  submittedBy: ObjectId (User reference),
  assignedTo: ObjectId (optional, User reference),
  comments: [{userId, text, createdAt}],
  timestamps: {createdAt, updatedAt}
}
```

**Q: How are relationships handled?**

A:
- MongoDB references (ObjectId)
- Mongoose `.populate()` to get full objects
- Foreign key relationships
- Example: feedback.submittedBy populated with user data

**Q: What indexes are created?**

A:
- submittedBy + createdAt: Fast user feedback queries
- status + priority: Fast filtering queries
- Improves query performance

---

### 7. Deployment

**Q: How do you deploy this application?**

A:
**Option 1 - Docker:**
```bash
docker-compose up
# Starts both MongoDB and API
```

**Option 2 - Heroku:**
```bash
heroku create app-name
heroku config:set MONGODB_URI=...
git push heroku main
```

**Option 3 - VPS/Manual:**
- Install Node.js and MongoDB
- Clone repository
- Set environment variables
- Use PM2 as process manager
- Setup Nginx reverse proxy
- Enable SSL with Let's Encrypt

**Q: What environment variables are needed?**

A:
```
PORT - Server port (default: 5000)
MONGODB_URI - Database connection string
JWT_SECRET - Secret for token signing
JWT_EXPIRE - Token expiration (default: 7d)
NODE_ENV - Environment (development|production)
```

**Q: How do you ensure secure deployment?**

A:
- Never commit `.env` to git
- Use strong JWT_SECRET
- Enable HTTPS/SSL
- Set NODE_ENV=production
- Use MongoDB Atlas with authentication
- Configure firewall rules
- Monitor logs regularly

---

### 8. Testing

**Q: How do you test the APIs?**

A:
- Use Postman collection (provided)
- Test workflow:
  1. Register user
  2. Copy token
  3. Test endpoints with token
  4. Verify responses

**Q: What test cases are covered?**

A:
- User registration (valid/invalid data)
- User login (correct/incorrect credentials)
- Create feedback (complete flow)
- Get feedback (with filters)
- Update feedback (authorization check)
- Delete feedback (authorization check)
- Add comments
- Invalid tokens
- Missing required fields

**Q: How would you do load testing?**

A:
- Use tools like Apache JMeter or Artillery
- Simulate multiple concurrent users
- Monitor response times
- Check server stability
- Identify bottlenecks

---

### 9. Code Quality & Best Practices

**Q: What coding best practices did you follow?**

A:
- Separated concerns (controllers, models, middleware)
- DRY principle (Don't Repeat Yourself)
- Error handling at every level
- Input validation
- Meaningful variable names
- Comments for complex logic
- Consistent code style

**Q: How is the project structured?**

A:
```
src/
├── config/ (database config)
├── controllers/ (business logic)
├── models/ (database schemas)
├── middleware/ (auth, logging, error handling)
├── routes/ (API endpoints)
├── utils/ (validators, helpers)
└── server.js (main entry point)
```

**Q: Why separation of concerns?**

A:
- Easier to test each component
- Easier to maintain and modify
- Reusable components
- Clear responsibility for each file

---

### 10. Performance & Scalability

**Q: How would you scale this application?**

A:
1. Load balancer (Nginx, HAProxy)
2. Multiple app instances
3. Database replication
4. Caching (Redis)
5. CDN for static assets
6. Horizontal scaling with Docker/Kubernetes

**Q: How to improve performance?**

A:
- Add Redis caching
- Implement rate limiting
- Optimize database queries
- Add indexes to frequently queried fields
- Use pagination
- Compress responses
- Monitor and profile

**Q: What's your database optimization strategy?**

A:
- Proper indexing
- Efficient queries
- Connection pooling (Mongoose)
- Pagination for large datasets
- Archive old data if needed

---

### 11. Additional Features

**Q: What features would you add next?**

A:
1. Email notifications
2. Real-time updates (WebSockets)
3. File attachments
4. Analytics dashboard
5. Advanced search
6. User roles and permissions
7. Audit logging
8. API versioning

**Q: How would you add email notifications?**

A:
- Use nodemailer or SendGrid
- Send email on:
  - Feedback submission
  - Status changes
  - New comments
  - Feedback assignment
- Queue jobs with Bull/RabbitMQ if high volume

---

### 12. Troubleshooting

**Q: What would you do if the API is slow?**

A:
1. Check database queries (use `.explain()`)
2. Add missing indexes
3. Check network latency
4. Monitor server resources (CPU, memory)
5. Implement caching
6. Check for N+1 queries

**Q: How to handle database downtime?**

A:
1. Implement connection retries
2. Health check endpoint
3. Error messages to client
4. Graceful degradation
5. Backup/restore strategy

**Q: What if MongoDB connection fails?**

A:
- Verify connection string
- Check network connectivity
- Ensure MongoDB is running
- Check firewall rules
- Verify credentials (for Atlas)

---

## Quick Concept Overview

### Authentication Flow
```
Register → Hash Password → Save User → Generate JWT → Send Token
                ↓
Login → Find User → Compare Password → Generate JWT → Send Token
                ↓
Request → Extract Token → Verify Signature → Check Expiration → Execute
```

### Request Processing
```
Request → CORS → Parser → Logger → Auth Middleware → Route → Controller
                                                            ↓
                                                    Database Operation
                                                            ↓
                                                      Error Handler
                                                            ↓
                                                      Response
```

### Key Concepts to Understand

1. **JWT**: Stateless authentication, token-based, no session storage
2. **Middleware**: Functions that process requests before reaching controller
3. **MongoDB**: Document database, schema-less, but we add schema with Mongoose
4. **Hashing**: One-way encryption (bcryptjs), can't be reversed
5. **Mongoose**: ODM (Object Document Mapper) for MongoDB
6. **CORS**: Cross-Origin Resource Sharing for API access from different domains
7. **REST**: Representational State Transfer (GET, POST, PUT, DELETE)
8. **Error Handling**: Try-catch, validation, error middleware
9. **Pagination**: Divide large result sets into pages
10. **Authorization**: Check if user has permission to perform action

---

## Sample Code Walkthrough

### 1. Password Hashing During Registration
```javascript
// In authController.js
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

### 2. Password Comparison During Login
```javascript
// In authController.js
const isPasswordValid = await user.matchPassword(password);
// Uses bcrypt.compare() internally
// Returns true/false without exposing hash
```

### 3. JWT Token Generation
```javascript
const token = jwt.sign(
  { userId, role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
```

### 4. Token Verification Middleware
```javascript
// In middleware/auth.js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // Now available in controllers
```

### 5. Authorization Check
```javascript
// In feedbackController.js
if (feedback.submittedBy.toString() !== req.user.userId) {
  return res.status(403).json({
    success: false,
    message: 'Not authorized to update'
  });
}
```

---

## Final Tips for Viva

1. **Understand the flow**: Be able to explain from request to response
2. **Know your code**: Be ready to show and explain any file
3. **Practice explanations**: Practice explaining concepts clearly
4. **Know alternatives**: Be aware of other approaches and why you chose yours
5. **Speak confidently**: Even if you don't remember details, explain the concept
6. **Ask clarification**: If question is unclear, ask for clarification
7. **Show projects**: Be ready to run the API and test endpoints
8. **Discuss improvements**: Talk about what you'd add next
9. **Know deployment**: Be able to explain deployment process
10. **Security mindset**: Always think about security implications

---

## Practice Questions to Self-Ask

- [ ] Can I explain the complete authentication flow?
- [ ] Do I understand JWT structure and verification?
- [ ] Can I explain middleware and error handling?
- [ ] Do I know database schema and relationships?
- [ ] Can I explain CRUD operations and filtering?
- [ ] Do I understand pagination implementation?
- [ ] Can I explain authorization checks?
- [ ] Do I know deployment options and steps?
- [ ] Can I troubleshoot common issues?
- [ ] Do I understand scalability and performance improvements?

Good luck with your viva! 🎓

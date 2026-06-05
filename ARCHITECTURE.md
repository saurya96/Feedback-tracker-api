# API Architecture & Implementation Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT (Postman/Frontend)                 │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP Request
                      ↓
┌─────────────────────────────────────────────────────────────┐
│                    Express Server                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Middleware Stack                                     │   │
│  │ 1. CORS                                              │   │
│  │ 2. JSON Parser                                       │   │
│  │ 3. URL Encoder                                       │   │
│  │ 4. Request Logger                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                      ↓                                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Routes                                               │   │
│  │ • /api/auth/* (authentication routes)                │   │
│  │ • /api/feedback/* (feedback routes)                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                      ↓                                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Authentication Middleware                            │   │
│  │ • Validate JWT Token                                 │   │
│  │ • Extract User Info                                  │   │
│  │ • Check Authorization                                │   │
│  └──────────────────────────────────────────────────────┘   │
│                      ↓                                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Controllers (Business Logic)                         │   │
│  │ • authController.js                                  │   │
│  │ • feedbackController.js                              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────────┐
│                    MongoDB Database                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Collections                                          │   │
│  │ • users                                              │   │
│  │ • feedbacks                                          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Request/Response Flow

### Authentication Flow

```
1. User Registration
   POST /api/auth/register
   {name, email, password}
          ↓
   [Validate Input]
          ↓
   [Check if email exists]
          ↓
   [Hash Password with bcryptjs]
          ↓
   [Save User to MongoDB]
          ↓
   [Generate JWT Token]
          ↓
   Response: {token, user}

2. User Login
   POST /api/auth/login
   {email, password}
          ↓
   [Validate Input]
          ↓
   [Find User by Email]
          ↓
   [Compare Password with bcrypt]
          ↓
   [Generate JWT Token]
          ↓
   Response: {token, user}

3. Verify Token
   GET /api/auth/me
   Header: Authorization: Bearer TOKEN
          ↓
   [Extract Token]
          ↓
   [Verify Token Signature]
          ↓
   [Check Expiration]
          ↓
   [Get User from Database]
          ↓
   Response: {user}
```

### Feedback CRUD Flow

```
Create Feedback
   POST /api/feedback
   {title, description, category, priority, rating}
          ↓
   [Authenticate User]
          ↓
   [Validate Input]
          ↓
   [Create Feedback Document]
          ↓
   [Save to MongoDB]
          ↓
   [Populate User Reference]
          ↓
   Response: {feedback}

Get All Feedback
   GET /api/feedback?page=1&limit=10&status=open
          ↓
   [Authenticate User]
          ↓
   [Build Filters]
          ↓
   [Query MongoDB with Pagination]
          ↓
   [Populate References]
          ↓
   Response: {feedback[], total, pages}

Get Single Feedback
   GET /api/feedback/:id
          ↓
   [Authenticate User]
          ↓
   [Find by ID in MongoDB]
          ↓
   [Populate All References]
          ↓
   Response: {feedback}

Update Feedback
   PUT /api/feedback/:id
   {title, description, status, priority}
          ↓
   [Authenticate User]
          ↓
   [Check Ownership/Authorization]
          ↓
   [Validate Input]
          ↓
   [Update Document]
          ↓
   Response: {feedback}

Delete Feedback
   DELETE /api/feedback/:id
          ↓
   [Authenticate User]
          ↓
   [Check Ownership/Authorization]
          ↓
   [Delete Document]
          ↓
   Response: {success}

Add Comment
   POST /api/feedback/:id/comments
   {text}
          ↓
   [Authenticate User]
          ↓
   [Find Feedback]
          ↓
   [Add Comment to Array]
          ↓
   [Save Document]
          ↓
   Response: {feedback}
```

## Middleware Chain

### 1. CORS Middleware
```javascript
Allows cross-origin requests
- Origin: * (allow all by default)
- Methods: GET, POST, PUT, DELETE
- Headers: Content-Type, Authorization
```

### 2. Body Parser
```javascript
Parses JSON and URL-encoded request bodies
```

### 3. Logger Middleware
```javascript
Logs each request:
- Timestamp
- Method (GET, POST, etc.)
- Path
- IP Address
- Response Status Code
```

### 4. Authentication Middleware
```javascript
For protected routes:
- Extract token from Authorization header
- Verify JWT signature
- Check token expiration
- Attach user data to request
- Pass to next middleware or controller
```

### 5. Error Handler Middleware
```javascript
Catches all errors:
- Validation errors → 400
- Authentication errors → 401
- Authorization errors → 403
- Not found errors → 404
- Server errors → 500
```

## Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  name: String (required, min: 3),
  email: String (required, unique),
  password: String (hashed, required),
  role: String (user|admin, default: user),
  isActive: Boolean (default: true),
  timestamps: {createdAt, updatedAt}
}
```

### Feedback Model
```javascript
{
  _id: ObjectId,
  title: String (required, 5-100 chars),
  description: String (required, 10-1000 chars),
  category: String (bug|feature|improvement|other),
  status: String (open|in-progress|resolved|closed),
  priority: String (low|medium|high),
  rating: Number (1-5),
  submittedBy: ObjectId (User reference, required),
  assignedTo: ObjectId (User reference, optional),
  comments: [{
    userId: ObjectId (User reference),
    text: String,
    createdAt: Date
  }],
  timestamps: {createdAt, updatedAt}
}
```

## JWT Token Structure

```javascript
Header: {
  alg: "HS256",
  typ: "JWT"
}

Payload: {
  userId: "507f1f77bcf86cd799439011",
  role: "user",
  iat: 1683360000,
  exp: 1684000000
}

Signature: HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  JWT_SECRET
)

Complete Token:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJ1c2VySWQiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJyb2xlIjoidXNlciIsImlhdCI6MTY4MzM2MDAwMCwiZXhwIjoxNjg0MDAwMDAwfQ.
TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ
```

## Error Handling Strategy

### 1. Input Validation
```javascript
// express-validator checks:
- Field presence
- Type checking
- Length constraints
- Format validation (email, etc.)
- Custom validations

// Returns: 400 Bad Request
{
  success: false,
  errors: [
    {field: 'email', msg: 'Invalid email'}
  ]
}
```

### 2. Authentication/Authorization
```javascript
// Returns: 401 Unauthorized
{
  success: false,
  message: 'No token provided'
}

// Returns: 403 Forbidden
{
  success: false,
  message: 'Insufficient permissions'
}
```

### 3. Database Errors
```javascript
// Mongoose Validation Error → 400
// Duplicate Key Error → 400
// Cast Error → 400
// Not Found → 404

// Returns: 400/404
{
  success: false,
  message: 'Resource not found'
}
```

### 4. Server Errors
```javascript
// Unhandled exceptions caught by error middleware
// Returns: 500 Internal Server Error
{
  success: false,
  message: 'Internal Server Error'
}
```

## Security Implementation

### Password Security
```javascript
// Before saving:
1. Generate salt (rounds: 10)
2. Hash password with salt
3. Store hashed password (not plain text)

// During login:
1. Retrieve user from database
2. Compare plain password with hash
3. Hash algorithm: bcryptjs
```

### JWT Security
```javascript
// Token Validation:
1. Extract from Authorization header
2. Verify signature with JWT_SECRET
3. Check token expiration
4. Extract user claims

// Token Storage:
- Keep JWT_SECRET in environment variable
- Change secret in production
- Implement token rotation if needed
```

### Input Security
```javascript
// Validation:
1. Type checking
2. Length constraints
3. Format validation
4. Sanitization

// Prevention:
- NoSQL injection: parameterized queries (Mongoose)
- XSS: JSON parsing (automatic with express.json())
- CSRF: Token-based auth
```

## Performance Considerations

### Database Indexing
```javascript
// Indexes defined in models:
- submittedBy: 1, createdAt: -1
- status: 1, priority: 1

// Benefits:
- Faster queries on frequently filtered fields
- Reduce database load
- Improve response times
```

### Pagination
```javascript
// Implemented for:
- GET /api/feedback

// Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 10)

// Benefits:
- Reduce payload size
- Faster response
- Better user experience
```

### Connection Pooling
```javascript
// Mongoose automatically:
- Reuses connections
- Manages connection pool
- Closes idle connections
- Handles reconnection
```

## Deployment Considerations

### Environment Configuration
```
Development:
- NODE_ENV=development
- Console logging enabled
- CORS: allow all origins

Production:
- NODE_ENV=production
- Limit logging
- CORS: specific origins only
- Error details hidden
```

### Monitoring
```
- Request logging (timestamp, method, path, status)
- Error logging (error messages, stack traces)
- Database connection status
- Server health checks (/health endpoint)
```

### Scalability
```
- Stateless application (can run multiple instances)
- Database handles persistence
- Load balancer distributes traffic
- Horizontal scaling possible
```

## Testing Strategy

### Unit Tests (Optional)
```javascript
- Test individual functions
- Mock database
- Test error handling
```

### Integration Tests (With Postman)
```javascript
- Test API endpoints
- Verify authentication flow
- Check error responses
- Validate data transformations
```

### Load Testing (Optional)
```javascript
- Test with multiple concurrent requests
- Monitor response times
- Check for memory leaks
- Identify bottlenecks
```

## Future Enhancement Possibilities

1. **Advanced Features**
   - Email notifications
   - Real-time updates (WebSockets)
   - File uploads
   - Analytics dashboard

2. **Security**
   - Rate limiting
   - API key authentication
   - 2FA (Two-factor authentication)
   - OAuth/Social login

3. **Performance**
   - Redis caching
   - GraphQL API
   - API versioning
   - Response compression

4. **Operations**
   - Automated testing
   - CI/CD pipeline
   - Monitoring and alerting
   - Database replication

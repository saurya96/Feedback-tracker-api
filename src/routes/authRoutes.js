const express = require('express');
const {
  validateRegister,
  validateLogin,
} = require('../utils/validators');
const { register, login, getCurrentUser } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);

// Protected routes
router.get('/me', authenticate, getCurrentUser);

module.exports = router;

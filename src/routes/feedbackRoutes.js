const express = require('express');
const {
  createFeedback,
  getAllFeedback,
  getFeedbackById,
  updateFeedback,
  deleteFeedback,
  addComment,
  getUserFeedback,
} = require('../controllers/feedbackController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  validateCreateFeedback,
  validateUpdateFeedback,
  validateComment,
  validateIdParam,
} = require('../utils/validators');

const router = express.Router();

// All feedback routes require authentication
router.use(authenticate);

// Public feedback routes
router.post('/', validateCreateFeedback, createFeedback);
router.get('/', getAllFeedback);
router.get('/my-feedback', getUserFeedback);
router.get('/:id', validateIdParam, getFeedbackById);
router.post('/:id/comments', validateIdParam, validateComment, addComment);

// Protected feedback routes
router.put('/:id', validateIdParam, validateUpdateFeedback, updateFeedback);
router.delete('/:id', validateIdParam, deleteFeedback);

module.exports = router;

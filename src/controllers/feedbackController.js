const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Create feedback
const createFeedback = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, category, priority, rating } = req.body;

    const feedback = new Feedback({
      title,
      description,
      category,
      priority,
      rating,
      submittedBy: req.user.userId,
    });

    await feedback.save();
    await feedback.populate('submittedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Feedback created successfully',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// Get all feedback
const getAllFeedback = async (req, res, next) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    const skip = (page - 1) * limit;

    const feedback = await Feedback.find(filter)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: feedback.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// Get feedback by ID
const getFeedbackById = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('comments.userId', 'name email');

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found',
      });
    }

    res.status(200).json({
      success: true,
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// Update feedback
const updateFeedback = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    let feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found',
      });
    }

    // Check if user is author or admin
    if (feedback.submittedBy.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this feedback',
      });
    }

    // Update fields
    const { title, description, category, status, priority, assignedTo, rating } = req.body;
    
    if (title) feedback.title = title;
    if (description) feedback.description = description;
    if (category) feedback.category = category;
    if (status) feedback.status = status;
    if (priority) feedback.priority = priority;
    if (assignedTo) feedback.assignedTo = assignedTo;
    if (rating) feedback.rating = rating;

    await feedback.save();
    await feedback.populate('submittedBy', 'name email');
    await feedback.populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      message: 'Feedback updated successfully',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// Delete feedback
const deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found',
      });
    }

    // Check if user is author or admin
    if (feedback.submittedBy.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this feedback',
      });
    }

    await Feedback.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Add comment to feedback
const addComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { text } = req.body;
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found',
      });
    }

    feedback.comments.push({
      userId: req.user.userId,
      text,
    });

    await feedback.save();
    await feedback.populate('comments.userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// Get user's feedback
const getUserFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ submittedBy: req.user.userId })
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createFeedback,
  getAllFeedback,
  getFeedbackById,
  updateFeedback,
  deleteFeedback,
  addComment,
  getUserFeedback,
};

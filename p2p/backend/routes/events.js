const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/events
// @desc    Get all events for logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const events = await Event.find({ userId: req.userId }).sort({ startTime: 1 });
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/events
// @desc    Create a new event
// @access  Private
router.post('/', [authMiddleware, [
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required')
]], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, startTime, endTime } = req.body;

    // Validate that endTime is after startTime
    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    // Create new event
    const event = new Event({
      title,
      startTime,
      endTime,
      userId: req.userId,
      status: 'BUSY'
    });

    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/events/:id
// @desc    Update an event
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, startTime, endTime, status } = req.body;

    // Find event
    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user owns this event
    if (event.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Don't allow updating if swap is pending
    if (event.status === 'SWAP_PENDING') {
      return res.status(400).json({ message: 'Cannot update event with pending swap' });
    }

    // Update fields
    if (title) event.title = title;
    if (startTime) event.startTime = startTime;
    if (endTime) event.endTime = endTime;
    if (status) event.status = status;

    // Validate that endTime is after startTime
    if (new Date(event.endTime) <= new Date(event.startTime)) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    await event.save();
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete an event
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Find event
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user owns this event
    if (event.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Don't allow deleting if swap is pending
    if (event.status === 'SWAP_PENDING') {
      return res.status(400).json({ message: 'Cannot delete event with pending swap' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

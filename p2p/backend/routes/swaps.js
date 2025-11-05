const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/swappable-slots
// @desc    Get all swappable slots from other users
// @access  Private
router.get('/swappable-slots', authMiddleware, async (req, res) => {
  try {
    // Find all swappable events that don't belong to the current user
    const swappableSlots = await Event.find({
      status: 'SWAPPABLE',
      userId: { $ne: req.userId }
    })
    .populate('userId', 'name email')
    .sort({ startTime: 1 });

    res.json(swappableSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/swap-request
// @desc    Create a swap request
// @access  Private
router.post('/swap-request', [authMiddleware, [
  body('mySlotId').notEmpty().withMessage('Your slot ID is required'),
  body('theirSlotId').notEmpty().withMessage('Their slot ID is required')
]], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { mySlotId, theirSlotId } = req.body;

    // Verify both slots exist
    const mySlot = await Event.findById(mySlotId);
    const theirSlot = await Event.findById(theirSlotId);

    if (!mySlot || !theirSlot) {
      return res.status(404).json({ message: 'One or both slots not found' });
    }

    // Verify ownership
    if (mySlot.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'You do not own the offered slot' });
    }

    if (theirSlot.userId.toString() === req.userId) {
      return res.status(400).json({ message: 'Cannot swap with your own slot' });
    }

    // Verify both slots are swappable
    if (mySlot.status !== 'SWAPPABLE') {
      return res.status(400).json({ message: 'Your slot is not swappable' });
    }

    if (theirSlot.status !== 'SWAPPABLE') {
      return res.status(400).json({ message: 'The requested slot is no longer swappable' });
    }

    // Create swap request
    const swapRequest = new SwapRequest({
      requesterId: req.userId,
      requesterSlotId: mySlotId,
      targetUserId: theirSlot.userId,
      targetSlotId: theirSlotId,
      status: 'PENDING'
    });

    await swapRequest.save();

    // Update both slots to SWAP_PENDING
    mySlot.status = 'SWAP_PENDING';
    theirSlot.status = 'SWAP_PENDING';
    await mySlot.save();
    await theirSlot.save();

    // Populate the swap request with full details
    await swapRequest.populate([
      { path: 'requesterId', select: 'name email' },
      { path: 'requesterSlotId' },
      { path: 'targetUserId', select: 'name email' },
      { path: 'targetSlotId' }
    ]);

    res.status(201).json(swapRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/swap-response/:requestId
// @desc    Accept or reject a swap request
// @access  Private
router.post('/swap-response/:requestId', [authMiddleware, [
  body('accept').isBoolean().withMessage('Accept must be a boolean')
]], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { accept } = req.body;

    // Find swap request
    const swapRequest = await SwapRequest.findById(req.params.requestId);
    if (!swapRequest) {
      return res.status(404).json({ message: 'Swap request not found' });
    }

    // Verify user is the target of the request
    if (swapRequest.targetUserId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to respond to this request' });
    }

    // Check if request is still pending
    if (swapRequest.status !== 'PENDING') {
      return res.status(400).json({ message: 'This swap request has already been responded to' });
    }

    // Get both slots
    const requesterSlot = await Event.findById(swapRequest.requesterSlotId);
    const targetSlot = await Event.findById(swapRequest.targetSlotId);

    if (!requesterSlot || !targetSlot) {
      return res.status(404).json({ message: 'One or both slots not found' });
    }

    if (accept) {
      // ACCEPT: Exchange ownership of the slots
      const tempUserId = requesterSlot.userId;
      requesterSlot.userId = targetSlot.userId;
      targetSlot.userId = tempUserId;

      // Set both slots back to BUSY
      requesterSlot.status = 'BUSY';
      targetSlot.status = 'BUSY';

      await requesterSlot.save();
      await targetSlot.save();

      swapRequest.status = 'ACCEPTED';
      await swapRequest.save();

      res.json({ 
        message: 'Swap accepted successfully',
        swapRequest,
        updatedSlots: [requesterSlot, targetSlot]
      });
    } else {
      // REJECT: Set both slots back to SWAPPABLE
      requesterSlot.status = 'SWAPPABLE';
      targetSlot.status = 'SWAPPABLE';

      await requesterSlot.save();
      await targetSlot.save();

      swapRequest.status = 'REJECTED';
      await swapRequest.save();

      res.json({ 
        message: 'Swap rejected',
        swapRequest
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/swap-requests
// @desc    Get all swap requests (incoming and outgoing) for the user
// @access  Private
router.get('/swap-requests', authMiddleware, async (req, res) => {
  try {
    // Get incoming requests (where user is the target)
    const incomingRequests = await SwapRequest.find({
      targetUserId: req.userId
    })
    .populate('requesterId', 'name email')
    .populate('requesterSlotId')
    .populate('targetUserId', 'name email')
    .populate('targetSlotId')
    .sort({ createdAt: -1 });

    // Get outgoing requests (where user is the requester)
    const outgoingRequests = await SwapRequest.find({
      requesterId: req.userId
    })
    .populate('requesterId', 'name email')
    .populate('requesterSlotId')
    .populate('targetUserId', 'name email')
    .populate('targetSlotId')
    .sort({ createdAt: -1 });

    res.json({
      incoming: incomingRequests,
      outgoing: outgoingRequests
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

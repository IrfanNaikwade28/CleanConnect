const express = require('express');
const {
  getRewards,
  getReward,
  createReward,
  updateReward,
  deleteReward,
  claimReward,
  getMyRewards
} = require('../controllers/rewards');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get my rewards
router.get('/me', protect, getMyRewards);

// Claim reward
router.post('/:id/claim', protect, claimReward);

// Standard routes
router
  .route('/')
  .get(protect, getRewards)
  .post(
    protect, 
    authorize('officer'), 
    upload.single('image'), 
    (req, res, next) => {
      // Add image URL to req.body if image was uploaded
      if (req.file) {
        req.body.imageUrl = `/uploads/${req.file.filename}`;
      }
      next();
    },
    createReward
  );

router
  .route('/:id')
  .get(protect, getReward)
  .put(
    protect, 
    authorize('officer'), 
    upload.single('image'), 
    (req, res, next) => {
      // Add image URL to req.body if image was uploaded
      if (req.file) {
        req.body.imageUrl = `/uploads/${req.file.filename}`;
      }
      next();
    },
    updateReward
  )
  .delete(protect, authorize('officer'), deleteReward);

module.exports = router;

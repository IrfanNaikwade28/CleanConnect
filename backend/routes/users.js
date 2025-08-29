const express = require('express');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUserHistory,
  getLeaderboard
} = require('../controllers/users');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Get user history and leaderboard
router.get('/history', protect, getUserHistory);
router.get('/leaderboard', protect, getLeaderboard);

// Admin routes
router
  .route('/')
  .get(protect, authorize('officer'), getUsers)
  .post(protect, authorize('officer'), createUser);

router
  .route('/:id')
  .get(protect, authorize('officer'), getUser)
  .put(protect, authorize('officer'), updateUser)
  .delete(protect, authorize('officer'), deleteUser);

module.exports = router;

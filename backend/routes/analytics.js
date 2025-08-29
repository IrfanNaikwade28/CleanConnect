const express = require('express');
const {
  getAnalytics
} = require('../controllers/analytics');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(protect, authorize('officer'), getAnalytics);

module.exports = router;

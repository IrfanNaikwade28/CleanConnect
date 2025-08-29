const express = require('express');
const {
  getBins,
  getBin,
  createBin,
  updateBin,
  deleteBin,
  getNearbyBins
} = require('../controllers/bins');

// Include other resource routers
const reportRouter = require('./reports');
const taskRouter = require('./tasks');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Re-route into other resource routers
router.use('/:binId/reports', reportRouter);
router.use('/:binId/tasks', taskRouter);

// Nearby bins route
router.route('/nearby').get(protect, getNearbyBins);

router
  .route('/')
  .get(protect, getBins)
  .post(protect, authorize('officer'), createBin);

router
  .route('/:id')
  .get(protect, getBin)
  .put(protect, authorize('officer'), updateBin)
  .delete(protect, authorize('officer'), deleteBin);

module.exports = router;

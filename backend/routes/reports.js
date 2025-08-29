const express = require('express');
const {
  getReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  getBinReports,
  getMyReports
} = require('../controllers/reports');

const router = express.Router({ mergeParams: true });

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get reports for current user
router.get('/me', protect, getMyReports);

// Routes for specific bin reports
router.route('/').get(protect, authorize('officer'), getReports);

// Standard routes
router
  .route('/')
  .post(protect, authorize('citizen'), upload.single('photo'), (req, res, next) => {
    // Add photo URL to req.body if photo was uploaded
    if (req.file) {
      req.body.photoUrl = `/uploads/${req.file.filename}`;
    }
    next();
  }, createReport);

router
  .route('/:id')
  .get(protect, getReport)
  .put(protect, authorize('officer'), updateReport)
  .delete(protect, authorize('officer'), deleteReport);

module.exports = router;

const express = require('express');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getBinTasks,
  completeTask
} = require('../controllers/tasks');

const router = express.Router({ mergeParams: true });

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get tasks for specific bin
router.route('/').get(protect, getTasks);

// Complete task route with photo upload
router.route('/:id/complete').put(
  protect, 
  authorize('worker'), 
  upload.single('proofPhoto'), 
  (req, res, next) => {
    // Add photo URL to req.body if photo was uploaded
    if (req.file) {
      req.body.proofPhoto = `/uploads/${req.file.filename}`;
    }
    next();
  },
  completeTask
);

// Standard routes
router
  .route('/')
  .post(protect, authorize('officer'), createTask);

router
  .route('/:id')
  .get(protect, getTask)
  .put(protect, updateTask)
  .delete(protect, authorize('officer'), deleteTask);

module.exports = router;

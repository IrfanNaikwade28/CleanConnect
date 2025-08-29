const express = require('express');
const {
  processMessage
} = require('../controllers/chatbot');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.post('/message', protect, processMessage);

module.exports = router;

const mongoose = require('mongoose');

const RewardSchema = new mongoose.Schema({
  rewardId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Please add a reward title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a reward description']
  },
  type: {
    type: String,
    enum: ['coupon', 'badge', 'points'],
    required: true
  },
  requiredPoints: {
    type: Number,
    required: true,
    min: [0, 'Required points must be a positive number']
  },
  imageUrl: {
    type: String
  },
  expiryDate: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  claimedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Reward', RewardSchema);

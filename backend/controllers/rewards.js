const Reward = require('../models/Reward');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all rewards
// @route   GET /api/rewards
// @access  Private
exports.getRewards = asyncHandler(async (req, res, next) => {
  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit'];
  
  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);
  
  // Create query string
  let queryStr = JSON.stringify(reqQuery);
  
  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
  
  // Citizens and workers should only see active rewards
  if (req.user.role !== 'officer') {
    const parsedQuery = JSON.parse(queryStr);
    parsedQuery.isActive = true;
    queryStr = JSON.stringify(parsedQuery);
  }
  
  // Finding resource
  let query = Reward.find(JSON.parse(queryStr));
  
  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }
  
  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Reward.countDocuments(JSON.parse(queryStr));
  
  query = query.skip(startIndex).limit(limit);
  
  // Executing query
  const rewards = await query;
  
  // Pagination result
  const pagination = {};
  
  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }
  
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }
  
  res.status(200).json({
    success: true,
    count: rewards.length,
    pagination,
    data: rewards
  });
});

// @desc    Get single reward
// @route   GET /api/rewards/:id
// @access  Private
exports.getReward = asyncHandler(async (req, res, next) => {
  const reward = await Reward.findById(req.params.id);
  
  if (!reward) {
    return next(
      new ErrorResponse(`Reward not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if reward is active for non-officers
  if (req.user.role !== 'officer' && !reward.isActive) {
    return next(
      new ErrorResponse(`Reward is not available`, 404)
    );
  }
  
  res.status(200).json({
    success: true,
    data: reward
  });
});

// @desc    Create new reward
// @route   POST /api/rewards
// @access  Private/Officer
exports.createReward = asyncHandler(async (req, res, next) => {
  // Generate a rewardId if not provided
  if (!req.body.rewardId) {
    const count = await Reward.countDocuments();
    req.body.rewardId = `REWARD-${(count + 1).toString().padStart(4, '0')}`;
  }
  
  const reward = await Reward.create(req.body);
  
  res.status(201).json({
    success: true,
    data: reward
  });
});

// @desc    Update reward
// @route   PUT /api/rewards/:id
// @access  Private/Officer
exports.updateReward = asyncHandler(async (req, res, next) => {
  let reward = await Reward.findById(req.params.id);
  
  if (!reward) {
    return next(
      new ErrorResponse(`Reward not found with id of ${req.params.id}`, 404)
    );
  }
  
  reward = await Reward.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: reward
  });
});

// @desc    Delete reward
// @route   DELETE /api/rewards/:id
// @access  Private/Officer
exports.deleteReward = asyncHandler(async (req, res, next) => {
  const reward = await Reward.findById(req.params.id);
  
  if (!reward) {
    return next(
      new ErrorResponse(`Reward not found with id of ${req.params.id}`, 404)
    );
  }
  
  await reward.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Claim a reward
// @route   POST /api/rewards/:id/claim
// @access  Private/Citizen/Worker
exports.claimReward = asyncHandler(async (req, res, next) => {
  const reward = await Reward.findById(req.params.id);
  
  if (!reward) {
    return next(
      new ErrorResponse(`Reward not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if reward is active
  if (!reward.isActive) {
    return next(
      new ErrorResponse(`Reward is not available for claiming`, 400)
    );
  }
  
  // Check if user has already claimed this reward
  if (reward.claimedBy.includes(req.user.id)) {
    return next(
      new ErrorResponse(`You have already claimed this reward`, 400)
    );
  }
  
  // Get the user
  const user = await User.findById(req.user.id);
  
  // Check if user has enough points
  if (user.points < reward.requiredPoints) {
    return next(
      new ErrorResponse(`You do not have enough points to claim this reward`, 400)
    );
  }
  
  // Add user to claimedBy array
  await Reward.findByIdAndUpdate(
    req.params.id,
    { $push: { claimedBy: req.user.id } }
  );
  
  // Deduct points from user
  await User.findByIdAndUpdate(
    req.user.id,
    { $inc: { points: -reward.requiredPoints } }
  );
  
  // Add badge to user if reward type is badge
  if (reward.type === 'badge') {
    await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { badges: reward.title } }
    );
  }
  
  res.status(200).json({
    success: true,
    message: `Reward claimed successfully`
  });
});

// @desc    Get rewards claimed by current user
// @route   GET /api/rewards/me
// @access  Private
exports.getMyRewards = asyncHandler(async (req, res, next) => {
  const rewards = await Reward.find({ claimedBy: req.user.id });
  
  res.status(200).json({
    success: true,
    count: rewards.length,
    data: rewards
  });
});

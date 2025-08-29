const Task = require('../models/Task');
const User = require('../models/User');
const Bin = require('../models/Bin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private/Officer
exports.getTasks = asyncHandler(async (req, res, next) => {
  // For workers, only return their assigned tasks
  if (req.user.role === 'worker') {
    req.query.assignedWorkerId = req.user.id;
  }
  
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
  
  // Finding resource
  let query = Task.find(JSON.parse(queryStr))
    .populate({
      path: 'assignedWorkerId',
      select: 'name email'
    })
    .populate({
      path: 'assignedBy',
      select: 'name email'
    })
    .populate({
      path: 'binId',
      select: 'binId location status address'
    });
  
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
  const total = await Task.countDocuments(JSON.parse(queryStr));
  
  query = query.skip(startIndex).limit(limit);
  
  // Executing query
  const tasks = await query;
  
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
    count: tasks.length,
    pagination,
    data: tasks
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate({
      path: 'assignedWorkerId',
      select: 'name email'
    })
    .populate({
      path: 'assignedBy',
      select: 'name email'
    })
    .populate({
      path: 'binId',
      select: 'binId location status address'
    });
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure the user is either an officer or the assigned worker
  if (
    req.user.role !== 'officer' && 
    task.assignedWorkerId._id.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`Not authorized to access this task`, 403)
    );
  }
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private/Officer
exports.createTask = asyncHandler(async (req, res, next) => {
  // Add officer to req.body
  req.body.assignedBy = req.user.id;
  
  // Check if bin exists
  const bin = await Bin.findById(req.body.binId);
  if (!bin) {
    return next(
      new ErrorResponse(`Bin not found with id of ${req.body.binId}`, 404)
    );
  }
  
  // Check if worker exists and is a worker
  const worker = await User.findById(req.body.assignedWorkerId);
  if (!worker) {
    return next(
      new ErrorResponse(`Worker not found with id of ${req.body.assignedWorkerId}`, 404)
    );
  }
  
  if (worker.role !== 'worker') {
    return next(
      new ErrorResponse(`User is not a worker`, 400)
    );
  }
  
  // Generate a taskId if not provided
  if (!req.body.taskId) {
    const count = await Task.countDocuments();
    req.body.taskId = `TASK-${(count + 1).toString().padStart(4, '0')}`;
  }
  
  // Create task
  const task = await Task.create(req.body);
  
  res.status(201).json({
    success: true,
    data: task
  });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure the user is either an officer or the assigned worker
  if (
    req.user.role !== 'officer' && 
    task.assignedWorkerId.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`Not authorized to update this task`, 403)
    );
  }
  
  // Workers can only update status to 'completed' and add proof photo
  if (req.user.role === 'worker') {
    // Can only update from pending to completed
    if (task.status !== 'pending' || req.body.status !== 'completed') {
      return next(
        new ErrorResponse(`Workers can only mark tasks as completed`, 400)
      );
    }
    
    // Allow only status and proofPhoto to be updated by workers
    const allowedUpdates = {
      status: req.body.status,
      proofPhoto: req.body.proofPhoto
    };
    
    if (req.body.status === 'completed') {
      allowedUpdates.completedAt = Date.now();
    }
    
    task = await Task.findByIdAndUpdate(req.params.id, allowedUpdates, {
      new: true,
      runValidators: true
    });
  } else {
    // Officers can update anything
    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
  }
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Mark task as completed
// @route   PUT /api/tasks/:id/complete
// @access  Private/Worker
exports.completeTask = asyncHandler(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure the user is the assigned worker
  if (task.assignedWorkerId.toString() !== req.user.id) {
    return next(
      new ErrorResponse(`Not authorized to complete this task`, 403)
    );
  }
  
  // Check if task is already completed
  if (task.status === 'completed') {
    return next(
      new ErrorResponse(`Task is already marked as completed`, 400)
    );
  }
  
  // Update task status and add proof photo
  task = await Task.findByIdAndUpdate(
    req.params.id,
    {
      status: 'completed',
      proofPhoto: req.body.proofPhoto,
      completedAt: Date.now()
    },
    {
      new: true,
      runValidators: true
    }
  );
  
  // Update bin status if needed
  if (req.body.binStatus) {
    await Bin.findByIdAndUpdate(
      task.binId,
      {
        status: req.body.binStatus,
        lastUpdated: Date.now()
      }
    );
  }
  
  // Award points to worker
  await User.findByIdAndUpdate(
    req.user.id,
    { $inc: { points: 10 } } // 10 points for completing a task
  );
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Officer
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  await task.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get tasks for a specific bin
// @route   GET /api/bins/:binId/tasks
// @access  Private/Officer
exports.getBinTasks = asyncHandler(async (req, res, next) => {
  const tasks = await Task.find({ binId: req.params.binId })
    .populate({
      path: 'assignedWorkerId',
      select: 'name email'
    })
    .populate({
      path: 'assignedBy',
      select: 'name email'
    });
  
  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks
  });
});

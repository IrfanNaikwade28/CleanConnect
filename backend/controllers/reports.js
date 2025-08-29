const Report = require('../models/Report');
const User = require('../models/User');
const Bin = require('../models/Bin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all reports
// @route   GET /api/reports
// @access  Private/Officer
exports.getReports = asyncHandler(async (req, res, next) => {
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
  let query = Report.find(JSON.parse(queryStr))
    .populate({
      path: 'citizenId',
      select: 'name email'
    })
    .populate({
      path: 'binId',
      select: 'binId location status'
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
  const total = await Report.countDocuments(JSON.parse(queryStr));
  
  query = query.skip(startIndex).limit(limit);
  
  // Executing query
  const reports = await query;
  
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
    count: reports.length,
    pagination,
    data: reports
  });
});

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
exports.getReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id)
    .populate({
      path: 'citizenId',
      select: 'name email'
    })
    .populate({
      path: 'binId',
      select: 'binId location status'
    });
  
  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure the user is either an officer or the owner of the report
  if (
    req.user.role !== 'officer' && 
    report.citizenId.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`Not authorized to access this report`, 403)
    );
  }
  
  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Create new report
// @route   POST /api/reports
// @access  Private/Citizen
exports.createReport = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.citizenId = req.user.id;
  
  // Check if bin exists
  const bin = await Bin.findById(req.body.binId);
  
  if (!bin) {
    return next(
      new ErrorResponse(`Bin not found with id of ${req.body.binId}`, 404)
    );
  }
  
  // Create report
  const report = await Report.create(req.body);
  
  // Add points to the user
  await User.findByIdAndUpdate(
    req.user.id,
    { $inc: { points: 5 } }, // Add 5 points for submitting a report
    { new: true }
  );
  
  res.status(201).json({
    success: true,
    data: report
  });
});

// @desc    Update report
// @route   PUT /api/reports/:id
// @access  Private/Officer
exports.updateReport = asyncHandler(async (req, res, next) => {
  let report = await Report.findById(req.params.id);
  
  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }
  
  // If report is being resolved, set resolvedAt and resolvedBy
  if (req.body.status === 'resolved' && report.status !== 'resolved') {
    req.body.resolvedAt = Date.now();
    req.body.resolvedBy = req.user.id;
  }
  
  report = await Report.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private/Officer
exports.deleteReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);
  
  if (!report) {
    return next(
      new ErrorResponse(`Report not found with id of ${req.params.id}`, 404)
    );
  }
  
  await report.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get reports for a specific bin
// @route   GET /api/bins/:binId/reports
// @access  Private/Officer
exports.getBinReports = asyncHandler(async (req, res, next) => {
  const reports = await Report.find({ binId: req.params.binId })
    .populate({
      path: 'citizenId',
      select: 'name email'
    });
  
  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

// @desc    Get reports created by current user
// @route   GET /api/reports/me
// @access  Private/Citizen
exports.getMyReports = asyncHandler(async (req, res, next) => {
  const reports = await Report.find({ citizenId: req.user.id })
    .populate({
      path: 'binId',
      select: 'binId location status'
    });
  
  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

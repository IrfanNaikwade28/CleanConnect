const Bin = require('../models/Bin');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');
const geoHelper = require('../utils/geoHelper');

// @desc    Get all bins
// @route   GET /api/bins
// @access  Private/Officer
exports.getBins = asyncHandler(async (req, res, next) => {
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
  let query = Bin.find(JSON.parse(queryStr)).populate('reports');
  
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
    query = query.sort('-lastUpdated');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Bin.countDocuments(JSON.parse(queryStr));
  
  query = query.skip(startIndex).limit(limit);
  
  // Executing query
  const bins = await query;
  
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
    count: bins.length,
    pagination,
    data: bins
  });
});

// @desc    Get single bin
// @route   GET /api/bins/:id
// @access  Private
exports.getBin = asyncHandler(async (req, res, next) => {
  const bin = await Bin.findById(req.params.id).populate('reports');
  
  if (!bin) {
    return next(
      new ErrorResponse(`Bin not found with id of ${req.params.id}`, 404)
    );
  }
  
  res.status(200).json({
    success: true,
    data: bin
  });
});

// @desc    Create new bin
// @route   POST /api/bins
// @access  Private/Officer
exports.createBin = asyncHandler(async (req, res, next) => {
  // Add custom bin ID if not provided
  if (!req.body.binId) {
    // Generate a unique bin ID (e.g., BIN-XXXX)
    const count = await Bin.countDocuments();
    req.body.binId = `BIN-${(count + 1).toString().padStart(4, '0')}`;
  }
  
  const bin = await Bin.create(req.body);
  
  res.status(201).json({
    success: true,
    data: bin
  });
});

// @desc    Update bin
// @route   PUT /api/bins/:id
// @access  Private/Officer
exports.updateBin = asyncHandler(async (req, res, next) => {
  let bin = await Bin.findById(req.params.id);
  
  if (!bin) {
    return next(
      new ErrorResponse(`Bin not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Update lastUpdated if status is being changed
  if (req.body.status && req.body.status !== bin.status) {
    req.body.lastUpdated = Date.now();
  }
  
  bin = await Bin.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: bin
  });
});

// @desc    Delete bin
// @route   DELETE /api/bins/:id
// @access  Private/Officer
exports.deleteBin = asyncHandler(async (req, res, next) => {
  const bin = await Bin.findById(req.params.id);
  
  if (!bin) {
    return next(
      new ErrorResponse(`Bin not found with id of ${req.params.id}`, 404)
    );
  }
  
  await bin.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get nearby bins
// @route   GET /api/bins/nearby
// @access  Private
exports.getNearbyBins = asyncHandler(async (req, res, next) => {
  const { lat, lng, radius = 5 } = req.query; // radius in km, default 5km
  
  // Validate lat and lng
  if (!lat || !lng) {
    return next(
      new ErrorResponse('Please provide latitude and longitude parameters', 400)
    );
  }
  
  // Get nearby coordinates
  const coords = geoHelper.getNearbyCoordinates(
    parseFloat(lat),
    parseFloat(lng),
    parseFloat(radius)
  );
  
  // Find bins within the radius
  const bins = await Bin.find({
    'location.lat': { $gte: coords.minLat, $lte: coords.maxLat },
    'location.lng': { $gte: coords.minLng, $lte: coords.maxLng }
  });
  
  // Calculate actual distance for each bin and filter out ones beyond actual radius
  const nearbyBins = bins
    .map(bin => {
      const distance = geoHelper.getDistance(
        lat,
        lng,
        bin.location.lat,
        bin.location.lng
      );
      return { ...bin.toObject(), distance };
    })
    .filter(bin => bin.distance <= radius)
    .sort((a, b) => a.distance - b.distance);
  
  res.status(200).json({
    success: true,
    count: nearbyBins.length,
    data: nearbyBins
  });
});

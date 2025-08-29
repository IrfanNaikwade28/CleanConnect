const Bin = require('../models/Bin');
const Report = require('../models/Report');
const Task = require('../models/Task');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get waste management stats
// @route   GET /api/analytics
// @access  Private/Officer
exports.getAnalytics = asyncHandler(async (req, res, next) => {
  // Get bin stats
  const binStats = await Bin.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Format bin stats
  const formattedBinStats = {};
  binStats.forEach(stat => {
    formattedBinStats[stat._id] = stat.count;
  });
  
  // Get report stats
  const reportStats = await Report.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Format report stats
  const formattedReportStats = {};
  reportStats.forEach(stat => {
    formattedReportStats[stat._id] = stat.count;
  });
  
  // Get report types
  const reportTypes = await Report.aggregate([
    {
      $group: {
        _id: '$issueType',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Format report types
  const formattedReportTypes = {};
  reportTypes.forEach(type => {
    formattedReportTypes[type._id] = type.count;
  });
  
  // Get task stats
  const taskStats = await Task.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Format task stats
  const formattedTaskStats = {};
  taskStats.forEach(stat => {
    formattedTaskStats[stat._id] = stat.count;
  });
  
  // Get worker performance
  const workerPerformance = await User.aggregate([
    {
      $match: { role: 'worker' }
    },
    {
      $lookup: {
        from: 'tasks',
        localField: '_id',
        foreignField: 'assignedWorkerId',
        as: 'assignedTasks'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        totalTasks: { $size: '$assignedTasks' },
        completedTasks: {
          $size: {
            $filter: {
              input: '$assignedTasks',
              as: 'task',
              cond: { $eq: ['$$task.status', 'completed'] }
            }
          }
        },
        points: 1
      }
    },
    {
      $sort: { completedTasks: -1 }
    }
  ]);
  
  // Get citizen participation
  const citizenParticipation = await User.aggregate([
    {
      $match: { role: 'citizen' }
    },
    {
      $lookup: {
        from: 'reports',
        localField: '_id',
        foreignField: 'citizenId',
        as: 'reports'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        totalReports: { $size: '$reports' },
        points: 1
      }
    },
    {
      $sort: { totalReports: -1 }
    },
    {
      $limit: 10
    }
  ]);
  
  // Get stats by time
  const currentDate = new Date();
  const lastWeek = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  const lastMonth = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const reportsLastWeek = await Report.countDocuments({
    createdAt: { $gte: lastWeek }
  });
  
  const reportsLastMonth = await Report.countDocuments({
    createdAt: { $gte: lastMonth }
  });
  
  const tasksCompletedLastWeek = await Task.countDocuments({
    completedAt: { $gte: lastWeek },
    status: 'completed'
  });
  
  const tasksCompletedLastMonth = await Task.countDocuments({
    completedAt: { $gte: lastMonth },
    status: 'completed'
  });
  
  res.status(200).json({
    success: true,
    data: {
      bins: {
        total: await Bin.countDocuments(),
        byStatus: formattedBinStats
      },
      reports: {
        total: await Report.countDocuments(),
        byStatus: formattedReportStats,
        byType: formattedReportTypes,
        lastWeek: reportsLastWeek,
        lastMonth: reportsLastMonth
      },
      tasks: {
        total: await Task.countDocuments(),
        byStatus: formattedTaskStats,
        completedLastWeek: tasksCompletedLastWeek,
        completedLastMonth: tasksCompletedLastMonth
      },
      users: {
        total: await User.countDocuments(),
        citizens: await User.countDocuments({ role: 'citizen' }),
        workers: await User.countDocuments({ role: 'worker' }),
        officers: await User.countDocuments({ role: 'officer' })
      },
      workerPerformance,
      citizenParticipation
    }
  });
});

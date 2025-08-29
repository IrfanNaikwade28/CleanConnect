const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');
const Bin = require('../models/Bin');
const Report = require('../models/Report');
const Task = require('../models/Task');

// @desc    Process chatbot message
// @route   POST /api/chatbot/message
// @access  Private
exports.processMessage = asyncHandler(async (req, res, next) => {
  const { message } = req.body;
  
  if (!message) {
    return next(new ErrorResponse('Please provide a message', 400));
  }
  
  // Simple keyword-based chatbot
  const messageLower = message.toLowerCase();
  
  // Default response
  let response = {
    text: "I'm sorry, I couldn't understand your query. Please try asking about bins, reports, tasks, rewards, or how to use the app.",
    suggestions: [
      "How do I report a bin?",
      "How do rewards work?",
      "Where is the nearest bin?",
      "How do I complete a task?"
    ]
  };
  
  // Check for common queries based on keywords
  if (messageLower.includes('bin') && (messageLower.includes('nearest') || messageLower.includes('nearby') || messageLower.includes('close'))) {
    response = {
      text: "To find the nearest bins, please go to the 'Nearby Bins' section in the app and allow location access. The app will show you all bins within 5km of your current location.",
      suggestions: [
        "How do I report a problem with a bin?",
        "What do the bin statuses mean?",
        "How often are bins emptied?"
      ]
    };
  } 
  else if (messageLower.includes('report') && (messageLower.includes('how') || messageLower.includes('create') || messageLower.includes('submit'))) {
    response = {
      text: "To report an issue with a bin, locate the bin on the map, tap on it and select 'Report Issue'. Choose the issue type, add a description and photo if needed, then submit. You'll earn points for each valid report!",
      suggestions: [
        "What issues can I report?",
        "How many points do I get for reporting?",
        "How long until my report is resolved?"
      ]
    };
  }
  else if (messageLower.includes('reward') || messageLower.includes('point') || messageLower.includes('badge')) {
    response = {
      text: "You earn points by reporting bin issues (5 points) and completing tasks (10 points). These points can be used to claim rewards like discount coupons, badges, or even free services. Check the 'Rewards' section to see available rewards and your current points.",
      suggestions: [
        "How do I claim a reward?",
        "How many points do I need for rewards?",
        "What types of rewards are available?"
      ]
    };
  }
  else if (messageLower.includes('task') && (messageLower.includes('complete') || messageLower.includes('finish') || messageLower.includes('do'))) {
    if (req.user.role === 'worker') {
      response = {
        text: "To complete a task, go to your assigned tasks list, select the task and tap 'Start Task'. Once you've finished, take a photo as proof, update the bin status if needed, and tap 'Complete Task'. You'll earn 10 points for each completed task!",
        suggestions: [
          "Where are my assigned tasks?",
          "What if I can't complete a task?",
          "How do I see my completed tasks?"
        ]
      };
    } else {
      response = {
        text: "Tasks are assigned to workers by officers. As a citizen, you can contribute by reporting bin issues which may lead to task creation.",
        suggestions: [
          "How do I report a bin issue?",
          "How do I earn points?",
          "How do I check the status of my reports?"
        ]
      };
    }
  }
  else if (messageLower.includes('officer') && (messageLower.includes('contact') || messageLower.includes('speak') || messageLower.includes('talk'))) {
    response = {
      text: "To contact a sanitation officer, you can submit a direct message through the 'Contact' section of the app. An officer will respond to your query within 24-48 hours. For urgent matters, please use the emergency contact number provided in the app.",
      suggestions: [
        "What issues should I contact an officer for?",
        "How long until an officer responds?",
        "Can I see which officer handled my report?"
      ]
    };
  }
  
  // If user is an officer, provide officer-specific responses
  if (req.user.role === 'officer') {
    if (messageLower.includes('assign') && messageLower.includes('task')) {
      response = {
        text: "To assign a task to a worker, go to the 'Bins' section, select a bin, then tap 'Create Task'. Choose a worker from the list, add a description, set priority, and submit. The worker will be notified immediately.",
        suggestions: [
          "How do I see all assigned tasks?",
          "How do I find available workers?",
          "How do I reassign a task?"
        ]
      };
    }
    else if (messageLower.includes('analytics') || messageLower.includes('stats') || messageLower.includes('report')) {
      response = {
        text: "To view analytics, go to the 'Dashboard' section. You'll find statistics on bin statuses, report trends, worker performance, and citizen participation. You can filter by date range and export reports as needed.",
        suggestions: [
          "Which workers are performing best?",
          "What are the most common report types?",
          "How do I export analytics data?"
        ]
      };
    }
  }
  
  // Get dynamic data if asked about current status
  if (messageLower.includes('status') && messageLower.includes('bin')) {
    // Get bin status overview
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
    
    response = {
      text: `Current bin status overview:\n${formattedBinStats.empty || 0} empty bins\n${formattedBinStats.half || 0} half-full bins\n${formattedBinStats.full || 0} full bins\n${formattedBinStats.overflow || 0} overflowing bins`,
      suggestions: [
        "Show me bins that need attention",
        "How do bin statuses get updated?",
        "What happens when a bin is reported as full?"
      ]
    };
  }
  
  // Return response
  res.status(200).json({
    success: true,
    data: response
  });
});

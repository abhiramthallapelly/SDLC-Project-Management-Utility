const TaskHistory = require('../models/TaskHistory');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// @desc    Get task history timeline by Task ID
// @route   GET /api/history/:taskId
// @access  Public
const getHistoryByTaskId = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    if (!taskId) {
      return sendError(res, 'Task ID parameter is required', 400);
    }

    const history = await TaskHistory.find({ taskId })
      .populate('updatedBy', 'name email role department')
      .sort({ timestamp: -1 }); // Newest logs first

    return sendSuccess(res, history, 'Task history timeline retrieved successfully');
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid Task ID format', 400);
    }
    next(error);
  }
};

module.exports = {
  getHistoryByTaskId
};

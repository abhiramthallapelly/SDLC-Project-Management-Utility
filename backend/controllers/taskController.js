const Task = require('../models/Task');
const TaskHistory = require('../models/TaskHistory');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, assignedUser, methodology, dueDate, updatedBy } = req.body;

    // Simple validation
    if (!title || !assignedUser || !dueDate) {
      return sendError(res, 'Title, assignedUser, and dueDate are required fields', 400);
    }

    // Verify assigned user exists
    const user = await User.findById(assignedUser);
    if (!user) {
      return sendError(res, 'Assigned user not found', 404);
    }

    // Verify history updater exists (or default to assignedUser if not provided)
    const updaterId = updatedBy || assignedUser;
    const updater = await User.findById(updaterId);
    if (!updater) {
      return sendError(res, 'Updater user not found', 404);
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'Backlog',
      currentPhase: status || 'Backlog',
      assignedUser,
      methodology: methodology || 'Agile',
      dueDate
    });

    // Automatically create a history entry for the creation
    await TaskHistory.create({
      taskId: task._id,
      action: 'CREATED',
      previousStatus: 'None',
      newStatus: task.status,
      updatedBy: updater._id
    });

    return sendSuccess(res, task, 'Task created successfully', 201);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return sendError(res, messages.join(', '), 400);
    }
    next(error);
  }
};

// @desc    Get all tasks with filtering, sorting, search and pagination
// @route   GET /api/tasks
// @access  Public
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, methodology, sortBy, sortOrder, page, limit } = req.query;

    // Build query object
    const query = {};

    // Search filter (title or description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Priority filter
    if (priority) {
      query.priority = priority;
    }

    // Methodology filter
    if (methodology) {
      query.methodology = methodology;
    }

    // Sorting setup
    let sort = {};
    const sortField = sortBy || 'createdAt';
    const sortDir = sortOrder === 'asc' ? 1 : -1;
    sort[sortField] = sortDir;

    // Pagination setup
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skipNum = (pageNum - 1) * limitNum;

    // Query DB
    // Check if limit is 'all' (often useful for CSV export to retrieve all filtered records)
    let tasks;
    let totalTasks;
    
    if (limit === 'all') {
      tasks = await Task.find(query)
        .populate('assignedUser', 'name email role department')
        .sort(sort);
      totalTasks = tasks.length;
      
      return sendSuccess(res, {
        tasks,
        totalTasks,
        totalPages: 1,
        currentPage: 1
      }, 'All filtered tasks retrieved successfully');
    } else {
      totalTasks = await Task.countDocuments(query);
      tasks = await Task.find(query)
        .populate('assignedUser', 'name email role department')
        .sort(sort)
        .skip(skipNum)
        .limit(limitNum);

      return sendSuccess(res, {
        tasks,
        totalTasks,
        totalPages: Math.ceil(totalTasks / limitNum),
        currentPage: pageNum,
        limit: limitNum
      }, 'Tasks retrieved successfully');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Public
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedUser', 'name email role department');
    if (!task) {
      return sendError(res, 'Task not found', 404);
    }
    return sendSuccess(res, task, 'Task retrieved successfully');
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid Task ID format', 400);
    }
    next(error);
  }
};

// @desc    Update task details (and automatically log status transitions)
// @route   PUT /api/tasks/:id
// @access  Public
const updateTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, assignedUser, methodology, dueDate, updatedBy } = req.body;

    // Find the current task
    const task = await Task.findById(req.params.id);
    if (!task) {
      return sendError(res, 'Task not found', 404);
    }

    const previousStatus = task.status;
    const isStatusChanged = status && status !== previousStatus;

    // If status is changing, make sure updatedBy is provided
    if (isStatusChanged && !updatedBy) {
      return sendError(res, 'User ID (updatedBy) is required to record status history changes', 400);
    }

    // Verify updatedBy user exists in database if provided
    let updaterUser = null;
    if (updatedBy) {
      updaterUser = await User.findById(updatedBy);
      if (!updaterUser) {
        return sendError(res, 'Updater user (updatedBy) not found in database', 404);
      }
    }

    // Verify assigned user exists if it is being modified
    if (assignedUser && assignedUser !== task.assignedUser.toString()) {
      const assigned = await User.findById(assignedUser);
      if (!assigned) {
        return sendError(res, 'Assigned user not found', 404);
      }
      task.assignedUser = assignedUser;
    }

    // Apply fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (methodology !== undefined) task.methodology = methodology;
    if (dueDate !== undefined) task.dueDate = dueDate;
    
    if (isStatusChanged) {
      task.status = status;
      task.currentPhase = status; // Trigger pre-save middleware sync as backup
    }

    const updatedTask = await task.save();

    // Log history if status changed
    if (isStatusChanged) {
      await TaskHistory.create({
        taskId: updatedTask._id,
        action: 'STATUS_UPDATED',
        previousStatus: previousStatus,
        newStatus: status,
        updatedBy: updaterUser._id
      });
    } else if (updatedBy) {
      // General update audit log (optional, but good practice for completeness)
      await TaskHistory.create({
        taskId: updatedTask._id,
        action: 'UPDATED',
        previousStatus: previousStatus,
        newStatus: updatedTask.status,
        updatedBy: updaterUser._id
      });
    }

    // Fetch updated task with populated user info for front-end responsiveness
    const populatedTask = await Task.findById(updatedTask._id).populate('assignedUser', 'name email role department');

    return sendSuccess(res, populatedTask, 'Task updated successfully');
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return sendError(res, messages.join(', '), 400);
    }
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid ID format', 400);
    }
    next(error);
  }
};

// @desc    Delete task and clean up history
// @route   DELETE /api/tasks/:id
// @access  Public
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return sendError(res, 'Task not found', 404);
    }

    // Remove task
    await Task.findByIdAndDelete(task._id);

    // Clean up task history
    await TaskHistory.deleteMany({ taskId: task._id });

    return sendSuccess(res, null, 'Task and its history deleted successfully');
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid Task ID format', 400);
    }
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};

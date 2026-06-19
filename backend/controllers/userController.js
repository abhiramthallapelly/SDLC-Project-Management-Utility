const User = require('../models/User');
const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// @desc    Create a new user
// @route   POST /api/users
// @access  Public
const createUser = async (req, res, next) => {
  try {
    const { name, email, role, department } = req.body;

    // Simple validation
    if (!name || !email || !role || !department) {
      return sendError(res, 'All fields (name, email, role, department) are required', 400);
    }

    // Check for existing email
    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendError(res, 'A user with this email already exists', 400);
    }

    const user = await User.create({ name, email, role, department });
    return sendSuccess(res, user, 'User created successfully', 201);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return sendError(res, messages.join(', '), 400);
    }
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Public
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    return sendSuccess(res, users, 'Users retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }
    return sendSuccess(res, user, 'User retrieved successfully');
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid User ID format', 400);
    }
    next(error);
  }
};

// @desc    Update user details
// @route   PUT /api/users/:id
// @access  Public
const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, department } = req.body;
    
    // Check if user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Check if email already in use by another user
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return sendError(res, 'Email is already in use by another user', 400);
      }
      user.email = email;
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (department) user.department = department;

    const updatedUser = await user.save();
    return sendSuccess(res, updatedUser, 'User updated successfully');
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return sendError(res, messages.join(', '), 400);
    }
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid User ID format', 400);
    }
    next(error);
  }
};

// @desc    Delete user and delete/unassign their tasks
// @route   DELETE /api/users/:id
// @access  Public
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Check if user has tasks assigned
    const tasksCount = await Task.countDocuments({ assignedUser: user._id });
    if (tasksCount > 0) {
      return sendError(res, `Cannot delete user: ${tasksCount} tasks are currently assigned to this user. Reassign tasks first.`, 400);
    }

    await User.findByIdAndDelete(user._id);
    return sendSuccess(res, null, 'User deleted successfully');
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return sendError(res, 'Invalid User ID format', 400);
    }
    next(error);
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
};

const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  priority: {
    type: String,
    required: [true, 'Priority is required'],
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  status: {
    type: String,
    required: [true, 'Status is required'],
    enum: ['Backlog', 'Analysis', 'Design', 'Development', 'Testing', 'Deployment', 'Completed'],
    default: 'Backlog'
  },
  assignedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Task must be assigned to a user']
  },
  methodology: {
    type: String,
    required: [true, 'Methodology is required'],
    enum: ['Agile', 'Kanban', 'Waterfall'],
    default: 'Agile'
  },
  currentPhase: {
    type: String,
    required: [true, 'Current phase is required'],
    enum: ['Backlog', 'Analysis', 'Design', 'Development', 'Testing', 'Deployment', 'Completed'],
    default: 'Backlog'
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware to keep currentPhase in sync with status before saving
TaskSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.currentPhase = this.status;
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);

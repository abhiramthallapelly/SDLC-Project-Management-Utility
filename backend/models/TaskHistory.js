const mongoose = require('mongoose');

const TaskHistorySchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Task ID is required']
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: ['CREATED', 'STATUS_UPDATED', 'UPDATED', 'DELETED']
  },
  previousStatus: {
    type: String,
    default: 'None'
  },
  newStatus: {
    type: String,
    required: [true, 'New status is required']
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID of the updater is required']
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TaskHistory', TaskHistorySchema);

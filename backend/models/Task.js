const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  taskId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  binId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bin',
    required: true
  },
  assignedWorkerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: [true, 'Please provide task description']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
  },
  proofPhoto: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
});

// When a task is created, add it to the worker's assigned tasks
TaskSchema.post('save', async function() {
  if (this.isNew) {
    try {
      await this.model('User').findByIdAndUpdate(
        this.assignedWorkerId,
        { $push: { assignedTasks: this._id } }
      );
    } catch (err) {
      console.error('Error updating worker with new task:', err);
    }
  }
});

// When a task is marked as completed, update the worker's history
TaskSchema.pre('findOneAndUpdate', async function(next) {
  const update = this.getUpdate();
  
  if (update && update.status === 'completed') {
    const task = await this.model.findOne(this.getQuery());
    
    try {
      await mongoose.model('User').findByIdAndUpdate(
        task.assignedWorkerId,
        { 
          $push: { 
            history: task._id,
            historyModels: 'Task'
          },
          // Add points for completing a task
          $inc: { points: 10 }
        }
      );
    } catch (err) {
      console.error('Error updating worker history:', err);
    }
  }
  
  next();
});

module.exports = mongoose.model('Task', TaskSchema);

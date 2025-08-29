const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  citizenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  binId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bin',
    required: true
  },
  issueType: {
    type: String,
    enum: ['overflow', 'broken lid', 'waste spilled', 'other'],
    required: [true, 'Please specify the issue type']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  photoUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'resolved'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Add bin to report automatically when a new report is created
ReportSchema.post('save', async function() {
  try {
    // Update the bin to include this report
    await this.model('Bin').findByIdAndUpdate(
      this.binId,
      { 
        $push: { reports: this._id },
        lastUpdated: Date.now()
      }
    );
    
    // Add this report to the user's history
    await this.model('User').findByIdAndUpdate(
      this.citizenId,
      { 
        $push: { 
          history: this._id,
          historyModels: 'Report'
        }
      }
    );
  } catch (err) {
    console.error('Error updating bin with new report:', err);
  }
});

module.exports = mongoose.model('Report', ReportSchema);

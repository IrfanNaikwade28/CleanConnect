const mongoose = require('mongoose');

const BinSchema = new mongoose.Schema({
  binId: {
    type: String,
    required: [true, 'Please add a bin ID'],
    unique: true,
    trim: true
  },
  location: {
    lat: {
      type: Number,
      required: [true, 'Please add latitude']
    },
    lng: {
      type: Number,
      required: [true, 'Please add longitude']
    }
  },
  address: {
    type: String,
    required: [true, 'Please add a bin address']
  },
  status: {
    type: String,
    enum: ['empty', 'half', 'full', 'overflow'],
    default: 'empty'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  reports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }]
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Reverse populate with tasks
BinSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'binId',
  justOne: false
});

// Geocode middleware can be added here if needed
// BinSchema.pre('save', async function(next) {
//   // Convert address to lat/lng if needed
//   next();
// });

module.exports = mongoose.model('Bin', BinSchema);

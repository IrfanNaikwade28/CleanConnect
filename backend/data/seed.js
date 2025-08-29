const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Load models
const User = require('../models/User');
const Bin = require('../models/Bin');
const Report = require('../models/Report');
const Task = require('../models/Task');
const Reward = require('../models/Reward');

// Connect to DB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Create sample data
const createSampleData = async () => {
  try {
    // Clean up existing data
    await User.deleteMany();
    await Bin.deleteMany();
    await Report.deleteMany();
    await Task.deleteMany();
    await Reward.deleteMany();

    console.log('Data cleaned up...');

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create officers
    const officer1 = await User.create({
      name: 'John Officer',
      email: 'officer@example.com',
      password: hashedPassword,
      role: 'officer'
    });

    // Create workers
    const worker1 = await User.create({
      name: 'Sam Worker',
      email: 'worker1@example.com',
      password: hashedPassword,
      role: 'worker',
      points: 50
    });

    const worker2 = await User.create({
      name: 'Jane Worker',
      email: 'worker2@example.com',
      password: hashedPassword,
      role: 'worker',
      points: 70
    });

    // Create citizens
    const citizen1 = await User.create({
      name: 'Mike Citizen',
      email: 'citizen1@example.com',
      password: hashedPassword,
      role: 'citizen',
      points: 20,
      badges: ['Eco Warrior']
    });

    const citizen2 = await User.create({
      name: 'Lisa Citizen',
      email: 'citizen2@example.com',
      password: hashedPassword,
      role: 'citizen',
      points: 15
    });

    console.log('Users created...');

    // Create bins
    const bin1 = await Bin.create({
      binId: 'BIN-0001',
      location: {
        lat: 40.7128,
        lng: -74.006
      },
      address: '123 Main St, New York, NY',
      status: 'empty'
    });

    const bin2 = await Bin.create({
      binId: 'BIN-0002',
      location: {
        lat: 40.7150,
        lng: -74.0100
      },
      address: '456 Park Ave, New York, NY',
      status: 'half'
    });

    const bin3 = await Bin.create({
      binId: 'BIN-0003',
      location: {
        lat: 40.7200,
        lng: -74.0050
      },
      address: '789 Broadway, New York, NY',
      status: 'full'
    });

    const bin4 = await Bin.create({
      binId: 'BIN-0004',
      location: {
        lat: 40.7180,
        lng: -74.0080
      },
      address: '321 5th Ave, New York, NY',
      status: 'overflow'
    });

    console.log('Bins created...');

    // Create reports
    const report1 = await Report.create({
      citizenId: citizen1._id,
      binId: bin3._id,
      issueType: 'overflow',
      description: 'Bin is overflowing and trash is spilling onto the street',
      photoUrl: '/uploads/sample-overflow.jpg',
      status: 'pending'
    });

    const report2 = await Report.create({
      citizenId: citizen2._id,
      binId: bin4._id,
      issueType: 'broken lid',
      description: 'The lid of the bin is broken and won\'t close properly',
      photoUrl: '/uploads/sample-broken-lid.jpg',
      status: 'pending'
    });

    console.log('Reports created...');

    // Create tasks
    const task1 = await Task.create({
      taskId: 'TASK-0001',
      binId: bin3._id,
      assignedWorkerId: worker1._id,
      assignedBy: officer1._id,
      description: 'Empty the overflowing bin and clean the surrounding area',
      priority: 'high',
      status: 'pending'
    });

    const task2 = await Task.create({
      taskId: 'TASK-0002',
      binId: bin4._id,
      assignedWorkerId: worker2._id,
      assignedBy: officer1._id,
      description: 'Repair the broken lid or replace it if necessary',
      priority: 'medium',
      status: 'pending'
    });

    console.log('Tasks created...');

    // Create rewards
    const reward1 = await Reward.create({
      rewardId: 'REWARD-0001',
      title: 'Eco Warrior Badge',
      description: 'Earned after reporting 5 bin issues',
      type: 'badge',
      requiredPoints: 25,
      imageUrl: '/uploads/eco-warrior-badge.jpg'
    });

    const reward2 = await Reward.create({
      rewardId: 'REWARD-0002',
      title: '10% Off at EcoStore',
      description: 'Get 10% off your next purchase at EcoStore',
      type: 'coupon',
      requiredPoints: 50,
      imageUrl: '/uploads/eco-store-coupon.jpg',
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days from now
    });

    const reward3 = await Reward.create({
      rewardId: 'REWARD-0003',
      title: 'Cleanup Champion Badge',
      description: 'Earned after completing 10 cleanup tasks',
      type: 'badge',
      requiredPoints: 100,
      imageUrl: '/uploads/cleanup-champion-badge.jpg'
    });

    console.log('Rewards created...');

    console.log('Sample data created successfully');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Run the import
createSampleData();

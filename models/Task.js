const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  isDone: { type: Boolean, default: false },
  completedAt: { type: Date },

  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  

  assignedTo: [{ 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userStatus: { type: Boolean, default: false } 
  }]
}, { timestamps: true }); 
module.exports = mongoose.model('Task', taskSchema);
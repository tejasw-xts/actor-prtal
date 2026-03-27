const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type:        { type: String, enum: ['audition', 'workshop', 'festival', 'seminar', 'other'], default: 'other' },
  location:    { type: String, default: '' },
  date:        { type: Date, required: true },
  link:        { type: String, default: '' },
  interested:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);

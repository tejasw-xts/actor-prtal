const mongoose = require('mongoose');

const castingCallSchema = new mongoose.Schema({
  postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  rolesNeeded: [{ type: String }],
  location:    { type: String, default: '' },
  deadline:    { type: Date },
  projectType: { type: String, enum: ['film', 'series', 'ad', 'show', 'theatre', 'other'], default: 'other' },
  isOpen:      { type: Boolean, default: true },
  applicants:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('CastingCall', castingCallSchema);

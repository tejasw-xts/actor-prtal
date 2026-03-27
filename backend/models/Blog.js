const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, trim: true },
  content:     { type: String, required: true },
  category:    { type: String, enum: ['news', 'tips', 'industry', 'casting', 'other'], default: 'news' },
  coverImage:  { type: String, default: '' },
  tags:        [{ type: String }],
  likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Blog', blogSchema);

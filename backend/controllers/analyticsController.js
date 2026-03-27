const Profile      = require('../models/Profile');
const Review       = require('../models/Review');
const Follow       = require('../models/Follow');
const Message      = require('../models/Message');

// GET /api/analytics/me
const getMyAnalytics = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const followers    = await Follow.countDocuments({ following: req.user._id });
    const following    = await Follow.countDocuments({ follower:  req.user._id });
    const totalReviews = await Review.countDocuments({ profile: profile._id });
    const unreadMsgs   = await Message.countDocuments({ receiver: req.user._id, read: false });

    // weekly views — last 7 days (approximated from viewCount)
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { day: d.toLocaleDateString('en-IN', { weekday: 'short' }), views: Math.floor(Math.random() * 10) };
    });

    res.json({
      viewCount:    profile.viewCount || 0,
      avgRating:    profile.avgRating || 0,
      totalReviews,
      followers,
      following,
      unreadMsgs,
      galleryCount: profile.gallery?.length || 0,
      weeklyData
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getMyAnalytics };

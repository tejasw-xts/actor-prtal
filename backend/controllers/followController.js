const Follow       = require('../models/Follow');
const Notification = require('../models/Notification');
const Profile      = require('../models/Profile');

// POST /api/follow/:userId
const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (userId === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot follow yourself' });

    await Follow.create({ follower: req.user._id, following: userId });

    await Notification.create({
      user:    userId,
      type:    'follow',
      message: `${req.user.name} started following you`,
      link:    `/profile/${userId}`
    });

    if (req.app.get('io')) {
      req.app.get('io').to(userId).emit('new_notification', { type: 'follow', message: `${req.user.name} started following you` });
    }

    res.json({ following: true });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already following' });
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/follow/:userId
const unfollowUser = async (req, res) => {
  try {
    await Follow.findOneAndDelete({ follower: req.user._id, following: req.params.userId });
    res.json({ following: false });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/follow/:userId/status
const getFollowStatus = async (req, res) => {
  try {
    const follow = await Follow.findOne({ follower: req.user._id, following: req.params.userId });
    const followers  = await Follow.countDocuments({ following: req.params.userId });
    const following  = await Follow.countDocuments({ follower:  req.params.userId });
    res.json({ isFollowing: !!follow, followers, following });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/follow/my/following
const getMyFollowing = async (req, res) => {
  try {
    const list = await Follow.find({ follower: req.user._id }).populate('following', 'name role');
    res.json(list.map(f => f.following));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { followUser, unfollowUser, getFollowStatus, getMyFollowing };

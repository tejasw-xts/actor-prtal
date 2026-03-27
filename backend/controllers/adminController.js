const User    = require('../models/User');
const Profile = require('../models/Profile');

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const totalUsers    = await User.countDocuments();
    const totalProfiles = await Profile.countDocuments();
    const pending       = await Profile.countDocuments({ status: 'pending' });
    const approved      = await Profile.countDocuments({ status: 'approved' });
    const rejected      = await Profile.countDocuments({ status: 'rejected' });

    // breakdown by role
    const roleBreakdown = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $sort:  { count: -1 } }
    ]);

    res.json({ totalUsers, totalProfiles, pending, approved, rejected, roleBreakdown });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 15 } = req.query;
    const filter = search
      ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }
      : {};

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // attach profile status to each user
    const userIds = users.map(u => u._id);
    const profiles = await Profile.find({ user: { $in: userIds } }).select('user status isPublic profileImage');
    const profileMap = {};
    profiles.forEach(p => { profileMap[p.user.toString()] = p; });

    const result = users.map(u => ({
      ...u.toObject(),
      profile: profileMap[u._id.toString()] || null
    }));

    res.json({ users: result, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/profiles/:id/status
const updateProfileStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const profile = await Profile.findByIdAndUpdate(
      req.params.id,
      { status, isPublic: status === 'approved' },
      { new: true }
    ).populate('user', 'name email role');

    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isAdmin) return res.status(400).json({ message: 'Cannot delete admin user' });

    await Profile.findOneAndDelete({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats, getAllUsers, updateProfileStatus, deleteUser };

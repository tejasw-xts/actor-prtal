const Review  = require('../models/Review');
const Profile = require('../models/Profile');

// recalculate and save avgRating + totalReviews on profile
const recalcRating = async (profileId) => {
  const result = await Review.aggregate([
    { $match: { profile: profileId } },
    { $group: { _id: '$profile', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const avg   = result[0]?.avg   || 0;
  const count = result[0]?.count || 0;
  await Profile.findByIdAndUpdate(profileId, {
    avgRating:    Math.round(avg * 10) / 10,
    totalReviews: count
  });
};

// POST /api/reviews/:profileId
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const profileId = req.params.profileId;

    const profile = await Profile.findById(profileId);
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    // cannot review own profile
    if (profile.user.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot review your own profile' });

    // upsert — update if already reviewed
    await Review.findOneAndUpdate(
      { profile: profileId, reviewer: req.user._id },
      { rating, comment },
      { upsert: true, new: true, runValidators: true }
    );

    await recalcRating(profile._id);
    res.status(201).json({ message: 'Review submitted' });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You have already reviewed this profile' });
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/:profileId
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ profile: req.params.profileId })
      .populate('reviewer', 'name role')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/reviews/:profileId  (own review only)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      profile:  req.params.profileId,
      reviewer: req.user._id
    });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await recalcRating(req.params.profileId);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { addReview, getReviews, deleteReview };

const express = require('express');
const router  = express.Router();
const { followUser, unfollowUser, getFollowStatus, getMyFollowing } = require('../controllers/followController');
const { protect } = require('../middleware/authMiddleware');

router.get('/my/following',    protect, getMyFollowing);
router.get('/:userId/status',  protect, getFollowStatus);
router.post('/:userId',        protect, followUser);
router.delete('/:userId',      protect, unfollowUser);

module.exports = router;

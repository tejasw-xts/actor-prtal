const express = require('express');
const router  = express.Router();
const { addReview, getReviews, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get   ('/:profileId',  getReviews);
router.post  ('/:profileId',  protect, addReview);
router.delete('/:profileId',  protect, deleteReview);

module.exports = router;

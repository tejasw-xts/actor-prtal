const express = require('express');
const router  = express.Router();
const { getStats, getAllUsers, updateProfileStatus, deleteUser } = require('../controllers/adminController');
const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.use(protect, adminOnly); // all admin routes require login + isAdmin

router.get('/stats',                  getStats);
router.get('/users',                  getAllUsers);
router.put('/profiles/:id/status',    updateProfileStatus);
router.delete('/users/:id',           deleteUser);

module.exports = router;

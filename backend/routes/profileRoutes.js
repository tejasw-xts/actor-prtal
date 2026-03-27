const express = require('express');
const router = express.Router();
const {
  getMyProfile, updateProfile, uploadProfileImage, uploadGalleryImages,
  getAllProfiles, getProfileById, deleteGalleryImage, uploadVideoReel,
  uploadResume, getRecentlyJoined, requestVerification,
  getFeaturedProfiles, getSimilarProfiles, getMapProfiles
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { upload, uploadVideo, uploadResume: resumeUpload } = require('../middleware/uploadMiddleware');

// existing
router.get('/',                 getAllProfiles);
router.get('/recent',           getRecentlyJoined);
router.get('/featured',         getFeaturedProfiles);
router.get('/map',              getMapProfiles);
router.get('/me',               protect, getMyProfile);
router.put('/me',               protect, updateProfile);
router.post('/me/avatar',       protect, upload.single('profileImage'),   uploadProfileImage);
router.post('/me/gallery',      protect, upload.array('gallery', 10),     uploadGalleryImages);
router.get('/:id',              getProfileById);
router.get('/:id/similar',      getSimilarProfiles);

// new
router.delete('/me/gallery',    protect, deleteGalleryImage);
router.post('/me/video',        protect, uploadVideo.single('videoReel'), uploadVideoReel);
router.post('/me/resume',       protect, resumeUpload.single('resume'),   uploadResume);
router.post('/me/verify',       protect, requestVerification);

module.exports = router;

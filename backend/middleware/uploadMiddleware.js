const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  }
});

const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  ext && mime ? cb(null, true) : cb(new Error('Images only (jpeg, jpg, png, webp)'));
};

const videoFilter = (req, file, cb) => {
  const allowed = /mp4|mov|avi|mkv|webm/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  ext ? cb(null, true) : cb(new Error('Video only (mp4, mov, avi, mkv, webm)'));
};

const resumeFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  ext === '.pdf' ? cb(null, true) : cb(new Error('PDF only'));
};

const upload       = multer({ storage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadVideo  = multer({ storage, fileFilter: videoFilter,  limits: { fileSize: 100 * 1024 * 1024 } });
const uploadResume = multer({ storage, fileFilter: resumeFilter, limits: { fileSize: 5 * 1024 * 1024 } });

module.exports = { upload, uploadVideo, uploadResume };

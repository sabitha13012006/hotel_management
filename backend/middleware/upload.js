const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOADS_DIR = path.resolve(__dirname, '../uploads');
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

// Ensure uploads directory exists on a fresh clone
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const validMime = ALLOWED_MIME_TYPES.includes(file.mimetype);
  const validExt = ALLOWED_EXTENSIONS.includes(ext);

  if (!validMime || !validExt) {
    const err = new Error('Image must be a JPG, PNG, or WEBP file.');
    err.statusCode = 400;
    return cb(err, false);
  }

  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

function uploadHotelImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: 'Validation failed.',
          errors: { image: 'Image must be 2 MB or smaller.' },
        });
      }
      return res.status(400).json({
        message: 'Validation failed.',
        errors: { image: err.message || 'Invalid image upload.' },
      });
    }

    return res.status(err.statusCode || 400).json({
      message: 'Validation failed.',
      errors: { image: err.message || 'Invalid image file.' },
    });
  });
}

function removeUploadedFile(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return;
  if (!imagePath.startsWith('/uploads/')) return;

  const fileName = path.basename(imagePath);
  if (!fileName || fileName === '.gitkeep') return;

  const fullPath = path.resolve(UPLOADS_DIR, fileName);
  // Safety check: only ever delete files inside backend/uploads/
  if (!fullPath.startsWith(`${UPLOADS_DIR}${path.sep}`)) return;

  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error('Failed to remove image file:', fullPath, err.message);
  }
}

module.exports = {
  UPLOADS_DIR,
  uploadHotelImage,
  removeUploadedFile,
};

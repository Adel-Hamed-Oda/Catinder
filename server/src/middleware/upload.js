const fs = require('fs');
const path = require('path');
const multer = require('multer');

const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename(_req, file, cb) {
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `cat-${unique}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  if (file.mimetype in ALLOWED_MIME_TO_EXT) {
    cb(null, true);
  } else {
    const err = new Error(
      'Only JPG, PNG, WEBP, GIF, or AVIF image files are allowed.'
    );
    err.status = 400;
    cb(err);
  }
}

const uploadCatImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max
});

function deleteUploadedFileIfLocal(imageUrl) {
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith('/uploads/')) {
    return;
  }
  const filename = path.basename(imageUrl);
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.unlink(fullPath, () => {});
}

module.exports = {
  UPLOADS_DIR,
  uploadCatImage,
  deleteUploadedFileIfLocal,
};

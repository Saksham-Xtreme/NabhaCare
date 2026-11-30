import path from 'path';
import multer from 'multer';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FILE_SPECS = {
  jpg: { mimeTypes: ['image/jpeg'], resourceType: 'image' },
  jpeg: { mimeTypes: ['image/jpeg'], resourceType: 'image' },
  png: { mimeTypes: ['image/png'], resourceType: 'image' },
  pdf: { mimeTypes: ['application/pdf'], resourceType: 'raw' },
};

/**
 * Sanitize an uploaded filename to prevent path traversal and unsafe characters.
 */
const sanitizeFilename = (rawName) => {
  if (!rawName || typeof rawName !== 'string') {
    return 'document';
  }
  // Take only the base name to strip any directory segments
  const base = path.basename(rawName.replace(/\\/g, '/'));
  // Remove null bytes, control chars, and path traversal sequences
  const cleaned = base
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/\.\.+/g, '.')
    .trim();

  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return 'document';
  }

  return cleaned.slice(0, 255);
};

/**
 * Validate buffer magic bytes against the expected format.
 */
const hasValidMagicBytes = (buffer, format) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return false;
  }

  if (format === 'jpg' || format === 'jpeg') {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (format === 'png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (format === 'pdf') {
    return (
      buffer.length >= 5 &&
      buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    );
  }

  return false;
};

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const ext = path
      .extname(file.originalname || '')
      .replace('.', '')
      .toLowerCase();
    const spec = ALLOWED_FILE_SPECS[ext];

    if (!spec) {
      const err = new Error(
        'Unsupported file extension. Allowed formats: JPG, JPEG, PNG, PDF.'
      );
      err.statusCode = 400;
      return cb(err);
    }

    const mime = (file.mimetype || '').toLowerCase();
    if (!spec.mimeTypes.includes(mime)) {
      const err = new Error(
        `MIME type "${file.mimetype}" does not match file extension ".${ext}".`
      );
      err.statusCode = 400;
      return cb(err);
    }

    cb(null, true);
  },
});

const uploadSingleMiddleware = upload.single('file');

/**
 * Express middleware that handles single-file upload, Multer errors,
 * empty-file rejection, filename sanitization, and magic-byte validation.
 */
export const uploadMedicalDocument = (req, res, next) => {
  uploadSingleMiddleware(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size exceeds the 10 MB limit.',
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: 'Only one file can be uploaded per request under field "file".',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error.',
        });
      }

      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || 'Invalid file upload.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'A file is required under field "file".',
      });
    }

    if (!req.file.buffer || req.file.size === 0 || req.file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Uploaded file is empty.',
      });
    }

    const ext = path
      .extname(req.file.originalname || '')
      .replace('.', '')
      .toLowerCase();
    const spec = ALLOWED_FILE_SPECS[ext];

    if (!spec || !hasValidMagicBytes(req.file.buffer, ext)) {
      return res.status(400).json({
        success: false,
        message: 'File content does not match the declared file format.',
      });
    }

    req.fileMeta = {
      format: ext,
      mimeType: req.file.mimetype.toLowerCase(),
      resourceType: spec.resourceType,
      originalFilename: sanitizeFilename(req.file.originalname),
      bytes: req.file.buffer.length,
    };

    next();
  });
};

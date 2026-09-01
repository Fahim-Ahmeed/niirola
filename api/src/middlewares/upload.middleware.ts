import multer from 'multer';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 10;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const storage = multer.memoryStorage();

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and AVIF are allowed.'));

    return;
  }

  cb(null, true);
};

const multerOptions: multer.Options = {
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
    fields: 10,
    parts: MAX_FILES + 10,
  },

  fileFilter,
};

export const uploadImage = multer({
  ...multerOptions,

  limits: {
    ...multerOptions.limits,
    files: 1,
  },
});

export const uploadImages = multer(multerOptions);

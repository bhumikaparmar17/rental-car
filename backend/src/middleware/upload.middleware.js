import multer from 'multer';
import { ApiError } from '../components/ApiError.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Checks the first bytes of the file itself; the name and MIME type can be faked.
function hasImageSignature(buffer) {
  const isJpeg = buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer.subarray(0, 8).equals(PNG_SIGNATURE);
  const isWebp =
    buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP';
  return isJpeg || isPng || isWebp;
}

const imageFilter = (req, file, done) =>
  ALLOWED_MIME_TYPES.includes(file.mimetype)
    ? done(null, true)
    : done(new ApiError(400, 'Only JPG, PNG and WEBP images are allowed'));

const parseSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
  fileFilter: imageFilter,
}).single('image');

const parseLicence = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 2, fields: 2, fieldSize: 1000 },
  fileFilter: imageFilter,
}).fields([
  { name: 'front', maxCount: 1 },
  { name: 'back', maxCount: 1 },
]);

function toUploadError(error, hint = 'Send exactly one image in the "image" field') {
  if (error instanceof ApiError) return error;
  if (error.code === 'LIMIT_FILE_SIZE') return new ApiError(413, 'Image must be 5 MB or smaller');
  return new ApiError(400, hint);
}

const badContent = () => new ApiError(400, 'File content is not a JPG, PNG or WEBP image');

// Licence number and expiry date as text, with optional "front" and "back" images.
// Leaves req.files as { front?: Buffer, back?: Buffer }.
export function licenceUpload(req, res, next) {
  if (!req.is('multipart/form-data')) {
    return next(new ApiError(400, 'Send the licence as multipart/form-data'));
  }
  return parseLicence(req, res, (error) => {
    if (error) {
      return next(toUploadError(error, 'Send licenceNumber, expiryDate, front and back only'));
    }
    const files = {};
    for (const [side, [file]] of Object.entries(req.files ?? {})) {
      if (!hasImageSignature(file.buffer)) return next(badContent());
      files[side] = file.buffer;
    }
    req.files = files;
    return next();
  });
}

export function vehicleImageUpload(req, res, next) {
  if (!req.is('multipart/form-data')) {
    return next(new ApiError(400, 'Send the image as multipart/form-data in the "image" field'));
  }
  return parseSingleImage(req, res, (error) => {
    if (error) return next(toUploadError(error));
    if (!req.file) return next(new ApiError(400, 'Send exactly one image in the "image" field'));
    if (!hasImageSignature(req.file.buffer)) {
      return next(new ApiError(400, 'File content is not a JPG, PNG or WEBP image'));
    }
    return next();
  });
}

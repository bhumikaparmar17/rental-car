// Vehicle images are public. Licence documents are private and only reachable
// through short-lived signed URLs.
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../components/ApiError.js';

const VEHICLE_FOLDER = 'crowndrive/vehicles';
const LICENCE_FOLDER = 'crowndrive/licences';
const LICENCE_URL_SECONDS = 5 * 60;

async function upload(buffer, options) {
  if (!isCloudinaryConfigured) throw new ApiError(503, 'Image uploads are not configured');

  try {
    return await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { ...options, resource_type: 'image', allowed_formats: ['jpg', 'png', 'webp'] },
        (error, uploaded) => (error ? reject(error) : resolve(uploaded))
      );
      stream.end(buffer);
    });
  } catch (error) {
    console.error(`Cloudinary upload failed (${error.http_code ?? error.name})`);
    if (error.http_code === 400) throw new ApiError(400, 'The image could not be processed');
    throw new ApiError(502, 'Image upload failed. Please try again.');
  }
}

export async function uploadVehicleImage(buffer) {
  const result = await upload(buffer, { folder: VEHICLE_FOLDER });
  return { imageUrl: result.secure_url, publicId: result.public_id };
}

// "authenticated" assets cannot be opened without a signature. Returns the
// reference to store: the public id with its format.
export async function uploadLicenceImage(buffer) {
  const result = await upload(buffer, { folder: LICENCE_FOLDER, type: 'authenticated' });
  return `${result.public_id}.${result.format}`;
}

const splitReference = (reference) => {
  const dot = reference.lastIndexOf('.');
  return [reference.slice(0, dot), reference.slice(dot + 1)];
};

export function licenceImageUrl(reference) {
  if (!reference || !isCloudinaryConfigured) return null;
  const [publicId, format] = splitReference(reference);
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: 'image',
    type: 'authenticated',
    expires_at: Math.floor(Date.now() / 1000) + LICENCE_URL_SECONDS,
  });
}

// Cleanup never fails the request; a leftover asset is logged for manual removal.
export async function deleteImage(publicId, options) {
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true, ...options });
  } catch (error) {
    console.error(`Cloudinary cleanup failed for ${publicId} (${error.http_code ?? error.name})`);
  }
}

export const deleteLicenceImage = (reference) =>
  deleteImage(splitReference(reference)[0], { type: 'authenticated' });

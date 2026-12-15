import { ApiError } from '../components/ApiError.js';

export function notFound(req, res, next) {
  next(new ApiError(404, 'Route not found'));
}

function toApiError(error) {
  if (error instanceof ApiError) return error;
  if (error.type === 'entity.parse.failed') return new ApiError(400, 'Invalid JSON body');
  if (error.type === 'entity.too.large') return new ApiError(413, 'Request body is too large');
  if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
    return new ApiError(415, 'Unsupported charset or content encoding');
  }
  // Prisma error codes
  if (error.code === 'P2002') return new ApiError(409, 'A record with these details already exists');
  if (error.code === 'P2003') return new ApiError(409, 'This record is linked to other records');
  if (error.code === 'P2025') return new ApiError(404, 'Record not found');
  return null;
}

// Express recognises an error handler by its four arguments.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const known = toApiError(error);
  if (!known) {
    // Log the stack only, never the request body or headers.
    console.error(error.stack || error.message);
  }

  return res.status(known?.status ?? 500).json({
    success: false,
    message: known?.message ?? 'Internal server error',
    ...(known?.details && { details: known.details }),
  });
}

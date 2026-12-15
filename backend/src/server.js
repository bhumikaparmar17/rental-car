import { app } from './app.js';
import { prisma } from './config/db.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';

const REQUIRED_ENV = ['DATABASE_URL', 'CLIENT_URL', 'JWT_SECRET'];
const MIN_SECRET_LENGTH = 32;

const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
  process.exit(1);
}

if (process.env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
  console.error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`);
  process.exit(1);
}

if (!isCloudinaryConfigured) {
  console.warn('Cloudinary is not configured. Image uploads will not work.');
}

try {
  await prisma.$connect();
  console.log('Database connected.');
} catch (error) {
  // The Prisma error code is enough to diagnose and cannot contain the password.
  console.error(`Database connection failed (${error.errorCode ?? error.name}).`);
  process.exit(1);
}

const port = Number(process.env.PORT) || 5000;
const server = app.listen(port, (error) => {
  if (error) {
    console.error(`Could not start server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${port}/api/v1`);
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down.`);
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

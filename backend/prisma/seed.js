// Run explicitly with `npm run db:seed`. Safe to run repeatedly:
// it only creates missing records and never updates or deletes existing ones.
import bcrypt from 'bcrypt';
import { prisma } from '../src/config/db.js';

const LOCATIONS = ['Downtown Central Hub', 'Airport Terminal 1', 'Westside Business Park'];
const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;

async function seedLocations() {
  for (const name of LOCATIONS) {
    await prisma.location.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`Locations ready: ${LOCATIONS.length}`);
}

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD in .env');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== 'ADMIN') {
      throw new Error('ADMIN_EMAIL belongs to a non-admin account. Use a different email.');
    }
    console.log('Admin already exists. Left unchanged.');
    return;
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_INITIAL_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await prisma.user.create({ data: { name, email, passwordHash, role: 'ADMIN' } });
  console.log('Admin account created.');
}

try {
  await seedLocations();
  await seedAdmin();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

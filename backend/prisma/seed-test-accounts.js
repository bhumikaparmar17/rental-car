// Demo accounts. Run explicitly with `npm run db:seed:test`.
// Passwords come from DEMO_*_PASSWORD and are stored only as bcrypt hashes. Only the three
// demo accounts are touched: missing ones are created, a changed password is applied.
import { readdirSync } from 'node:fs';
import bcrypt from 'bcrypt';
import { demoPassword, isDemoLoginEnabled, TEST_ACCOUNTS } from '../src/components/testAccounts.js';
import { prisma } from '../src/config/db.js';

const BCRYPT_ROUNDS = 12;

function assertPasswords() {
  const passwords = Object.keys(TEST_ACCOUNTS).map(demoPassword);
  const valid = passwords.every((p) => p.length >= 8 && Buffer.byteLength(p) <= 72);
  if (!valid || new Set(passwords).size !== passwords.length) {
    throw new Error(
      'Set DEMO_CUSTOMER_PASSWORD, DEMO_DRIVER_PASSWORD and DEMO_ADMIN_PASSWORD in .env: 8 to 72 characters, all different.'
    );
  }
}

async function assertMigrated() {
  const expected = readdirSync(new URL('./migrations', import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  let applied;
  try {
    applied = await prisma.$queryRaw`
      SELECT migration_name FROM _prisma_migrations
      WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  } catch {
    throw new Error(
      'Could not read the migration history. Check DATABASE_URL and run "npm run db:deploy" first.'
    );
  }

  const done = new Set(applied.map((row) => row.migration_name));
  const missing = expected.filter((name) => !done.has(name));
  if (missing.length) {
    throw new Error(`Migration not applied: ${missing.join(', ')}. Run "npm run db:deploy" first.`);
  }
}

async function seedTestAccounts() {
  const accounts = Object.entries(TEST_ACCOUNTS);

  // Check all three before changing anything
  const existing = new Map();
  for (const [, account] of accounts) {
    const user = await prisma.user.findUnique({
      where: { email: account.email },
      select: { role: true, passwordHash: true },
    });
    if (user && user.role !== account.role) {
      throw new Error(`${account.email} already exists with another role. Nothing was changed.`);
    }
    existing.set(account.email, user);
  }

  for (const [key, account] of accounts) {
    const password = demoPassword(key);
    const user = existing.get(account.email);
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      console.log(`${account.role}: already set up.`);
      continue;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    if (user) {
      await prisma.user.update({ where: { email: account.email }, data: { passwordHash } });
      console.log(`${account.role}: password updated.`);
      continue;
    }
    await prisma.user.create({
      data: {
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        // The driver starts unverified (licence "Not Submitted"), with no assignments
        ...(account.role === 'DRIVER' && { driverProfile: { create: {} } }),
      },
    });
    console.log(`${account.role}: created (${account.email}).`);
  }
}

try {
  if (!isDemoLoginEnabled()) {
    throw new Error('Set ENABLE_DEMO_LOGIN=true and NODE_ENV=development first.');
  }
  assertPasswords();
  await assertMigrated();
  await seedTestAccounts();
} catch (error) {
  console.error(`Demo account setup stopped: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

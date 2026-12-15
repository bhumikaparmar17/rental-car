import bcrypt from 'bcrypt';
import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';
import { PASSWORD_MAX_BYTES } from '../components/validators.js';
import { PUBLIC_USER_FIELDS } from './user.service.js';

const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', BCRYPT_ROUNDS);

export async function registerCustomer({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    return await prisma.user.create({
      // Public registration always creates a customer.
      data: { name, email, passwordHash, role: 'CUSTOMER' },
      select: PUBLIC_USER_FIELDS,
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new ApiError(409, 'An account with this email already exists. Please sign in.');
    }
    throw error;
  }
}

// expectedRole is only a check for the role tab on the login screen; it grants nothing.
export async function verifyCredentials({ email, password, expectedRole }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { ...PUBLIC_USER_FIELDS, passwordHash: true },
  });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  const valid =
    user &&
    matches &&
    Buffer.byteLength(password) <= PASSWORD_MAX_BYTES &&
    (!expectedRole || expectedRole === user.role);

  if (!valid) throw new ApiError(401, 'Invalid email or password');

  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

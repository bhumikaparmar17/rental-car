import bcrypt from 'bcrypt';
import { prisma } from '../config/db.js';
import { ApiError } from '../components/ApiError.js';

const BCRYPT_ROUNDS = 12;

// The only user columns that ever leave the API. passwordHash is not listed.
export const PUBLIC_USER_FIELDS = {
  id: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  role: true,
};

export function findPublicUser(id) {
  return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_FIELDS });
}

// 400 rather than 401 for a wrong password, so that the session is not ended
export async function changePassword(id, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({ where: { id }, select: { passwordHash: true } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id }, data: { passwordHash }, select: { id: true } });
}

export async function updateProfile(id, data) {
  try {
    return await prisma.user.update({ where: { id }, data, select: PUBLIC_USER_FIELDS });
  } catch (error) {
    if (error.code === 'P2002') throw new ApiError(409, 'Another account already uses this email');
    throw error;
  }
}

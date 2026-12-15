import { PrismaClient } from '@prisma/client';

// Single shared client. Import this instead of creating new PrismaClient instances.
export const prisma = new PrismaClient();

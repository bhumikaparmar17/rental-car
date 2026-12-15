import { randomBytes } from 'node:crypto';

// Random, so references cannot be guessed or collide under parallel requests
export const generateReference = () => `BK-${randomBytes(4).toString('hex').toUpperCase()}`;

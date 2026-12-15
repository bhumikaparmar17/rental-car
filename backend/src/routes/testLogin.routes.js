// Demo login: hands the login page the email and password of a dedicated demo account.
// Signing in then goes through the normal /auth/login, with its password and role checks.
// Only the three DEMO_*_PASSWORD values can ever be returned.
import { Router } from 'express';
import { ApiError } from '../components/ApiError.js';
import { sendSuccess } from '../components/ApiResponse.js';
import { demoPassword, isDemoLoginEnabled, TEST_ACCOUNTS } from '../components/testAccounts.js';
import { prisma } from '../config/db.js';

export const testLoginRouter = Router();

testLoginRouter.use((req, res, next) => {
  // Leaving the router gives the ordinary 404, as if these routes did not exist
  if (!isDemoLoginEnabled()) return next('router');
  res.set('Cache-Control', 'no-store');
  next();
});

// Lets the login page decide whether to show the button
testLoginRouter.get('/', (req, res) => sendSuccess(res, { enabled: true }));

for (const [key, account] of Object.entries(TEST_ACCOUNTS)) {
  testLoginRouter.get(`/credentials/${key}`, async (req, res) => {
    const password = demoPassword(key);
    const user = await prisma.user.findUnique({
      where: { email: account.email },
      select: { role: true },
    });
    if (!password || user?.role !== account.role) {
      throw new ApiError(409, 'The demo account is not set up yet.');
    }
    sendSuccess(res, { email: account.email, password });
  });
}

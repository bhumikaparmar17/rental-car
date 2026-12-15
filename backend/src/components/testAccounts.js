// Demo login. Shared by the routes and the demo-account seed script.
// Passwords are never written in code: they come from DEMO_*_PASSWORD in the environment.
export const TEST_ACCOUNTS = {
  customer: { email: 'test.customer@crowndrive.test', name: 'Test Customer', role: 'CUSTOMER' },
  admin: { email: 'test.admin@crowndrive.test', name: 'Test Admin', role: 'ADMIN' },
  driver: { email: 'test.driver@crowndrive.test', name: 'Test Driver', role: 'DRIVER' },
};

export const demoPassword = (key) => process.env[`DEMO_${key.toUpperCase()}_PASSWORD`] || '';

// Development only: needs both the switch and a development or test NODE_ENV, so it stays
// off in production whatever ENABLE_DEMO_LOGIN says.
export const isDemoLoginEnabled = () =>
  process.env.ENABLE_DEMO_LOGIN === 'true' &&
  ['development', 'test'].includes(process.env.NODE_ENV);

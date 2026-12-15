// Fills the login form with the demo account of the selected role. It does not sign in.
// Two ways to get the account:
// - Development: the button appears only if the backend has demo login enabled, and the
//   backend hands out the credentials.
// - Public demo site: when the build has VITE_PUBLIC_DEMO=true, the accounts come from the
//   build itself and the backend is not asked. Those passwords are visible to every visitor.
import { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useGetDemoCredentialsMutation, useGetDemoLoginStatusQuery } from '../../services/api';
import { Button } from './Button';

const PUBLIC_DEMO = import.meta.env.VITE_PUBLIC_DEMO === 'true';
// Written so that a normal build leaves these accounts out of the bundle completely
const PUBLIC_ACCOUNTS = PUBLIC_DEMO
  ? {
      admin: { email: 'test.admin@crowndrive.test', password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD },
      driver: { email: 'test.driver@crowndrive.test', password: import.meta.env.VITE_DEMO_DRIVER_PASSWORD },
      customer: {
        email: 'test.customer@crowndrive.test',
        password: import.meta.env.VITE_DEMO_CUSTOMER_PASSWORD,
      },
    }
  : {};

// role is null when there is nothing to fill (the register form)
export function DemoLoginButton({ role, disabled, onFill }) {
  const backendEnabled =
    useGetDemoLoginStatusQuery(undefined, { skip: PUBLIC_DEMO }).data?.enabled === true;
  const publicAccount = PUBLIC_ACCOUNTS[role];
  const enabled = PUBLIC_DEMO ? Boolean(publicAccount?.password) : backendEnabled;
  const [getCredentials] = useGetDemoCredentialsMutation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const selected = useRef(role);
  selected.current = role;

  useEffect(() => setError(''), [role]);

  if (!enabled || !role) return null;

  const fill = async () => {
    if (PUBLIC_DEMO) {
      onFill(publicAccount);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const credentials = await getCredentials(role).unwrap();
      // The role tab may have changed while waiting
      if (selected.current === role) onFill(credentials);
    } catch (err) {
      if (selected.current === role) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        className="w-full !text-red-600 hover:!text-red-700 !bg-gradient-to-r !from-red-50/90 !via-white !to-red-50/90 hover:!from-red-100/75 hover:!to-red-50 !border-red-200 hover:!border-red-300 font-semibold shadow-sm hover:shadow-[0_4px_12px_rgba(220,38,38,0.12)]"
        loading={loading}
        disabled={disabled}
        onClick={fill}
      >
        <KeyRound className="w-3.5 h-3.5" />
        <span>Demo Login</span>
      </Button>
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}
    </div>
  );
}

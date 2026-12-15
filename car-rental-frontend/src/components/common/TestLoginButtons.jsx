// Fills the login form with the demo account of the selected role. It does not sign in.
// The button appears only if the backend has demo login enabled.
import { useEffect, useRef, useState } from 'react';
import { useGetDemoCredentialsMutation, useGetDemoLoginStatusQuery } from '../../services/api';
import { Button } from './Button';

// role is null when there is nothing to fill (the register form)
export function DemoLoginButton({ role, disabled, onFill }) {
  const enabled = useGetDemoLoginStatusQuery().data?.enabled === true;
  const [getCredentials] = useGetDemoCredentialsMutation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const selected = useRef(role);
  selected.current = role;

  useEffect(() => setError(''), [role]);

  if (!enabled || !role) return null;

  const fill = async () => {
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
        className="w-full"
        loading={loading}
        disabled={disabled}
        onClick={fill}
      >
        Demo Login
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

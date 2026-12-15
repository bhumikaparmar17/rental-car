import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useLoginMutation, useRegisterMutation } from '../services/api';
import { useToast } from '../app/ToastContext';
import { Button } from '../components/common/Button';
import { DemoLoginButton } from '../components/common/TestLoginButtons';
import { FormField, inputClassName } from '../components/common/FormField';
import { LUXURY_EASE } from '../components/common/MotionPrimitives';
import loginCarsBg from '../assets/images/login-cars-bg.jpg';

const ROLES = [
  { id: 'admin', label: 'Admin' },
  { id: 'driver', label: 'Driver' },
  { id: 'customer', label: 'Customer' },
];

export function LoginPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const redirectTo = location.state?.from;

  const isInitialRegister = initialMode === 'register';
  const [role, setRole] = useState(redirectTo || isInitialRegister ? 'customer' : 'admin');
  const [customerRegister, setCustomerRegister] = useState(isInitialRegister);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const toggleCustomerMode = (nextRegister) => {
    setCustomerRegister(nextRegister);
    setShowPassword(false);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setShowPassword(false);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  const [login] = useLoginMutation();
  const [registerAccount] = useRegisterMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    const isRegister = role === 'customer' && customerRegister;
    try {
      // Where to go is decided by the role the server returns, not the selected tab.
      // The role is only a check against the selected tab; the server decides the real role
      const { user } = await (isRegister
        ? registerAccount({ name, email, password })
        : login({ email, password, role: role.toUpperCase() })
      ).unwrap();
      const session = { role: user.role.toLowerCase() };
      if (session.role === 'admin') {
        showToast('Signed in as Admin.', 'success');
        navigate('/admin');
      } else if (session.role === 'driver') {
        showToast('Signed in to Driver Portal.', 'success');
        navigate('/driver');
      } else {
        showToast(
          isRegister ? 'Account created.' : 'Signed in as Customer.',
          'success'
        );
        navigate(redirectTo || '/customer');
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-obsidian flex items-center justify-center overflow-hidden px-4 pt-16 pb-8 sm:py-6">
      {/* Back to Landing Page */}
      <Link
        to="/"
        aria-label="Back to Home"
        className="absolute top-5 left-5 z-20 h-9 w-9 rounded-lg border border-border-warm bg-surface/95 backdrop-blur-sm flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian shadow-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
      </Link>

      {/* Lowered-opacity animated car fleet background */}
      <img
        src={loginCarsBg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-40 animate-bg-pan pointer-events-none select-none"
      />
      {/* Warm Satin Brass ambient glow + Prussian vignette */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at center, rgba(197, 162, 93, 0.24) 0%, rgba(15, 34, 54, 0.55) 62%, rgba(15, 34, 54, 0.85) 100%)',
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Compact popup-style login card with subtle brass glow */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: LUXURY_EASE }}
        className="relative z-10 w-full max-w-[360px] rounded-xl border border-gold/40 bg-surface/95 backdrop-blur-sm p-5 shadow-[0_0_55px_rgba(197,162,93,0.22)] space-y-3.5"
      >
        <div className="text-center space-y-0.5">
          <p className="font-display text-xl font-semibold text-navy">CrownDrive</p>
          <h1 className="text-sm font-semibold text-charcoal">
            {role === 'customer' && customerRegister
              ? 'Create Customer Account'
              : 'Sign In to Your Account'}
          </h1>
          <p className="text-[11px] text-slate-muted">Select your role to continue</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-ivory p-1 border border-border-warm">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => handleRoleChange(r.id)}
              className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                role === r.id
                  ? 'bg-navy text-ivory'
                  : 'text-slate-muted hover:text-navy'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5">
          {role === 'customer' && customerRegister && (
            <FormField label="Full name">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={inputClassName}
                required
              />
            </FormField>
          )}

          <FormField label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                role === 'driver'
                  ? 'Enter email created by Admin'
                  : 'you@example.com'
              }
              className={inputClassName}
              required
            />
          </FormField>

          <FormField label="Password">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={`${inputClassName} pr-10`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-muted hover:text-navy cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          {role === 'driver' && (
            <p className="text-xs text-slate-muted">
              Drivers sign in using the Email and Password created by Admin in the Drivers panel.
            </p>
          )}

          <Button type="submit" variant="primary" className="w-full" loading={submitting}>
            {role === 'customer' && customerRegister
              ? 'Create Account'
              : `Sign In as ${ROLES.find((r) => r.id === role)?.label}`}
          </Button>

          <DemoLoginButton
            role={role === 'customer' && customerRegister ? null : role}
            disabled={submitting}
            onFill={(demo) => {
              setEmail(demo.email);
              setPassword(demo.password);
              setError('');
            }}
          />
        </form>

        {role === 'customer' && (
          <div className="text-center text-xs text-slate-muted">
            {customerRegister ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => toggleCustomerMode(false)}
                  className="text-navy font-medium hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                New customer?{' '}
                <button
                  type="button"
                  onClick={() => toggleCustomerMode(true)}
                  className="text-navy font-medium hover:underline cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

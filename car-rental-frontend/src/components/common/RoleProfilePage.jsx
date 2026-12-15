import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useUpdateProfileMutation } from '../../services/api';
import { selectProfile } from '../../services/authSlice';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from './PageHeader';
import { Button } from './Button';
import { ChangePasswordForm } from './ChangePasswordForm';
import { FormField, inputClassName } from './FormField';
import { PageTransition } from './MotionPrimitives';

export function RoleProfilePage({ role }) {
  const { showToast } = useToast();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const profile = useSelector(selectProfile);
  const [updateProfile] = useUpdateProfileMutation();

  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');

  useEffect(() => {
    setName(profile?.name || '');
    setEmail(profile?.email || '');
    setPhone(profile?.phone || '');
    setAddress(profile?.address || '');
  }, [profile?.id, profile?.name, profile?.email, profile?.phone, profile?.address]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile(
        role === 'admin'
          ? { name, email }
          : role === 'driver'
          ? { name, email, phone }
          : { name, email, phone, address }
      ).unwrap();
      showToast('Profile updated.', 'success');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="My Profile"
        description="Manage your account details."
      />

      <form
        onSubmit={handleSave}
        className="max-w-lg rounded-xl border border-border-warm bg-surface p-5 space-y-4"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <FormField label="Full name">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClassName}
            required
          />
        </FormField>

        <FormField label="Email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            required
          />
        </FormField>

        {(role === 'driver' || role === 'customer') && (
          <FormField label="Phone">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClassName}
              required
            />
          </FormField>
        )}

        {role === 'customer' && (
          <FormField label="Address">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClassName}
            />
          </FormField>
        )}

        <Button type="submit" variant="primary" loading={saving}>
          Save Profile
        </Button>
      </form>

      <ChangePasswordForm />
    </PageTransition>
  );
}

import { useState } from 'react';
import { useChangePasswordMutation } from '../../services/api';
import { useToast } from '../../app/ToastContext';
import { Button } from './Button';
import { FormField, inputClassName } from './FormField';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };
const FIELDS = [
  { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
];

export function ChangePasswordForm() {
  const { showToast } = useToast();
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirm) {
      setError('The new passwords do not match.');
      return;
    }
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      }).unwrap();
      setForm(EMPTY);
      showToast('Password changed.', 'success');
    } catch (err) {
      setError(err.message || 'Could not change the password.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg rounded-xl border border-border-warm bg-surface p-5 space-y-4"
    >
      <h2 className="text-base font-semibold text-navy">Change Password</h2>
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}
      {FIELDS.map(({ name, label, autoComplete }) => (
        <FormField key={name} label={label}>
          <input
            type="password"
            value={form[name]}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            autoComplete={autoComplete}
            minLength={name === 'currentPassword' ? undefined : 8}
            className={inputClassName}
            required
          />
        </FormField>
      ))}
      <Button type="submit" variant="secondary" loading={isLoading}>
        Change Password
      </Button>
    </form>
  );
}

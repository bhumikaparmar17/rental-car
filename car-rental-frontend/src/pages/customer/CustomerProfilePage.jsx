import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useUpdateProfileMutation } from '../../services/api';
import { selectProfile } from '../../services/authSlice';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { ChangePasswordForm } from '../../components/common/ChangePasswordForm';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CustomerProfilePage() {
  const { showToast } = useToast();
  const customer = useSelector(selectProfile);
  const [updateProfile] = useUpdateProfileMutation();

  const [name, setName] = useState(customer.name || '');
  const [email, setEmail] = useState(customer.email || '');
  const [phone, setPhone] = useState(customer.phone || '');
  const [address, setAddress] = useState(customer.address || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, email, phone, address }).unwrap();
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="My Profile"
        description="Manage your contact details and address for weekly rentals."
      />

      <form
        onSubmit={handleSave}
        className="max-w-lg rounded-xl border border-border-warm bg-surface p-5 space-y-4"
      >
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
        <FormField label="Phone">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            required
          />
        </FormField>
        <FormField label="Address">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, city, suite"
            className={inputClassName}
          />
        </FormField>
        <Button type="submit" variant="primary" loading={saving}>
          Save Profile
        </Button>
      </form>

      <ChangePasswordForm />
    </PageTransition>
  );
}

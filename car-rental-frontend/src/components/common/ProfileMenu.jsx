import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Settings, LogOut } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useUpdateProfileMutation } from '../../services/api';
import { selectProfile } from '../../services/authSlice';
import { useLogout } from '../../hooks/useLogout';
import { useToast } from '../../app/ToastContext';
import { Modal } from './Modal';
import { Button } from './Button';
import { FormField, inputClassName } from './FormField';
import { LUXURY_EASE } from './MotionPrimitives';

export function ProfileMenu({ role }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const profile = useSelector(selectProfile);
  const [updateProfile] = useUpdateProfileMutation();
  const logout = useLogout();

  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
  });

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const openSettings = () => {
    setError('');
    setForm({
      name: profile?.name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
    });
    setMenuOpen(false);
    setSettingsOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      // Each role can change only the fields its form shows
      const { name, email, phone, address } = form;
      await updateProfile(
        role === 'admin'
          ? { name, email }
          : role === 'driver'
          ? { name, email, phone }
          : { name, email, phone, address }
      ).unwrap();
      setSettingsOpen(false);
      showToast('Profile settings updated.', 'success');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const initials = (profile?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-border-warm bg-surface-warm px-2.5 py-1.5 text-xs hover:border-gold/70 transition-colors cursor-pointer"
        aria-expanded={menuOpen}
      >
        <span className="h-6 w-6 rounded-full bg-obsidian text-gold font-semibold text-[11px] flex items-center justify-center shrink-0">
          {initials}
        </span>
        <span className="hidden sm:inline font-medium text-obsidian max-w-[140px] truncate">
          {profile?.name}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-muted transition-transform duration-150 ${
            menuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            className="absolute right-0 mt-2 w-48 rounded-xl border border-border-warm bg-surface shadow-xl py-1.5 z-50"
          >
            <div className="px-3 py-2 border-b border-border-warm">
              <p className="text-xs font-semibold text-obsidian truncate">{profile?.name}</p>
              <p className="text-[11px] text-slate-muted truncate">{profile?.email}</p>
            </div>

            <button
              type="button"
              onClick={openSettings}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-charcoal hover:bg-ivory transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-gold-dark" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Profile Settings"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <FormField label="Full name">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClassName}
              required
            />
          </FormField>

          <FormField label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClassName}
              required
            />
          </FormField>

          {(role === 'driver' || role === 'customer') && (
            <FormField label="Phone">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
          )}

          {role === 'customer' && (
            <FormField label="Address">
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClassName}
              />
            </FormField>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

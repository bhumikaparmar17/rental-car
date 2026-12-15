import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Plus, X } from 'lucide-react';
import {
  useCreateDriverMutation,
  useGetDriverQuery,
  useGetDriversQuery,
  useUpdateDriverMutation,
  useUpdateDriverVerificationMutation,
} from '../../services/api';
import { useDebounced } from '../../hooks/useDebounced';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { DriverVerificationStatus, StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { LUXURY_EASE, PageTransition } from '../../components/common/MotionPrimitives';

export function AdminDriversPage() {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newDriver, setNewDriver] = useState({ name: '', email: '', phone: '', password: '' });
  const [editOpen, setEditOpen] = useState(false);
  const [editDriver, setEditDriver] = useState({ id: '', name: '', email: '', phone: '', password: '' });
  const [formError, setFormError] = useState('');

  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState('');
  const [createDriver] = useCreateDriverMutation();
  const [updateDriver] = useUpdateDriverMutation();
  const [updateVerification] = useUpdateDriverVerificationMutation();
  const term = useDebounced(search.trim());
  const query = useGetDriversQuery({
    search: term,
    verificationStatus: verificationFilter,
    availability: availabilityFilter,
  });
  const drivers = query.data || [];

  // The licence images come with short-lived links, so they are asked for on demand
  const detail = useGetDriverQuery(selectedDriverId, { skip: !selectedDriverId });
  const selectedDriver = selectedDriverId ? detail.currentData || null : null;

  // Start from the saved note of whichever driver is open
  useEffect(() => setReason(selectedDriver?.notes || ''), [selectedDriver?.id, selectedDriver?.notes]);

  const handleCreateDriver = async (e) => {
    e.preventDefault();
    setFormError('');
    setBusy(true);
    try {
      const created = await createDriver(newDriver).unwrap();
      setNewDriver({ name: '', email: '', phone: '', password: '' });
      setAddOpen(false);
      showToast(`Driver ${created.name} created. They can now sign in with Email & Password.`, 'success');
    } catch (err) {
      setFormError(err.message || 'Could not create driver.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerification = async (driver, status) => {
    setBusy(true);
    try {
      // The version says which submission was reviewed
      await updateVerification({
        id: driver.id,
        status,
        licenceVersion: driver.licenceVersion,
        // An approval clears the earlier reason
        notes: status === 'Verified' ? '' : reason.trim(),
      }).unwrap();
      showToast(`Driver verification updated to ${status}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update verification.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailability = async (driver) => {
    const next = driver.availability === 'Available' ? 'Unavailable' : 'Available';
    try {
      await updateDriver({ id: driver.id, availability: next }).unwrap();
      showToast(`${driver.name} marked ${next}.`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not change availability.', 'error');
    }
  };

  const openEditDriver = (driver) => {
    setFormError('');
    setEditDriver({
      id: driver.id,
      name: driver.name,
      email: driver.email,
      phone: driver.phone || '',
      password: '',
    });
    setEditOpen(true);
  };

  const handleSaveEditDriver = async (e) => {
    e.preventDefault();
    setFormError('');
    setBusy(true);
    try {
      const { id, name, email, phone, password } = editDriver;
      // An empty box keeps the current password
      await updateDriver({ id, name, email, phone, ...(password && { password }) }).unwrap();
      setEditOpen(false);
      showToast('Driver details updated.', 'success');
    } catch (err) {
      setFormError(err.message || 'Could not update driver.');
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (r) => <span className="font-semibold text-navy">{r.name}</span>,
    },
    { key: 'phone', header: 'Phone' },
    {
      key: 'verificationStatus',
      header: 'Licence status',
      render: (r) => <DriverVerificationStatus status={r.verificationStatus} />,
    },
    { key: 'licenceExpiry', header: 'Expiry' },
    {
      key: 'effectiveAvailability',
      header: 'Availability',
      render: (r) => <StatusBadge status={r.effectiveAvailability} />,
    },
    {
      key: 'view',
      header: 'View',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedDriverId(r.id)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="Drivers & Verification"
        description="Create driver accounts, inspect licence submissions, and manage availability."
        action={
          <Button
            variant="gold"
            onClick={() => {
              setFormError('');
              setAddOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Add Driver
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search driver name, phone, licence..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputClassName} w-full sm:w-64`}
        />
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          className={`${inputClassName} w-full sm:w-48`}
        >
          <option value="All">All verification states</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
          <option value="Resubmission Required">Resubmission Required</option>
          <option value="Not Submitted">Not Submitted</option>
        </select>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className={`${inputClassName} w-full sm:w-44`}
        >
          <option value="All">All availability</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable
          columns={columns}
          data={drivers}
          onRowClick={(r) => setSelectedDriverId(r.id)}
          emptyMessage="No drivers found."
        />
      )}

      <AnimatePresence>
        {selectedDriver && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedDriverId(null)}
              className="fixed inset-0 z-40 bg-obsidian/45 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-surface border-l border-border-warm shadow-2xl flex flex-col"
              role="dialog"
              aria-modal="true"
              aria-label="Driver inspection drawer"
            >
              <div className="px-5 py-4 border-b border-border-warm bg-surface-warm flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-obsidian">{selectedDriver.name}</h2>
                  <p className="text-xs text-slate-muted mt-0.5">
                    {selectedDriver.email} · {selectedDriver.phone}
                  </p>
                  <p className="text-xs text-slate-muted mt-0.5">
                    Licence: {selectedDriver.licenceNumber || '—'} · Exp:{' '}
                    {selectedDriver.licenceExpiry || '—'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDriverId(null)}
                  className="p-1.5 rounded-md text-slate-muted hover:text-obsidian hover:bg-ivory transition-colors cursor-pointer"
                  aria-label="Close drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <DriverVerificationStatus status={selectedDriver.verificationStatus} />
                  <StatusBadge status={selectedDriver.effectiveAvailability} />
                </div>

                <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    <strong>Manual review:</strong> Approving a licence records your own check of these images. No external identity or background check is performed.
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-muted">Front of Licence</span>
                    <div className="h-44 rounded-lg border border-border-warm bg-ivory flex items-center justify-center overflow-hidden">
                      {selectedDriver.licenceFrontUrl ? (
                        <img
                          src={selectedDriver.licenceFrontUrl}
                          alt="Licence front"
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-xs text-slate-muted">Not submitted</span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-muted">Back of Licence</span>
                    <div className="h-44 rounded-lg border border-border-warm bg-ivory flex items-center justify-center overflow-hidden">
                      {selectedDriver.licenceBackUrl ? (
                        <img
                          src={selectedDriver.licenceBackUrl}
                          alt="Licence back"
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-xs text-slate-muted">Not submitted</span>
                      )}
                    </div>
                  </div>
                </div>

                <FormField label="Reason (shown to the driver if rejected or resubmission)">
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. The back image is blurred."
                    className={`${inputClassName} h-auto py-2`}
                  />
                </FormField>

                <div className="pt-2 border-t border-border-warm flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditDriver(selectedDriver)}
                  >
                    Edit Details
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleAvailability(selectedDriver)}
                  >
                    Set {selectedDriver.availability === 'Available' ? 'Unavailable' : 'Available'}
                  </Button>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-border-warm bg-surface-warm flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleVerification(selectedDriver, 'Verified')}
                  disabled={busy || selectedDriver.verificationStatus === 'Not Submitted'}
                >
                  Approve (Mark Verified)
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleVerification(selectedDriver, 'Resubmission Required')}
                  disabled={busy || selectedDriver.verificationStatus === 'Not Submitted'}
                >
                  Request Resubmission
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleVerification(selectedDriver, 'Rejected')}
                  disabled={busy || selectedDriver.verificationStatus === 'Not Submitted'}
                >
                  Reject
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {selectedDriverId && !selectedDriver && (
        <Modal open onClose={() => setSelectedDriverId(null)} title="Driver">
          <DataState query={detail} />
        </Modal>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Driver Details"
      >
        <form onSubmit={handleSaveEditDriver} className="space-y-3.5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}
          <FormField label="Full name">
            <input
              type="text"
              value={editDriver.name}
              onChange={(e) => setEditDriver({ ...editDriver, name: e.target.value })}
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="Email">
            <input
              type="email"
              value={editDriver.email}
              onChange={(e) => setEditDriver({ ...editDriver, email: e.target.value })}
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="Phone">
            <input
              type="tel"
              value={editDriver.phone}
              onChange={(e) => setEditDriver({ ...editDriver, phone: e.target.value })}
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="New password" hint="Leave empty to keep the current password.">
            <input
              type="password"
              value={editDriver.password}
              onChange={(e) => setEditDriver({ ...editDriver, password: e.target.value })}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
              className={inputClassName}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Driver"
      >
        <form onSubmit={handleCreateDriver} className="space-y-3.5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}
          <FormField label="Full name (login credential)">
            <input
              type="text"
              value={newDriver.name}
              onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
              placeholder="e.g. Rohan Verma"
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="Email (login credential)">
            <input
              type="email"
              value={newDriver.email}
              onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
              placeholder="e.g. rohan.verma@crowndrive.demo"
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="Phone">
            <input
              type="tel"
              value={newDriver.phone}
              onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
              placeholder="+1 (555) 123-4567"
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="Password (login credential)">
            <input
              type="password"
              value={newDriver.password}
              onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
              placeholder="At least 8 characters"
              minLength={8}
              className={inputClassName}
              required
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              Create Driver
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  useCreateLocationMutation,
  useDeleteLocationMutation,
  useGetLocationsQuery,
  useUpdateLocationMutation,
} from '../../services/api';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { DataState } from '../../components/common/DataState';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function AdminLocationsPage() {
  const { showToast } = useToast();
  const query = useGetLocationsQuery();
  const [createLocation, creating] = useCreateLocationMutation();
  const [updateLocation, updating] = useUpdateLocationMutation();
  const [deleteLocation] = useDeleteLocationMutation();
  // null when closed; without an id it adds a new location
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const open = (location) => {
    setFormError('');
    setForm({ id: location?.id, name: location?.name || '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await (form.id ? updateLocation(form) : createLocation({ name: form.name })).unwrap();
      showToast(form.id ? 'Location updated.' : 'Location added.', 'success');
      setForm(null);
    } catch (err) {
      setFormError(err.message || 'Could not save the location.');
    }
  };

  const handleDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await deleteLocation(target.id).unwrap();
      showToast(`${target.name} deleted.`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete the location.', 'error');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Location',
      render: (r) => <span className="font-semibold text-navy">{r.name}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => open(r)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteTarget(r)}
            aria-label={`Delete ${r.name}`}
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        title="Locations"
        description="Pickup and return locations offered to customers."
        action={
          <Button variant="gold" onClick={() => open()}>
            <Plus className="w-4 h-4" />
            Add Location
          </Button>
        }
      />

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable columns={columns} data={query.data} emptyMessage="No locations yet." />
      )}

      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit Location' : 'Add Location'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}
          <FormField label="Location name">
            <input
              type="text"
              value={form?.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              maxLength={100}
              className={inputClassName}
              required
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={creating.isLoading || updating.isLoading}>
              Save Location
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Location"
        message={`Delete ${deleteTarget?.name}? A location used by vehicles or bookings cannot be deleted.`}
        confirmLabel="Delete"
      />
    </PageTransition>
  );
}

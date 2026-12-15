import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import {
  useDeleteVehicleMutation,
  useGetAdminVehiclesQuery,
  useGetLocationsQuery,
  useGetVehicleTypesQuery,
  useSaveVehicleMutation,
  useUploadVehicleImageMutation,
} from '../../services/api';
import { useDebounced } from '../../hooks/useDebounced';
import { DataState } from '../../components/common/DataState';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ImageUpload } from '../../components/common/ImageUpload';
import { VehicleGallery } from '../../components/common/VehicleGallery';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

const EMPTY_FORM = {
  id: null,
  name: '',
  model: '',
  type: 'Sedan',
  registration: '',
  seats: 5,
  transmission: 'Automatic',
  fuel: 'Hybrid',
  weeklyRate: 500,
  location: '',
  images: [],
  imageFile: null,
  active: true,
  description: '',
};

export function AdminCarsPage() {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveVehicle] = useSaveVehicleMutation();
  const [uploadImage] = useUploadVehicleImageMutation();
  const [deleteVehicle] = useDeleteVehicleMutation();
  const [formError, setFormError] = useState('');

  const term = useDebounced(search.trim());
  const query = useGetAdminVehiclesQuery({ search: term, status: statusFilter });
  const vehicles = query.data || [];
  const locationQuery = useGetLocationsQuery();
  const locations = locationQuery.data || [];
  const vehicleTypes = useGetVehicleTypesQuery().data || [];

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (car) => {
    setForm({ ...EMPTY_FORM, ...car });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const location = locations.find((item) => item.name === (form.location || locations[0]?.name));
    if (!location) {
      setFormError('No pickup location is available yet.');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveVehicle({
        id: form.id,
        name: form.name,
        model: form.model,
        type: form.type,
        registration: form.registration,
        seats: Number(form.seats),
        transmission: form.transmission,
        fuel: form.fuel,
        weeklyRate: Number(form.weeklyRate),
        locationId: location.id,
        active: form.active,
        description: form.description || '',
      }).unwrap();
      // Keep the id so that retrying a failed upload does not add the vehicle twice
      setForm((current) => ({ ...current, id: saved.id }));
      if (form.imageFile) {
        await uploadImage({ id: saved.id, image: form.imageFile }).unwrap();
        setForm((current) => ({ ...current, imageFile: null }));
      }
      setModalOpen(false);
      showToast(form.id ? 'Vehicle updated.' : 'Vehicle added to fleet.', 'success');
    } catch (err) {
      setFormError(err.message || 'Could not save the vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (car) => {
    try {
      await saveVehicle({ id: car.id, active: !car.active }).unwrap();
      showToast(`${car.name} marked ${!car.active ? 'Active' : 'Inactive'}.`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not change the status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteVehicle(deleteTarget.id).unwrap();
      showToast(`${deleteTarget.name} deleted.`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Cannot delete vehicle.', 'error');
      setDeleteTarget(null);
    }
  };

  const columns = [
    {
      key: 'image',
      header: 'Image',
      render: (r) => (
        <img
          src={r.image}
          alt={r.name}
          className="w-16 h-10 object-cover rounded border border-border-warm bg-ivory"
        />
      ),
    },
    {
      key: 'name',
      header: 'Vehicle',
      render: (r) => (
        <div>
          <p className="font-semibold text-navy">{r.name}</p>
          <p className="text-xs text-slate-muted">{r.model}</p>
        </div>
      ),
    },
    { key: 'registration', header: 'Registration' },
    {
      key: 'weeklyRate',
      header: 'Weekly rate',
      render: (r) => <span className="font-medium">${r.weeklyRate}/wk</span>,
    },
    {
      key: 'active',
      header: 'Status',
      render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toggleActive(r)}>
            {r.active ? 'Deactivate' : 'Activate'}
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
        title="Cars"
        description="Manage fleet vehicles, weekly rates, and availability."
        action={
          <Button variant="gold" onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Add Car
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search cars by name, model, or registration..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputClassName} w-full sm:w-72`}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputClassName} w-full sm:w-40`}
          aria-label="Filter vehicle status"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {!query.data || query.error ? (
        <DataState query={query} />
      ) : (
        <DataTable columns={columns} data={vehicles} emptyMessage="No vehicles found." />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Car' : 'Add Car'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Vehicle name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Model">
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Registration / Reference">
              <input
                type="text"
                value={form.registration}
                onChange={(e) => setForm({ ...form, registration: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Weekly rate ($)">
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.weeklyRate}
                onChange={(e) => setForm({ ...form, weeklyRate: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Type">
              {/* Pick a suggested type or type a new one */}
              <input
                type="text"
                list="vehicle-types"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClassName}
                maxLength={50}
                placeholder="e.g. Hatchback"
                required
              />
              <datalist id="vehicle-types">
                {vehicleTypes.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>
            </FormField>
            <FormField label="Seats">
              <input
                type="number"
                min="2"
                max="12"
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Transmission">
              <select
                value={form.transmission}
                onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                className={inputClassName}
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </FormField>
            <FormField label="Fuel">
              <select
                value={form.fuel}
                onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                className={inputClassName}
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
              </select>
            </FormField>
            <FormField label="Location">
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClassName}
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
              {!locations.length && (
                <p className="mt-1.5 text-xs text-amber-800">
                  No locations yet.{' '}
                  <Link to="/admin/locations" className="font-semibold underline">
                    Add a location first
                  </Link>
                  , then come back to add the car.
                </p>
              )}
            </FormField>
          </div>

          <FormField label="Description">
            <textarea
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClassName}
            />
          </FormField>

          {form.id ? (
            <VehicleGallery
              vehicleId={form.id}
              images={form.images}
              onChange={(images) => setForm((current) => ({ ...current, images }))}
            />
          ) : (
            <ImageUpload
              label="Vehicle image (more can be added after saving)"
              onSelect={(imageFile) => setForm({ ...form, imageFile })}
            />
          )}

          <label className="flex items-center gap-2 text-sm text-charcoal pt-1">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active in customer listings
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Vehicle
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Vehicle"
        message={`Are you sure you want to remove ${deleteTarget?.name || 'this vehicle'} from the fleet?`}
        confirmLabel="Delete"
      />
    </PageTransition>
  );
}

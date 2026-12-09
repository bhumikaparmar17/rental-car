import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { useToast } from '../../app/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ImageUpload } from '../../components/common/ImageUpload';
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
  location: rentalService.LOCATIONS[0],
  image: '',
  active: true,
  description: '',
};

export function AdminCarsPage() {
  useRentalSync();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const vehicles = rentalService.getVehicles({ search, status: statusFilter });

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (car) => {
    setForm({ ...car });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    rentalService.saveVehicle({
      ...form,
      seats: Number(form.seats),
      weeklyRate: Number(form.weeklyRate),
    });
    setModalOpen(false);
    showToast(form.id ? 'Vehicle updated.' : 'Vehicle added to fleet.', 'success');
  };

  const toggleActive = (car) => {
    rentalService.saveVehicle({ id: car.id, active: !car.active });
    showToast(
      `${car.name} marked ${!car.active ? 'Active' : 'Inactive'}.`,
      'info'
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    try {
      rentalService.deleteVehicle(deleteTarget.id);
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

      <DataTable columns={columns} data={vehicles} emptyMessage="No vehicles found." />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Car' : 'Add Car'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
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
                value={form.weeklyRate}
                onChange={(e) => setForm({ ...form, weeklyRate: e.target.value })}
                className={inputClassName}
                required
              />
            </FormField>
            <FormField label="Type">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClassName}
              >
                <option value="Executive Sedan">Executive Sedan</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="MPV">MPV</option>
              </select>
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
            <FormField label="Location">
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClassName}
              >
                {rentalService.LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <ImageUpload
            label="Vehicle image (preview)"
            previewUrl={form.image}
            onSelect={(url) => setForm({ ...form, image: url })}
          />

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
            <Button type="submit" variant="primary">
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

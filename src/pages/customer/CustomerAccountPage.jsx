import { useState } from 'react';
import { rentalService } from '../../services/rentalService';
import { useRentalSync } from '../../services/useRentalSync';
import { useToast } from '../../app/ToastContext';
import { DataTable } from '../../components/common/DataTable';
import { BookingStatus, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { VehicleSummary } from '../../components/common/VehicleSummary';
import { DriverProfile } from '../../components/common/DriverProfile';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/common/FormField';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CustomerAccountPage() {
  useRentalSync();
  const { showToast } = useToast();
  const [tab, setTab] = useState('bookings');
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  const customer = rentalService.getCurrentCustomer();
  const bookings = rentalService.getCustomerBookings();
  const selectedBooking =
    bookings.find((b) => b.id === selectedBookingId) || bookings[0] || null;

  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [phone, setPhone] = useState(customer.phone);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    rentalService.updateCustomerProfile({ name, email, phone });
    showToast('Profile updated (demo).', 'success');
  };

  const columns = [
    { key: 'reference', header: 'Booking ref', render: (r) => <span className="font-semibold text-navy">{r.reference}</span> },
    { key: 'vehicle', header: 'Vehicle', render: (r) => r.vehicle?.name || '—' },
    { key: 'dates', header: 'Rental dates', render: (r) => `${r.pickupDate} – ${r.returnDate}` },
    { key: 'amount', header: 'Amount', render: (r) => `$${r.totalAmount}` },
    { key: 'payment', header: 'Payment', render: (r) => <PaymentStatusBadge status={r.paymentStatus} /> },
    { key: 'status', header: 'Status', render: (r) => <BookingStatus status={r.status} /> },
  ];

  return (
    <PageTransition className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex items-center gap-2 border-b border-border-warm pb-3">
        <button
          onClick={() => setTab('bookings')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            tab === 'bookings' ? 'bg-navy text-ivory' : 'text-slate-muted hover:text-navy'
          }`}
        >
          My Bookings
        </button>
        <button
          onClick={() => setTab('profile')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            tab === 'profile' ? 'bg-navy text-ivory' : 'text-slate-muted hover:text-navy'
          }`}
        >
          Profile
        </button>
      </div>

      {tab === 'bookings' ? (
        <div className="space-y-5">
          <DataTable
            columns={columns}
            data={bookings}
            onRowClick={(row) => setSelectedBookingId(row.id)}
            emptyMessage="You have no bookings yet."
          />

          {selectedBooking && (
            <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
                <div>
                  <h2 className="text-base font-semibold text-navy">
                    Booking Detail — {selectedBooking.reference}
                  </h2>
                  <p className="text-xs text-slate-muted">
                    {selectedBooking.pickupLocation} → {selectedBooking.returnLocation}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PaymentStatusBadge status={selectedBooking.paymentStatus} />
                  <BookingStatus status={selectedBooking.status} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                    Vehicle
                  </p>
                  <VehicleSummary vehicle={selectedBooking.vehicle} />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                    Assigned Driver
                  </p>
                  <DriverProfile
                    driver={selectedBooking.assignedDriver}
                    showVerification={false}
                    showAvailability={false}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg rounded-xl border border-border-warm bg-surface p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-navy">Profile Details</h2>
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
          <Button type="submit" variant="primary">
            Save Profile
          </Button>
        </form>
      )}
    </PageTransition>
  );
}

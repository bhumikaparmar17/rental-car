import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { DriverLayout } from '../layouts/DriverLayout';

import { HomePage } from '../pages/customer/HomePage';
import { AvailableCarsPage } from '../pages/customer/AvailableCarsPage';
import { CarDetailsPage } from '../pages/customer/CarDetailsPage';
import { BookingCheckoutPage } from '../pages/customer/BookingCheckoutPage';
import { LoginPage } from '../pages/LoginPage';
import { CustomerOverviewPage } from '../pages/customer/CustomerOverviewPage';
import { CustomerBookingsPage } from '../pages/customer/CustomerBookingsPage';
import { CustomerBookingDetailPage } from '../pages/customer/CustomerBookingDetailPage';
import { CustomerPaymentsPage } from '../pages/customer/CustomerPaymentsPage';
import { CustomerProfilePage } from '../pages/customer/CustomerProfilePage';

import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminBookingsPage } from '../pages/admin/AdminBookingsPage';
import { AdminBookingDetailPage } from '../pages/admin/AdminBookingDetailPage';
import { AdminCarsPage } from '../pages/admin/AdminCarsPage';
import { AdminDriversPage } from '../pages/admin/AdminDriversPage';
import { AdminPaymentsPage } from '../pages/admin/AdminPaymentsPage';
import { AdminLocationsPage } from '../pages/admin/AdminLocationsPage';

import { DriverOverviewPage } from '../pages/driver/DriverOverviewPage';
import { DriverLicencePage } from '../pages/driver/DriverLicencePage';
import { DriverRentalsPage } from '../pages/driver/DriverRentalsPage';
import { DriverHistoryPage } from '../pages/driver/DriverHistoryPage';
import { RoleProfilePage } from '../components/common/RoleProfilePage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Customer Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/cars" element={<AvailableCarsPage />} />
        <Route path="/cars/:id" element={<CarDetailsPage />} />
        <Route path="/booking/:carId" element={<BookingCheckoutPage />} />
        <Route path="/account" element={<Navigate to="/customer/bookings" replace />} />
      </Route>

      {/* Unified Auth (Standalone without navbar/footer) */}
      <Route path="/login" element={<LoginPage initialMode="login" />} />
      <Route path="/register" element={<LoginPage initialMode="register" />} />

      {/* Customer Dashboard */}
      <Route path="/customer" element={<CustomerLayout />}>
        <Route index element={<CustomerOverviewPage />} />
        <Route path="cars" element={<AvailableCarsPage />} />
        <Route path="cars/:id" element={<CarDetailsPage />} />
        <Route path="booking/:carId" element={<BookingCheckoutPage />} />
        <Route path="bookings" element={<CustomerBookingsPage />} />
        <Route path="bookings/:id" element={<CustomerBookingDetailPage />} />
        <Route path="payments" element={<CustomerPaymentsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route path="/admin/login" element={<Navigate to="/login" replace />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverviewPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
        <Route path="cars" element={<AdminCarsPage />} />
        <Route path="locations" element={<AdminLocationsPage />} />
        <Route path="drivers" element={<AdminDriversPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="profile" element={<RoleProfilePage role="admin" />} />
      </Route>

      {/* Driver Dashboard */}
      <Route path="/driver/login" element={<Navigate to="/login" replace />} />
      <Route path="/driver" element={<DriverLayout />}>
        <Route index element={<DriverOverviewPage />} />
        <Route path="licence" element={<DriverLicencePage />} />
        <Route path="availability" element={<Navigate to="/driver/rentals" replace />} />
        <Route path="rentals" element={<DriverRentalsPage />} />
        <Route path="history" element={<DriverHistoryPage />} />
        <Route path="profile" element={<RoleProfilePage role="driver" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

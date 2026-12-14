import * as provider from './rentalDataProvider';

// Clean facade layer: UI components call this service so backend integration
// only requires swapping the provider module.
export const rentalService = {
  subscribe: provider.subscribe,
  LOCATIONS: provider.LOCATIONS,
  calculateWeeklyQuote: provider.calculateWeeklyQuote,

  // Auth Session
  getAuthSession: provider.getAuthSession,
  getAdminProfile: provider.getAdminProfile,
  updateAdminProfile: provider.updateAdminProfile,
  login: provider.login,
  logout: provider.logout,

  // Vehicles
  getVehicles: provider.getVehicles,
  getVehicleById: provider.getVehicleById,
  saveVehicle: provider.saveVehicle,
  deleteVehicle: provider.deleteVehicle,

  // Customer
  getCurrentCustomer: provider.getCurrentCustomer,
  updateCustomerProfile: provider.updateCustomerProfile,
  getCustomerBookings: provider.getCustomerBookings,
  getCustomerPayments: provider.getCustomerPayments,
  createBooking: provider.createBooking,
  updateCustomerBookingDates: provider.updateCustomerBookingDates,
  cancelCustomerBooking: provider.cancelCustomerBooking,

  // Admin Bookings & Payments
  getBookings: provider.getBookings,
  getBookingById: provider.getBookingById,
  updateBookingStatus: provider.updateBookingStatus,
  getPayments: provider.getPayments,
  updatePaymentStatus: provider.updatePaymentStatus,

  // Admin Drivers & Assignment
  getDrivers: provider.getDrivers,
  createDriver: provider.createDriver,
  updateDriver: provider.updateDriver,
  updateDriverVerification: provider.updateDriverVerification,
  getEligibleDrivers: provider.getEligibleDrivers,
  assignDriver: provider.assignDriver,

  // Driver Portal
  getDriverProfile: provider.getDriverProfile,
  setCurrentDemoDriver: provider.setCurrentDemoDriver,
  submitDriverLicence: provider.submitDriverLicence,
  setDriverAvailability: provider.setDriverAvailability,
  getDriverAssignments: provider.getDriverAssignments,
  getDriverHistory: provider.getDriverHistory,
};

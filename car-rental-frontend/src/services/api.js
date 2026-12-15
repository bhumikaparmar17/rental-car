// Every call to the backend. RTK Query keeps the responses in the Redux store and
// loads them again after a change. The signed-in session is an httpOnly cookie, so
// nothing secret is ever read or stored by this code. Prices, statuses and permissions
// are decided by the server.
import { createAction } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { withImage, withVehicleImage } from '../utils/vehicleImage';
import { clearAuthToken, getAuthToken } from './authToken';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const FALLBACK_MESSAGES = {
  401: 'Please sign in to continue.',
  403: 'You do not have access to this.',
  404: 'The requested record was not found.',
  409: 'This action conflicts with the current data.',
  413: 'The file is too large.',
  415: 'This file or request type is not supported.',
  429: 'Too many attempts. Please wait and try again.',
};

// Session token is kept in localStorage and sent via Authorization: Bearer
export const sessionExpired = createAction('auth/sessionExpired');

const send = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    const token = getAuthToken();
    if (token) headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});

async function baseQuery(args, context, extraOptions) {
  if (!BASE_URL) return { error: { status: 0, message: 'The server address is not configured.' } };

  const result = await send(args, context, extraOptions);
  const payload = result.error ? result.error.data : result.data;
  if (!result.error && payload?.success) return { data: payload.data ?? null };

  const status =
    typeof result.error?.status === 'number'
      ? result.error.status
      : result.error?.originalStatus ?? 0;
  if (result.error?.status === 'FETCH_ERROR') {
    return {
      error: {
        status,
        message: 'Could not reach the server. Check your connection and try again.',
      },
    };
  }

  // A failed sign-in is also a 401, but it does not end an existing session
  const path = typeof args === 'string' ? args : args.url;
  if (status === 401 && path !== '/auth/login') {
    clearAuthToken();
    context.dispatch(sessionExpired());
  }

  // Server errors are never shown as they are, except 503, whose message says what is not set up
  const message =
    (status < 500 || status === 503) && payload?.message
      ? payload.message
      : FALLBACK_MESSAGES[status] || 'Something went wrong. Please try again.';
  return { error: { status, message } };
}

// "All" and empty mean no filter
function withQuery(path, filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value && value !== 'All' && value !== 'default')
  ).toString();
  return params ? `${path}?${params}` : path;
}

const form = (fields) => {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => value && body.append(name, value));
  return body;
};

const vehicleList = (data) => data.vehicles.map(withImage);
const bookingList = (data) => data.bookings.map(withVehicleImage);
const booking = (data) => withVehicleImage(data.booking);

// Any change can affect several screens, so every change reloads what is on screen
export const DATA = ['Vehicle', 'Booking', 'Payment', 'Driver', 'Profile'];

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [...DATA, 'Location'],
  // Show what the database has now, not what it had when the screen was last opened
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (build) => {
    const query = (url, transformResponse, tags) =>
      build.query({ query: url, transformResponse, providesTags: tags });
    const change = (request, transformResponse) =>
      build.mutation({ query: request, transformResponse, invalidatesTags: DATA });
    const changeLocation = (request) =>
      build.mutation({ query: request, invalidatesTags: [...DATA, 'Location'] });
    const savedVehicle = (data) => withImage(data.vehicle);

    return {
      // Sign-in
      getSession: build.query({ query: () => '/auth/me' }),
      login: build.mutation({
        query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      }),
      register: build.mutation({
        query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      }),
      logout: build.mutation({
        query: () => ({ url: '/auth/logout', method: 'POST' }),
      }),
      updateProfile: change((body) => ({ url: '/me', method: 'PATCH', body })),
      getDemoLoginStatus: build.query({ query: () => '/auth/test-login' }),
      // A mutation so that the demo password is not kept in the query cache
      getDemoCredentials: build.mutation({
        query: (role) => `/auth/test-login/credentials/${role}`,
      }),

      // Public vehicles and locations
      getLocations: query(() => '/locations', (data) => data.locations, ['Location']),
      getVehicles: query(
        ({ location, type, sortBy, pickupDate, returnDate } = {}) =>
          withQuery('/vehicles', {
            location,
            type,
            sortBy,
            // The server wants both dates or neither
            ...(pickupDate && returnDate ? { pickupDate, returnDate } : {}),
          }),
        vehicleList,
        ['Vehicle']
      ),
      getVehicleTypes: query(() => '/vehicles/types', (data) => data.types, ['Vehicle']),
      getVehicle: query(
        (id) => `/vehicles/${encodeURIComponent(id)}`,
        (data) => withImage(data.vehicle),
        ['Vehicle']
      ),

      // Admin vehicles
      getAdminVehicles: query(
        (filters) => withQuery('/admin/vehicles', filters),
        vehicleList,
        ['Vehicle']
      ),
      saveVehicle: change(
        ({ id, ...body }) => ({
          url: id ? `/admin/vehicles/${id}` : '/admin/vehicles',
          method: id ? 'PATCH' : 'POST',
          body,
        }),
        (data) => data.vehicle
      ),
      uploadVehicleImage: change(
        ({ id, image }) => ({
          url: `/admin/vehicles/${id}/images`,
          method: 'POST',
          body: form({ image }),
        }),
        savedVehicle
      ),
      deleteVehicleImage: change(
        ({ id, imageId }) => ({
          url: `/admin/vehicles/${id}/images/${imageId}`,
          method: 'DELETE',
        }),
        savedVehicle
      ),
      reorderVehicleImages: change(
        ({ id, imageIds }) => ({
          url: `/admin/vehicles/${id}/images/order`,
          method: 'PATCH',
          body: { imageIds },
        }),
        savedVehicle
      ),

      // Admin locations
      createLocation: changeLocation((body) => ({ url: '/admin/locations', method: 'POST', body })),
      updateLocation: changeLocation(({ id, name }) => ({
        url: `/admin/locations/${id}`,
        method: 'PATCH',
        body: { name },
      })),
      deleteLocation: changeLocation((id) => ({ url: `/admin/locations/${id}`, method: 'DELETE' })),

      changePassword: build.mutation({
        query: (body) => ({ url: '/me/password', method: 'PATCH', body }),
      }),
      deleteVehicle: change((id) => ({ url: `/admin/vehicles/${id}`, method: 'DELETE' })),

      // Customer
      createBooking: change((body) => ({ url: '/bookings', method: 'POST', body }), booking),
      getCustomerBookings: query(() => '/me/bookings', bookingList, ['Booking']),
      getCustomerBooking: query(
        (id) => `/bookings/${encodeURIComponent(id)}`,
        booking,
        ['Booking']
      ),
      updateBookingDates: change(
        ({ id, ...body }) => ({ url: `/bookings/${id}/dates`, method: 'PATCH', body }),
        booking
      ),
      cancelBooking: change((id) => ({ url: `/bookings/${id}/cancel`, method: 'POST' }), booking),
      payBooking: change(
        ({ id, ...body }) => ({ url: `/bookings/${id}/payment`, method: 'POST', body }),
        booking
      ),
      getCustomerPayments: query(() => '/me/payments', (data) => data.payments, ['Payment']),

      // Admin bookings and payments
      getBookings: query(
        (filters) => withQuery('/admin/bookings', filters),
        bookingList,
        ['Booking']
      ),
      getBooking: query(
        (id) => `/admin/bookings/${encodeURIComponent(id)}`,
        booking,
        ['Booking']
      ),
      updateBookingStatus: change(
        ({ id, status }) => ({
          url: `/admin/bookings/${id}/status`,
          method: 'PATCH',
          body: { status },
        }),
        booking
      ),
      getEligibleDrivers: query(
        (id) => `/admin/bookings/${id}/eligible-drivers`,
        (data) => data.drivers,
        ['Booking', 'Driver']
      ),
      assignDriver: change(
        ({ id, driverId }) => ({
          url: `/admin/bookings/${id}/driver`,
          method: 'PUT',
          body: { driverId },
        }),
        booking
      ),
      unassignDriver: change(
        (id) => ({ url: `/admin/bookings/${id}/driver`, method: 'DELETE' }),
        booking
      ),
      getPayments: query(
        (filters) => withQuery('/admin/payments', filters),
        (data) => data.payments,
        ['Payment']
      ),
      updatePaymentStatus: change(({ id, status }) => ({
        url: `/admin/payments/${id}`,
        method: 'PATCH',
        body: { status },
      })),

      // Admin drivers
      getDrivers: query(
        (filters) => withQuery('/admin/drivers', filters),
        (data) => data.drivers,
        ['Driver']
      ),
      // Includes short-lived links to the licence images
      getDriver: query((id) => `/admin/drivers/${id}`, (data) => data.driver, ['Driver']),
      createDriver: change(
        (body) => ({ url: '/admin/drivers', method: 'POST', body }),
        (data) => data.driver
      ),
      updateDriver: change(({ id, ...body }) => ({
        url: `/admin/drivers/${id}`,
        method: 'PATCH',
        body,
      })),
      updateDriverVerification: change(({ id, ...body }) => ({
        url: `/admin/drivers/${id}/verification`,
        method: 'PATCH',
        body,
      })),

      // Driver portal
      getDriverProfile: query(() => '/driver/profile', (data) => data.driver, ['Driver']),
      submitDriverLicence: change((fields) => ({
        url: '/driver/licence',
        method: 'PUT',
        body: form(fields),
      })),
      setDriverAvailability: change((availability) => ({
        url: '/driver/availability',
        method: 'PATCH',
        body: { availability },
      })),
      getDriverAssignments: query(() => '/driver/assignments', bookingList, ['Booking']),
      getDriverHistory: query(() => '/driver/history', bookingList, ['Booking']),
    };
  },
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useUpdateProfileMutation,
  useGetDemoLoginStatusQuery,
  useGetDemoCredentialsMutation,
  useGetLocationsQuery,
  useGetVehiclesQuery,
  useGetVehicleTypesQuery,
  useGetVehicleQuery,
  useGetAdminVehiclesQuery,
  useSaveVehicleMutation,
  useUploadVehicleImageMutation,
  useDeleteVehicleImageMutation,
  useReorderVehicleImagesMutation,
  useCreateLocationMutation,
  useUpdateLocationMutation,
  useDeleteLocationMutation,
  useChangePasswordMutation,
  usePayBookingMutation,
  useDeleteVehicleMutation,
  useCreateBookingMutation,
  useGetCustomerBookingsQuery,
  useGetCustomerBookingQuery,
  useUpdateBookingDatesMutation,
  useCancelBookingMutation,
  useGetCustomerPaymentsQuery,
  useGetBookingsQuery,
  useGetBookingQuery,
  useUpdateBookingStatusMutation,
  useGetEligibleDriversQuery,
  useAssignDriverMutation,
  useUnassignDriverMutation,
  useGetPaymentsQuery,
  useUpdatePaymentStatusMutation,
  useGetDriversQuery,
  useGetDriverQuery,
  useCreateDriverMutation,
  useUpdateDriverMutation,
  useUpdateDriverVerificationMutation,
  useGetDriverProfileQuery,
  useSubmitDriverLicenceMutation,
  useSetDriverAvailabilityMutation,
  useGetDriverAssignmentsQuery,
  useGetDriverHistoryQuery,
} = api;

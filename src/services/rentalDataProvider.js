// SINGLE SOURCE OF ALL MOCK DATA AND SIMULATED BUSINESS LOGIC
// Replace this module's implementation with API calls when integrating a backend.

import mercedesEClassImg from '../assets/images/cars/mercedes-e-class.jpg';
import bmw5SeriesImg from '../assets/images/cars/bmw-5-series.jpg';
import volvoXc60Img from '../assets/images/cars/volvo-xc60.jpg';
import toyotaCamryImg from '../assets/images/cars/toyota-camry.jpg';
import mercedesVClassImg from '../assets/images/cars/mercedes-v-class.jpg';
import audiA4Img from '../assets/images/cars/audi-a4.jpg';
import kiaCarensImg from '../assets/images/cars/kia-carens.jpg';
import rangeRoverVelarImg from '../assets/images/cars/range-rover-velar.jpg';
import lexusEs300hImg from '../assets/images/cars/lexus-es-300h.jpg';
import audiQ7Img from '../assets/images/cars/audi-q7.jpg';

function resolveVehicleImage(name = '', explicitImage = '') {
  if (explicitImage) return explicitImage;
  const n = name.toLowerCase();
  if (n.includes('kia')) return kiaCarensImg;
  if (n.includes('v-class') || n.includes('v class')) return mercedesVClassImg;
  if (n.includes('mercedes')) return mercedesEClassImg;
  if (n.includes('bmw')) return bmw5SeriesImg;
  if (n.includes('volvo')) return volvoXc60Img;
  if (n.includes('toyota') || n.includes('camry')) return toyotaCamryImg;
  if (n.includes('q7')) return audiQ7Img;
  if (n.includes('audi')) return audiA4Img;
  if (n.includes('range rover') || n.includes('velar')) return rangeRoverVelarImg;
  if (n.includes('lexus')) return lexusEs300hImg;
  return mercedesEClassImg;
}

const createLicenceMockSvg = (side, holder, number) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260" fill="none">
    <rect width="420" height="260" rx="14" fill="#FCFBF8" stroke="#C5A059" stroke-width="2"/>
    <rect width="420" height="44" rx="14" fill="#132238"/>
    <rect y="30" width="420" height="14" fill="#132238"/>
    <text x="20" y="28" fill="#FAF8F4" font-family="Arial, sans-serif" font-size="14" font-weight="700">DEMO DRIVING LICENCE — ${side.toUpperCase()}</text>
    <rect x="24" y="68" width="88" height="106" rx="8" fill="#E2E8F0"/>
    <circle cx="68" cy="106" r="20" fill="#94A3B8"/>
    <path d="M38 158 C38 138 98 138 98 158" fill="#94A3B8"/>
    <text x="132" y="92" fill="#64748B" font-family="Arial, sans-serif" font-size="11">HOLDER (SAMPLE)</text>
    <text x="132" y="112" fill="#132238" font-family="Arial, sans-serif" font-size="15" font-weight="700">${holder}</text>
    <text x="132" y="142" fill="#64748B" font-family="Arial, sans-serif" font-size="11">LICENCE NUMBER</text>
    <text x="132" y="162" fill="#132238" font-family="Arial, sans-serif" font-size="14" font-weight="600">${number}</text>
    <text x="24" y="228" fill="#A88642" font-family="Arial, sans-serif" font-size="11">UI-ONLY MOCK PREVIEW · NOT A REAL DOCUMENT</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// --- Initial Mock Data ---

let vehicles = [
  {
    id: 'car-1',
    name: 'Mercedes-Benz E-Class',
    model: '2025 E 220d Exclusive',
    type: 'Executive Sedan',
    registration: 'CRN-4012',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 680,
    location: 'Downtown Central Hub',
    active: true,
    featured: true,
    image: mercedesEClassImg,
    gallery: [mercedesEClassImg],
    description:
      'Refined executive sedan tailored for quiet weekly business travel and chauffeur-driven city or intercity trips.',
  },
  {
    id: 'car-2',
    name: 'BMW 5 Series',
    model: '2025 520i Luxury Line',
    type: 'Executive Sedan',
    registration: 'CRN-5188',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    weeklyRate: 640,
    location: 'Airport Terminal 1',
    active: true,
    featured: true,
    image: bmw5SeriesImg,
    gallery: [bmw5SeriesImg],
    description:
      'Balanced executive saloon with generous rear legroom, adaptive suspension, and seamless weekly hire rates.',
  },
  {
    id: 'car-3',
    name: 'Volvo XC60',
    model: '2025 B5 AWD Inscription',
    type: 'SUV',
    registration: 'CRN-6094',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 720,
    location: 'Downtown Central Hub',
    active: true,
    featured: true,
    image: volvoXc60Img,
    gallery: [volvoXc60Img],
    description:
      'Composed mid-size luxury SUV offering elevated seating, spacious luggage capacity, and all-weather confidence.',
  },
  {
    id: 'car-4',
    name: 'Toyota Camry Hybrid',
    model: '2025 Ascent Sport',
    type: 'Sedan',
    registration: 'CRN-2210',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 460,
    location: 'Westside Business Park',
    active: true,
    featured: false,
    image: toyotaCamryImg,
    gallery: [toyotaCamryImg],
    description:
      'Dependable, fuel-efficient weekly sedan ideal for extended corporate assignments and daily commuting.',
  },
  {
    id: 'car-5',
    name: 'Mercedes-Benz V-Class',
    model: '2024 V 250d Avantgarde',
    type: 'MPV',
    registration: 'CRN-7731',
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Diesel',
    weeklyRate: 850,
    location: 'Airport Terminal 1',
    active: true,
    featured: false,
    image: mercedesVClassImg,
    gallery: [mercedesVClassImg],
    description:
      'Spacious seven-passenger executive MPV designed for family weeks, diplomatic delegations, and group transfers.',
  },
  {
    id: 'car-6',
    name: 'Audi A4',
    model: '2024 35 TFSI S-Line',
    type: 'Sedan',
    registration: 'CRN-3305',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    weeklyRate: 520,
    location: 'Downtown Central Hub',
    active: true,
    featured: false,
    image: audiA4Img,
    gallery: [audiA4Img],
    description:
      'Compact premium sedan tailored for effortless city and weekly executive travel.',
  },
  {
    id: 'car-7',
    name: 'KIA Carens Clavis',
    model: '2025 Prestige Plus',
    type: 'SUV',
    registration: 'CRN-8820',
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 590,
    location: 'Downtown Central Hub',
    active: true,
    featured: true,
    image: kiaCarensImg,
    gallery: [kiaCarensImg],
    description:
      'Spacious modern family SUV combining refined comfort, generous luggage space, and smooth weekly rides.',
  },
  {
    id: 'car-8',
    name: 'Range Rover Velar',
    model: '2025 Dynamic HSE',
    type: 'SUV',
    registration: 'CRN-9104',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 890,
    location: 'Airport Terminal 1',
    active: true,
    featured: true,
    image: rangeRoverVelarImg,
    gallery: [rangeRoverVelarImg],
    description:
      'Minimalist British luxury SUV with commanding road presence and quiet cabin.',
  },
  {
    id: 'car-9',
    name: 'Lexus ES 300h',
    model: '2025 Takumi Edition',
    type: 'Sedan',
    registration: 'CRN-4472',
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Hybrid',
    weeklyRate: 560,
    location: 'Westside Business Park',
    active: true,
    featured: false,
    image: lexusEs300hImg,
    gallery: [lexusEs300hImg],
    description:
      'Whisper-quiet hybrid saloon crafted for relaxed multi-week business assignments.',
  },
  {
    id: 'car-10',
    name: 'Audi Q7',
    model: '2025 55 TFSI Quattro',
    type: 'SUV',
    registration: 'CRN-7055',
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Petrol',
    weeklyRate: 820,
    location: 'Airport Terminal 1',
    active: true,
    featured: false,
    image: audiQ7Img,
    gallery: [audiQ7Img],
    description:
      'Seven-seat luxury SUV built for family weeks and effortless highway touring.',
  },
];

let customers = [
  {
    id: 'cust-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+1 (555) 234-8910',
    address: '120 Regent Avenue, Suite 4B',
  },
  {
    id: 'cust-2',
    name: 'Claire Vance',
    email: 'claire.vance@example.com',
    phone: '+1 (555) 892-1402',
    address: '45 Belgrave Square, Westside',
  },
];

let drivers = [
  {
    id: 'drv-1',
    name: 'Marcus Sterling',
    email: 'marcus.sterling@crowndrive.demo',
    phone: '+1 (555) 401-2201',
    verificationStatus: 'Verified',
    availability: 'Available',
    licenceNumber: 'DL-9042-8812',
    licenceExpiry: '2028-09-30',
    licenceFrontUrl: createLicenceMockSvg('Front', 'Marcus Sterling', 'DL-9042-8812'),
    licenceBackUrl: createLicenceMockSvg('Back', 'Marcus Sterling', 'DL-9042-8812'),
    notes: 'UI review completed (demo).',
  },
  {
    id: 'drv-2',
    name: 'Elena Rostova',
    email: 'elena.rostova@crowndrive.demo',
    phone: '+1 (555) 401-3349',
    verificationStatus: 'Verified',
    availability: 'Available',
    licenceNumber: 'DL-7721-5409',
    licenceExpiry: '2027-11-15',
    licenceFrontUrl: createLicenceMockSvg('Front', 'Elena Rostova', 'DL-7721-5409'),
    licenceBackUrl: createLicenceMockSvg('Back', 'Elena Rostova', 'DL-7721-5409'),
    notes: 'UI review completed (demo).',
  },
  {
    id: 'drv-3',
    name: 'David Okafor',
    email: 'david.okafor@crowndrive.demo',
    phone: '+1 (555) 401-6710',
    verificationStatus: 'Pending Review',
    availability: 'Available',
    licenceNumber: 'DL-5530-1194',
    licenceExpiry: '2028-04-20',
    licenceFrontUrl: createLicenceMockSvg('Front', 'David Okafor', 'DL-5530-1194'),
    licenceBackUrl: createLicenceMockSvg('Back', 'David Okafor', 'DL-5530-1194'),
    notes: 'Awaiting admin UI review.',
  },
  {
    id: 'drv-4',
    name: 'Samir Patel',
    email: 'samir.patel@crowndrive.demo',
    phone: '+1 (555) 401-9981',
    verificationStatus: 'Verified',
    availability: 'Unavailable',
    licenceNumber: 'DL-6612-3044',
    licenceExpiry: '2027-06-12',
    licenceFrontUrl: createLicenceMockSvg('Front', 'Samir Patel', 'DL-6612-3044'),
    licenceBackUrl: createLicenceMockSvg('Back', 'Samir Patel', 'DL-6612-3044'),
    notes: 'Marked unavailable by driver.',
  },
];

let bookings = [
  {
    id: 'bk-1',
    reference: 'BK-1001',
    customerId: 'cust-1',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav.mehta@example.com',
    customerPhone: '+1 (555) 234-8910',
    vehicleId: 'car-1',
    pickupLocation: 'Downtown Central Hub',
    returnLocation: 'Downtown Central Hub',
    pickupDate: '2026-12-14',
    pickupTime: '09:00',
    returnDate: '2026-12-21',
    returnTime: '09:00',
    weeks: 1,
    weeklyRate: 680,
    totalAmount: 680,
    status: 'Confirmed',
    paymentStatus: 'Paid (Demo)',
    assignedDriverId: 'drv-1',
    createdAt: '2026-12-07',
  },
  {
    id: 'bk-2',
    reference: 'BK-1002',
    customerId: 'cust-2',
    customerName: 'Claire Vance',
    customerEmail: 'claire.vance@example.com',
    customerPhone: '+1 (555) 892-1402',
    vehicleId: 'car-3',
    pickupLocation: 'Airport Terminal 1',
    returnLocation: 'Airport Terminal 1',
    pickupDate: '2026-12-16',
    pickupTime: '11:30',
    returnDate: '2026-12-23',
    returnTime: '11:30',
    weeks: 1,
    weeklyRate: 720,
    totalAmount: 720,
    status: 'Pending',
    paymentStatus: 'Paid (Demo)',
    assignedDriverId: null,
    createdAt: '2026-12-08',
  },
  {
    id: 'bk-3',
    reference: 'BK-1003',
    customerId: 'cust-1',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav.mehta@example.com',
    customerPhone: '+1 (555) 234-8910',
    vehicleId: 'car-2',
    pickupLocation: 'Downtown Central Hub',
    returnLocation: 'Airport Terminal 1',
    pickupDate: '2026-11-20',
    pickupTime: '10:00',
    returnDate: '2026-11-27',
    returnTime: '10:00',
    weeks: 1,
    weeklyRate: 640,
    totalAmount: 640,
    status: 'Completed',
    paymentStatus: 'Paid (Demo)',
    assignedDriverId: 'drv-1',
    createdAt: '2026-11-15',
  },
  {
    id: 'bk-4',
    reference: 'BK-1004',
    customerId: 'cust-2',
    customerName: 'Claire Vance',
    customerEmail: 'claire.vance@example.com',
    customerPhone: '+1 (555) 892-1402',
    vehicleId: 'car-4',
    pickupLocation: 'Westside Business Park',
    returnLocation: 'Westside Business Park',
    pickupDate: '2026-12-08',
    pickupTime: '08:30',
    returnDate: '2026-12-15',
    returnTime: '08:30',
    weeks: 1,
    weeklyRate: 460,
    totalAmount: 460,
    status: 'Active',
    paymentStatus: 'Paid (Demo)',
    assignedDriverId: 'drv-2',
    createdAt: '2026-12-05',
  },
];

let payments = [
  {
    id: 'pay-1',
    bookingId: 'bk-1',
    bookingRef: 'BK-1001',
    customerName: 'Aarav Mehta',
    amount: 680,
    method: 'Demo Card •••• 4242',
    date: '2026-12-07',
    status: 'Paid (Demo)',
  },
  {
    id: 'pay-2',
    bookingId: 'bk-2',
    bookingRef: 'BK-1002',
    customerName: 'Claire Vance',
    amount: 720,
    method: 'Demo Bank Transfer',
    date: '2026-12-08',
    status: 'Paid (Demo)',
  },
  {
    id: 'pay-3',
    bookingId: 'bk-3',
    bookingRef: 'BK-1003',
    customerName: 'Aarav Mehta',
    amount: 640,
    method: 'Demo Card •••• 4242',
    date: '2026-11-15',
    status: 'Paid (Demo)',
  },
  {
    id: 'pay-4',
    bookingId: 'bk-4',
    bookingRef: 'BK-1004',
    customerName: 'Claire Vance',
    amount: 460,
    method: 'Demo Card •••• 1881',
    date: '2026-12-05',
    status: 'Paid (Demo)',
  },
];

// Active demo user identities & session
const STORAGE_KEY = 'crowndrive_demo_state_v3';

let currentCustomerId = 'cust-1';
let currentDriverId = 'drv-1';
let authSession = { role: null, userId: null };
let adminProfile = { name: 'Operations Admin', email: 'admin@crowndrive.demo' };

function loadPersistedState() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.vehicles)) vehicles = parsed.vehicles;
    if (Array.isArray(parsed.customers)) customers = parsed.customers;
    if (Array.isArray(parsed.drivers)) drivers = parsed.drivers;
    if (Array.isArray(parsed.bookings)) bookings = parsed.bookings;
    if (Array.isArray(parsed.payments)) payments = parsed.payments;
    if (parsed.currentCustomerId) currentCustomerId = parsed.currentCustomerId;
    if (parsed.currentDriverId) currentDriverId = parsed.currentDriverId;
    if (parsed.authSession) authSession = parsed.authSession;
    if (parsed.adminProfile) adminProfile = parsed.adminProfile;
  } catch {
    // Ignore corrupted storage and keep defaults
  }
}

function persistState() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        vehicles,
        customers,
        drivers,
        bookings,
        payments,
        currentCustomerId,
        currentDriverId,
        authSession,
        adminProfile,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

loadPersistedState();

// --- Reactive Subscription ---
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  persistState();
  listeners.forEach((fn) => fn());
}

// --- Helpers ---

export const LOCATIONS = [
  'Downtown Central Hub',
  'Airport Terminal 1',
  'Westside Business Park',
];

export function calculateWeeklyQuote(pickupDate, returnDate, weeklyRate) {
  if (!pickupDate || !returnDate || !weeklyRate) {
    return { rentalDays: 7, weeks: 1, weeklyRate: weeklyRate || 0, total: weeklyRate || 0 };
  }
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  const diffMs = end.getTime() - start.getTime();
  const rentalDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const weeks = Math.max(1, Math.ceil(rentalDays / 7));
  return {
    rentalDays,
    weeks,
    weeklyRate,
    total: weeks * weeklyRate,
  };
}

function datesOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  return startA <= endB && startB <= endA;
}

function enrichBooking(b) {
  const vehicle = vehicles.find((v) => v.id === b.vehicleId) || null;
  const driver = b.assignedDriverId
    ? drivers.find((d) => d.id === b.assignedDriverId) || null
    : null;
  return {
    ...b,
    vehicle,
    assignedDriver: driver,
  };
}

// --- Vehicle Functions ---

export function getVehicles(filters = {}) {
  let list = [...vehicles];
  if (filters.onlyActive) {
    list = list.filter((v) => v.active);
  }
  if (filters.status === 'Active') {
    list = list.filter((v) => v.active);
  } else if (filters.status === 'Inactive') {
    list = list.filter((v) => !v.active);
  }
  if (filters.featured) {
    list = list.filter((v) => v.featured && v.active);
  }
  if (filters.type && filters.type !== 'All') {
    list = list.filter((v) => v.type === filters.type);
  }
  if (filters.location && filters.location !== 'All') {
    list = list.filter((v) => v.location === filters.location);
  }
  if (filters.pickupDate && filters.returnDate) {
    list = list.filter(
      (v) =>
        !bookings.some(
          (b) =>
            b.vehicleId === v.id &&
            b.status !== 'Completed' &&
            b.status !== 'Cancelled' &&
            datesOverlap(b.pickupDate, b.returnDate, filters.pickupDate, filters.returnDate)
        )
    );
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.registration.toLowerCase().includes(q)
    );
  }
  if (filters.maxPrice) {
    list = list.filter((v) => v.weeklyRate <= Number(filters.maxPrice));
  }
  if (filters.sortBy === 'price-asc') {
    list.sort((a, b) => a.weeklyRate - b.weeklyRate);
  } else if (filters.sortBy === 'price-desc') {
    list.sort((a, b) => b.weeklyRate - a.weeklyRate);
  }
  return list;
}

export function getVehicleById(id) {
  return vehicles.find((v) => v.id === id) || null;
}

export function saveVehicle(payload) {
  if (payload.id) {
    vehicles = vehicles.map((v) => (v.id === payload.id ? { ...v, ...payload } : v));
    notify();
    return vehicles.find((v) => v.id === payload.id);
  }
  const resolvedImage = resolveVehicleImage(payload.name, payload.image);
  const newVehicle = {
    ...payload,
    id: `car-${Date.now()}`,
    image: resolvedImage,
    gallery: [resolvedImage],
    featured: Boolean(payload.featured),
    active: payload.active !== undefined ? payload.active : true,
  };
  vehicles = [newVehicle, ...vehicles];
  notify();
  return newVehicle;
}

export function deleteVehicle(id) {
  const hasActiveBooking = bookings.some(
    (b) =>
      b.vehicleId === id &&
      b.status !== 'Completed' &&
      b.status !== 'Cancelled'
  );
  if (hasActiveBooking) {
    throw new Error('Cannot delete a vehicle with active or upcoming bookings.');
  }
  vehicles = vehicles.filter((v) => v.id !== id);
  notify();
}

// --- Customer Functions ---

export function getCurrentCustomer() {
  return customers.find((c) => c.id === currentCustomerId) || customers[0];
}

export function updateCustomerProfile(payload) {
  customers = customers.map((c) =>
    c.id === currentCustomerId ? { ...c, ...payload } : c
  );
  notify();
  return getCurrentCustomer();
}

export function getCustomerBookings(customerId = currentCustomerId) {
  return bookings
    .filter((b) => b.customerId === customerId)
    .map(enrichBooking);
}

export function getCustomerPayments(customerId = currentCustomerId) {
  const customerBookingIds = new Set(
    bookings.filter((b) => b.customerId === customerId).map((b) => b.id)
  );
  return payments.filter((p) => customerBookingIds.has(p.bookingId));
}

export function createBooking(payload) {
  const vehicle = getVehicleById(payload.vehicleId);
  if (!vehicle) throw new Error('Selected vehicle not found.');
  if (!payload.pickupDate || !payload.returnDate || payload.returnDate < payload.pickupDate) {
    throw new Error('Return date must be on or after the pickup date.');
  }

  const vehicleConflict = bookings.some(
    (b) =>
      b.vehicleId === vehicle.id &&
      b.status !== 'Completed' &&
      b.status !== 'Cancelled' &&
      datesOverlap(b.pickupDate, b.returnDate, payload.pickupDate, payload.returnDate)
  );
  if (vehicleConflict) {
    throw new Error(
      `${vehicle.name} is already booked for overlapping dates. Please choose different dates.`
    );
  }

  const quote = calculateWeeklyQuote(
    payload.pickupDate,
    payload.returnDate,
    vehicle.weeklyRate
  );

  const nextNum = 1001 + bookings.length;
  const reference = `BK-${nextNum}`;
  const bookingId = `bk-${Date.now()}`;
  const today = new Date().toISOString().slice(0, 10);

  const paymentStatus =
    payload.paymentOutcome === 'failed' ? 'Failed (Demo)' : 'Paid (Demo)';

  const newBooking = {
    id: bookingId,
    reference,
    customerId: currentCustomerId,
    customerName: payload.fullName,
    customerEmail: payload.email,
    customerPhone: payload.phone,
    vehicleId: vehicle.id,
    pickupLocation: payload.pickupLocation,
    returnLocation: payload.returnLocation,
    pickupDate: payload.pickupDate,
    pickupTime: payload.pickupTime || '09:00',
    returnDate: payload.returnDate,
    returnTime: payload.returnTime || '09:00',
    weeks: quote.weeks,
    weeklyRate: vehicle.weeklyRate,
    totalAmount: quote.total,
    status: 'Pending',
    paymentStatus,
    assignedDriverId: null,
    createdAt: today,
  };

  bookings = [newBooking, ...bookings];

  const newPayment = {
    id: `pay-${Date.now()}`,
    bookingId,
    bookingRef: reference,
    customerName: payload.fullName,
    amount: quote.total,
    method: payload.paymentMethod || 'Demo Card •••• 4242',
    date: today,
    status: paymentStatus,
  };

  payments = [newPayment, ...payments];
  notify();
  return enrichBooking(newBooking);
}

export function updateCustomerBookingDates(bookingId, { pickupDate, returnDate }) {
  const existing = bookings.find((b) => b.id === bookingId);
  if (!existing) throw new Error('Booking not found.');
  if (existing.status !== 'Pending' && existing.status !== 'Confirmed') {
    throw new Error('Only Pending or Confirmed bookings can be edited.');
  }
  if (!pickupDate || !returnDate || returnDate < pickupDate) {
    throw new Error('Return date must be on or after the pickup date.');
  }

  const vehicleConflict = bookings.some(
    (b) =>
      b.id !== bookingId &&
      b.vehicleId === existing.vehicleId &&
      b.status !== 'Completed' &&
      b.status !== 'Cancelled' &&
      datesOverlap(b.pickupDate, b.returnDate, pickupDate, returnDate)
  );
  if (vehicleConflict) {
    throw new Error('This vehicle is already booked for overlapping dates.');
  }

  const quote = calculateWeeklyQuote(pickupDate, returnDate, existing.weeklyRate);

  let nextDriverId = existing.assignedDriverId;
  if (
    nextDriverId &&
    hasOverlappingAssignment(nextDriverId, pickupDate, returnDate, bookingId)
  ) {
    nextDriverId = null;
  }

  bookings = bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          pickupDate,
          returnDate,
          weeks: quote.weeks,
          totalAmount: quote.total,
          assignedDriverId: nextDriverId,
        }
      : b
  );

  payments = payments.map((p) =>
    p.bookingId === bookingId ? { ...p, amount: quote.total } : p
  );

  notify();
  return getBookingById(bookingId);
}

export function cancelCustomerBooking(bookingId) {
  const existing = bookings.find((b) => b.id === bookingId);
  if (!existing) throw new Error('Booking not found.');
  if (existing.status !== 'Pending' && existing.status !== 'Confirmed') {
    throw new Error('Only Pending or Confirmed bookings can be cancelled.');
  }

  const nextPaymentStatus =
    existing.paymentStatus === 'Paid (Demo)'
      ? 'Refunded (Demo)'
      : existing.paymentStatus;

  bookings = bookings.map((b) =>
    b.id === bookingId
      ? { ...b, status: 'Cancelled', paymentStatus: nextPaymentStatus }
      : b
  );

  payments = payments.map((p) =>
    p.bookingId === bookingId ? { ...p, status: nextPaymentStatus } : p
  );

  notify();
  return getBookingById(bookingId);
}

// --- Admin Booking Functions ---

export function getBookings(filters = {}) {
  let list = bookings.map(enrichBooking);
  if (filters.status && filters.status !== 'All') {
    list = list.filter((b) => b.status === filters.status);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (b) =>
        b.reference.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        (b.vehicle?.name || '').toLowerCase().includes(q)
    );
  }
  return list;
}

export function getBookingById(id) {
  const found = bookings.find((b) => b.id === id || b.reference === id);
  return found ? enrichBooking(found) : null;
}

export function updateBookingStatus(id, status) {
  bookings = bookings.map((b) => (b.id === id ? { ...b, status } : b));
  notify();
  return getBookingById(id);
}

// --- Driver & Verification Functions ---

function hasOverlappingAssignment(driverId, pickupDate, returnDate, excludeBookingId = null) {
  return bookings.some(
    (b) =>
      b.id !== excludeBookingId &&
      b.assignedDriverId === driverId &&
      b.status !== 'Completed' &&
      b.status !== 'Cancelled' &&
      datesOverlap(b.pickupDate, b.returnDate, pickupDate, returnDate)
  );
}

function getDriverDerivedStatus(driver) {
  const hasActiveAssignment = bookings.some(
    (b) =>
      b.assignedDriverId === driver.id &&
      (b.status === 'Confirmed' || b.status === 'Active')
  );
  return {
    ...driver,
    hasActiveAssignment,
    effectiveAvailability: hasActiveAssignment ? 'Assigned' : driver.availability,
  };
}

export function getAuthSession() {
  return authSession;
}

export function getAdminProfile() {
  return adminProfile;
}

export function updateAdminProfile(payload) {
  adminProfile = {
    ...adminProfile,
    name: payload.name !== undefined ? payload.name.trim() : adminProfile.name,
    email: payload.email !== undefined ? payload.email.trim() : adminProfile.email,
  };
  notify();
  return adminProfile;
}

export function login({ role, name = '', email = '', password = '', isRegister = false }) {
  const cleanEmail = email.trim().toLowerCase();

  if (role === 'admin') {
    if (!cleanEmail) throw new Error('Please enter an admin email.');
    authSession = { role: 'admin', userId: 'admin-1' };
    notify();
    return authSession;
  }

  if (role === 'driver') {
    if (!cleanEmail || !password) {
      throw new Error('Please enter driver email and password.');
    }
    const matched = drivers.find(
      (d) =>
        d.email.trim().toLowerCase() === cleanEmail &&
        (d.password || 'demo1234') === password
    );
    if (!matched) {
      throw new Error(
        'Invalid driver credentials. Ask Admin to verify your email and password.'
      );
    }
    currentDriverId = matched.id;
    authSession = { role: 'driver', userId: matched.id };
    notify();
    return authSession;
  }

  // Customer
  if (!cleanEmail || !password) {
    throw new Error('Please enter your email and password.');
  }
  const existingCustomer = customers.find(
    (c) => c.email.trim().toLowerCase() === cleanEmail
  );

  if (isRegister) {
    if (!name.trim()) throw new Error('Please enter your full name.');
    if (existingCustomer) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const createdCustomer = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: '+1 (555) 000-0000',
      address: '',
      password,
    };
    customers = [createdCustomer, ...customers];
    currentCustomerId = createdCustomer.id;
    authSession = { role: 'customer', userId: createdCustomer.id };
    notify();
    return authSession;
  }

  if (!existingCustomer) {
    throw new Error('No customer account found with this email. Please register first.');
  }
  if ((existingCustomer.password || 'demo1234') !== password) {
    throw new Error('Incorrect password. Please try again.');
  }
  currentCustomerId = existingCustomer.id;
  authSession = { role: 'customer', userId: existingCustomer.id };
  notify();
  return authSession;
}

export function logout() {
  authSession = { role: null, userId: null };
  notify();
}

export function createDriver({ name, email, phone, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (drivers.some((d) => d.email.trim().toLowerCase() === cleanEmail)) {
    throw new Error('A driver with this email already exists.');
  }
  const newDriver = {
    id: `drv-${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    password: password || 'demo1234',
    verificationStatus: 'Not Submitted',
    availability: 'Available',
    licenceNumber: '',
    licenceExpiry: '',
    licenceFrontUrl: '',
    licenceBackUrl: '',
    notes: 'Created by Admin. Awaiting licence submission.',
  };
  drivers = [newDriver, ...drivers];
  notify();
  return getDriverDerivedStatus(newDriver);
}

export function getDrivers(filters = {}) {
  let list = drivers.map(getDriverDerivedStatus);
  if (filters.verificationStatus && filters.verificationStatus !== 'All') {
    list = list.filter((d) => d.verificationStatus === filters.verificationStatus);
  }
  if (filters.availability && filters.availability !== 'All') {
    list = list.filter((d) => d.availability === filters.availability);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        (d.licenceNumber || '').toLowerCase().includes(q)
    );
  }
  return list;
}

export function updateDriverVerification(id, verificationStatus) {
  drivers = drivers.map((d) =>
    d.id === id ? { ...d, verificationStatus } : d
  );
  notify();
  return drivers.find((d) => d.id === id);
}

export function updateDriver(id, payload) {
  const cleanEmail = (payload.email || '').trim().toLowerCase();
  if (
    cleanEmail &&
    drivers.some((d) => d.id !== id && d.email.trim().toLowerCase() === cleanEmail)
  ) {
    throw new Error('Another driver already uses this email.');
  }
  drivers = drivers.map((d) =>
    d.id === id
      ? {
          ...d,
          name: payload.name !== undefined ? payload.name.trim() : d.name,
          email: payload.email !== undefined ? payload.email.trim() : d.email,
          phone: payload.phone !== undefined ? payload.phone.trim() : d.phone,
          availability: payload.availability !== undefined ? payload.availability : d.availability,
        }
      : d
  );
  notify();
  return getDriverProfile(id);
}

export function getEligibleDrivers(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return [];

  return drivers.map((d) => {
    const isVerified = d.verificationStatus === 'Verified';
    const isAvailable = d.availability === 'Available';
    const hasConflict = hasOverlappingAssignment(
      d.id,
      booking.pickupDate,
      booking.returnDate,
      booking.id
    );
    let reason = null;
    if (!isVerified) reason = `Verification: ${d.verificationStatus}`;
    else if (!isAvailable) reason = 'Marked Unavailable';
    else if (hasConflict) reason = 'Date conflict with another booking';

    return {
      ...d,
      eligible: isVerified && isAvailable && !hasConflict,
      ineligibleReason: reason,
    };
  });
}

export function assignDriver(bookingId, driverId) {
  bookings = bookings.map((b) =>
    b.id === bookingId ? { ...b, assignedDriverId: driverId } : b
  );
  notify();
  return getBookingById(bookingId);
}

// --- Driver Portal Functions ---

export function getDriverProfile(driverId = currentDriverId) {
  const found = drivers.find((d) => d.id === driverId) || drivers[0];
  return getDriverDerivedStatus(found);
}

export function setCurrentDemoDriver(driverId) {
  if (drivers.some((d) => d.id === driverId)) {
    currentDriverId = driverId;
    notify();
  }
}

export function submitDriverLicence(payload, driverId = currentDriverId) {
  drivers = drivers.map((d) =>
    d.id === driverId
      ? {
          ...d,
          licenceNumber: payload.licenceNumber,
          licenceExpiry: payload.licenceExpiry,
          licenceFrontUrl: payload.licenceFrontUrl || d.licenceFrontUrl,
          licenceBackUrl: payload.licenceBackUrl || d.licenceBackUrl,
          verificationStatus: 'Pending Review',
        }
      : d
  );
  notify();
  return getDriverProfile(driverId);
}

export function setDriverAvailability(availability, driverId = currentDriverId) {
  drivers = drivers.map((d) =>
    d.id === driverId ? { ...d, availability } : d
  );
  notify();
  return getDriverProfile(driverId);
}

export function getDriverAssignments(driverId = currentDriverId) {
  return bookings
    .filter(
      (b) =>
        b.assignedDriverId === driverId &&
        b.status !== 'Completed' &&
        b.status !== 'Cancelled'
    )
    .map(enrichBooking);
}

export function getDriverHistory(driverId = currentDriverId) {
  return bookings
    .filter((b) => b.assignedDriverId === driverId && b.status === 'Completed')
    .map(enrichBooking);
}

// --- Payment Functions ---

export function getPayments(filters = {}) {
  let list = [...payments];
  if (filters.status && filters.status !== 'All') {
    list = list.filter((p) => p.status === filters.status);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.bookingRef.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q)
    );
  }
  return list;
}

export function updatePaymentStatus(paymentId, status) {
  let linkedBookingId = null;
  payments = payments.map((p) => {
    if (p.id === paymentId) {
      linkedBookingId = p.bookingId;
      return { ...p, status };
    }
    return p;
  });
  if (linkedBookingId) {
    bookings = bookings.map((b) =>
      b.id === linkedBookingId ? { ...b, paymentStatus: status } : b
    );
  }
  notify();
}

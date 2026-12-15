// A neutral picture for vehicles that have no uploaded image yet
const NO_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#ECEAE3"/><text x="160" y="106" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#6B7280">No image</text></svg>'
)}`;

export function withImage(vehicle) {
  if (!vehicle) return vehicle;
  const hasImage = Boolean(vehicle.image);
  return {
    ...vehicle,
    hasImage,
    image: vehicle.image || NO_IMAGE,
    gallery: vehicle.gallery?.length ? vehicle.gallery : [vehicle.image || NO_IMAGE],
  };
}

export const withVehicleImage = (booking) => ({ ...booking, vehicle: withImage(booking.vehicle) });

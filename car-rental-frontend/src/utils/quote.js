// An estimate shown while choosing dates. The amount charged is calculated by the server.
export function calculateWeeklyQuote(pickupDate, returnDate, weeklyRate) {
  const rate = weeklyRate || 0;
  if (!pickupDate || !returnDate) return { rentalDays: 7, weeks: 1, weeklyRate: rate, total: rate };
  const diff = new Date(returnDate) - new Date(pickupDate);
  const rentalDays = Math.max(1, Math.round(diff / (24 * 60 * 60 * 1000)) || 1);
  const weeks = Math.ceil(rentalDays / 7);
  return { rentalDays, weeks, weeklyRate: rate, total: weeks * rate };
}

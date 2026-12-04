const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (Number.isNaN(dueDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new Error('Invalid fine calculation date');
  }
  if (ratePerDay < 0) throw new Error('Fine rate cannot be negative');
  if (returnDate <= dueDate) return 0;

  const lateDays = Math.ceil((returnDate.getTime() - dueDate.getTime()) / DAY_MS);
  return lateDays * ratePerDay;
}

export const calculateFineAmount = calculateFine;


// Local fallback for Prisma RentalMode
export type RentalMode = 'HOURLY' | 'DAILY' | 'MONTHLY';

export const calculateTotalCost = (
  startDate: Date,
  endDate: Date,
  mode: RentalMode,
  prices: { hourly: number; daily: number; monthly: number }
): number => {
  const diffMs = endDate.getTime() - startDate.getTime();
  if (diffMs <= 0) return 0;

  switch (mode) {
    case 'HOURLY': {
      const hours = Math.ceil(diffMs / (1000 * 60 * 60));
      return hours * prices.hourly;
    }
    case 'DAILY': {
      const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      return days * prices.daily;
    }
    case 'MONTHLY': {
      const months = Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 30));
      return months * prices.monthly;
    }
    default:
      return 0;
  }
};

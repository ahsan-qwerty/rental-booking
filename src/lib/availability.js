import { mockBookedVehicles } from './mockData';

const rangesOverlap = (
  startA,
  endA,
  startB,
  endB
) => {
  if (!startA || !endA || !startB || !endB) return false;
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  if (
    [aStart, aEnd, bStart, bEnd].some((v) => Number.isNaN(v)) ||
    aEnd < aStart ||
    bEnd < bStart
  ) {
    return false;
  }

  return aStart <= bEnd && bStart <= aEnd;
};

export const isVehicleAvailable = (vehicle) => {
  if (!vehicle.dateFrom || !vehicle.dateTo) return true;

  return !mockBookedVehicles.some(
    (booking) =>
      booking.vehicleType === vehicle.vehicleType &&
      rangesOverlap(
        vehicle.dateFrom,
        vehicle.dateTo,
        booking.dateFrom,
        booking.dateTo
      )
  );
};



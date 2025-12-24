import { DAILY_RATES } from './mockData';

export const calculateDays = (dateFrom, dateTo) => {
  if (!dateFrom || !dateTo) return 0;
  const from = new Date(dateFrom);
  const to = new Date(dateTo);
  if (isNaN(from.getTime()) || isNaN(to.getTime())) return 0;
  const diffMs = to.getTime() - from.getTime();
  if (diffMs < 0) return 0;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return Math.floor(diffDays) + 1;
};

export const getDailyRate = (vehicleType) =>
  DAILY_RATES[vehicleType] || 0;

export const calculateVehicleCost = (
  vehicle
) => {
  if (!vehicle.days || vehicle.days <= 0) return 0;
  return vehicle.days * getDailyRate(vehicle.vehicleType);
};

export const calculateTotalCost = (vehicles) =>
  vehicles.reduce((sum, v) => sum + (v.estimatedCost || 0), 0);



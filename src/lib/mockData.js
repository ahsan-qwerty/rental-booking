export const DAILY_RATES = {

  // TDAP rental specific vehicles
  FORTUNER_1: 175000,
  FORTUNER_2: 175000,
  COASTER_1: 350000,
  COASTER_2: 350000,
};

export const mockApplicant = {
  organization: '',
  name: '',
  designation: '',
  contact: '',
  email: '',
  officeAddress: '',
};

export const mockBookedVehicles = [
  {
    vehicleType: 'PRADO',
    dateFrom: '2025-01-10',
    dateTo: '2025-01-12',
  },
];

export const createEmptyVehicleRequest = (id) => ({
  id,
  vehicleType: 'PRADO',
  dateFrom: '',
  dateTo: '',
  days: 0,
  available: true,
  estimatedCost: 0,
});

export const createInitialRequisition = () => ({
  applicant: mockApplicant,
  purpose: '',
  vehicles: [createEmptyVehicleRequest('1')],
  sopAccepted: false,
  totalCost: 0,
  status: 'DRAFT',
});



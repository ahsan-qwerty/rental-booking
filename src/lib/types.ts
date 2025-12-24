export type VehicleType = 'PRADO' | 'LAND_CRUISER';

export interface Applicant {
  organization: string;
  name: string;
  designation: string;
  contact: string;
  email: string;
  officeAddress: string;
}

export interface VehicleRequest {
  id: string;
  vehicleType: VehicleType;
  dateFrom: string;
  dateTo: string;
  days: number;
  available: boolean;
  estimatedCost: number;
}

export interface Requisition {
  applicant: Applicant;
  purpose: string;
  vehicles: VehicleRequest[];
  sopAccepted: boolean;
  totalCost: number;
  status: 'DRAFT' | 'SUBMITTED';
}



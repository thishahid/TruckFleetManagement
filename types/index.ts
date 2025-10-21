export interface Truck {
  id: string;
  number: string;
  name: string;
  status: 'idle' | 'on-trip' | 'maintenance';
  purchaseDate: string;
  insuranceExpiry: string;
  lastServiceDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  truckId: string;
  driverId: string;
  date: string;
  origin: string;
  destination: string;
  travelKm: number;
  freightEarnings: number;
  otherIncome: number;
  dieselCost: number;
  litersPurchased: number;
  driverFund: number;
  provisions: number;
  tolls: number;
  loadingCharges: number;
  repairs: number;
  fines: number;
  otherExpenses: number;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  truckId: string;
  type: 'insurance' | 'tax' | 'loan' | 'service' | 'other';
  amount: number;
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}
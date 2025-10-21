import { Trip } from '../types';

export const calculateTripProfit = (trip: Trip): number => {
  const totalIncome = trip.freightEarnings + trip.otherIncome;
  const totalExpenses = trip.dieselCost + trip.provisions + trip.tolls + 
                         trip.loadingCharges + trip.repairs + trip.fines + trip.otherExpenses;
  return totalIncome - totalExpenses;
};

export const calculateDriverSettlement = (trip: Trip): number => {
  const driverExpenses = trip.provisions + trip.tolls + trip.loadingCharges + 
                         trip.repairs + trip.fines + trip.otherExpenses;
  return trip.driverFund - driverExpenses;
};

export const calculateFuelEfficiency = (km: number, liters: number): number => {
  return liters > 0 ? km / liters : 0;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num);
};
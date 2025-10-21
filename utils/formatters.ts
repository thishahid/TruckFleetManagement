import { format, parseISO } from 'date-fns';

export const formatDate = (dateString: string): string => {
  try {
    return format(parseISO(dateString), 'dd MMM yyyy');
  } catch (error) {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    return format(parseISO(dateString), 'dd MMM yyyy, hh:mm a');
  } catch (error) {
    return dateString;
  }
};

export const formatKm = (km: number): string => {
  return `${km.toFixed(1)} km`;
};

export const formatFuelEfficiency = (kmPerLiter: number): string => {
  return `${kmPerLiter.toFixed(2)} km/l`;
};

export const getTruckStatusColor = (status: string): string => {
  switch (status) {
    case 'idle':
      return '#4CAF50'; // Green
    case 'on-trip':
      return '#2196F3'; // Blue
    case 'maintenance':
      return '#FF9800'; // Orange
    default:
      return '#9E9E9E'; // Gray
  }
};
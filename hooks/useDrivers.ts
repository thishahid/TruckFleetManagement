import { useEffect, useState } from 'react';
import {
    deleteDriver,
    getDrivers,
    insertDriver,
    updateDriver
} from '../database/queries';
import { Driver } from '../types';

export const useDriver = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const data = await getDrivers();
      setDrivers(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch drivers');
      console.error('Error fetching drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  const addDriver = async (driver: Omit<Driver, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      await insertDriver(driver);
      await fetchDrivers();
      return true;
    } catch (err) {
      setError('Failed to add driver');
      console.error('Error adding driver:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const editDriver = async (driver: Partial<Driver> & { id: string }) => {
    try {
      setLoading(true);
      await updateDriver(driver);
      await fetchDrivers();
      return true;
    } catch (err) {
      setError('Failed to update driver');
      console.error('Error updating driver:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeDriver = async (id: string) => {
    try {
      setLoading(true);
      await deleteDriver(id);
      await fetchDrivers();
      return true;
    } catch (err) {
      setError('Failed to delete driver');
      console.error('Error deleting driver:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getDriverById = (id: string): Driver | undefined => {
    return drivers.find(driver => driver.id === id);
  };

  const getDriverByName = (name: string): Driver | undefined => {
    return drivers.find(driver => 
      driver.name.toLowerCase().includes(name.toLowerCase())
    );
  };

  const getDriverByLicense = (licenseNumber: string): Driver | undefined => {
    return drivers.find(driver => driver.licenseNumber === licenseNumber);
  };

  const getDriverByPhone = (phone: string): Driver | undefined => {
    return drivers.find(driver => driver.phone === phone);
  };

  const getActiveDrivers = (): Driver[] => {
    // In a real app, you might have an 'active' field
    // For now, we'll return all drivers
    return drivers;
  };

  const searchDrivers = (query: string): Driver[] => {
    if (!query.trim()) return drivers;
    
    const lowerQuery = query.toLowerCase();
    return drivers.filter(driver => 
      driver.name.toLowerCase().includes(lowerQuery) ||
      driver.licenseNumber.toLowerCase().includes(lowerQuery) ||
      driver.phone.includes(query)
    );
  };

  const getDriverOptions = () => {
    return drivers.map(driver => ({
      label: `${driver.name} (${driver.phone})`,
      value: driver.id,
      driver,
    }));
  };

  const validateDriver = (driver: Omit<Driver, 'id' | 'createdAt' | 'updatedAt'>) => {
    const errors: Record<string, string> = {};
    
    if (!driver.name.trim()) {
      errors.name = 'Driver name is required';
    }
    
    if (!driver.licenseNumber.trim()) {
      errors.licenseNumber = 'License number is required';
    } else if (getDriverByLicense(driver.licenseNumber)) {
      errors.licenseNumber = 'License number already exists';
    }
    
    if (!driver.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(driver.phone)) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    } else if (getDriverByPhone(driver.phone)) {
      errors.phone = 'Phone number already exists';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  return {
    drivers,
    loading,
    error,
    addDriver,
    editDriver,
    removeDriver,
    getDriverById,
    getDriverByName,
    getDriverByLicense,
    getDriverByPhone,
    getActiveDrivers,
    searchDrivers,
    getDriverOptions,
    validateDriver,
    refreshDrivers: fetchDrivers,
  };
};
import { useEffect, useState } from 'react';
import { deleteTruck, getTrucks, insertTruck, updateTruck } from '../database/queries';
import { Truck } from '../types';

export const useTrucks = () => {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrucks = async () => {
    try {
      setLoading(true);
      const data = await getTrucks();
      setTrucks(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch trucks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addTruck = async (truck: Omit<Truck, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await insertTruck(truck);
      await fetchTrucks();
    } catch (err) {
      setError('Failed to add truck');
      console.error(err);
    }
  };

  const editTruck = async (truck: Partial<Truck> & { id: string }) => {
    try {
      await updateTruck(truck);
      await fetchTrucks();
    } catch (err) {
      setError('Failed to update truck');
      console.error(err);
    }
  };

  const removeTruck = async (id: string) => {
    try {
      await deleteTruck(id);
      await fetchTrucks();
    } catch (err) {
      setError('Failed to delete truck');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, []);

  return {
    trucks,
    loading,
    error,
    addTruck,
    editTruck,
    removeTruck,
    refreshTrucks: fetchTrucks,
  };
};
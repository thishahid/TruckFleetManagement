import { useEffect, useState } from 'react';
import { deleteTrip, getTrips, insertTrip, updateTrip } from '../database/queries';
import { Trip } from '../types';

export const useTrips = (truckId?: string) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const data = await getTrips(truckId);
      setTrips(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch trips');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addTrip = async (trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await insertTrip(trip);
      await fetchTrips();
    } catch (err) {
      setError('Failed to add trip');
      console.error(err);
    }
  };

  const editTrip = async (trip: Partial<Trip> & { id: string }) => {
    try {
      await updateTrip(trip);
      await fetchTrips();
    } catch (err) {
      setError('Failed to update trip');
      console.error(err);
    }
  };

  const removeTrip = async (id: string) => {
    try {
      await deleteTrip(id);
      await fetchTrips();
    } catch (err) {
      setError('Failed to delete trip');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [truckId]);

  return {
    trips,
    loading,
    error,
    addTrip,
    editTrip,
    removeTrip,
    refreshTrips: fetchTrips,
  };
};
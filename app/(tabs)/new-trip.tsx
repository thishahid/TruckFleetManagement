import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { TripForm } from '../../components/forms/TripForm';
import { getDrivers } from '../../database/queries'; // Adjust path as needed
import { useTrips } from '../../hooks/useTrips';
import { useTrucks } from '../../hooks/useTrucks';
import { Driver, Trip } from '../../types';

export default function NewTripScreen() {
  const { addTrip, loading: tripLoading } = useTrips();
  const { trucks } = useTrucks();
  
  const [selectedTruck, setSelectedTruck] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    // If there's only one truck, select it automatically
    if (trucks.length === 1) {
      setSelectedTruck(trucks[0].id);
      setShowForm(true);
    }
  }, [trucks]);

  useEffect(() => {
    // Fetch drivers
    const fetchDrivers = async () => {
      try {
        const data = await getDrivers();
        setDrivers(data);
      } catch (err) {
        console.error('Error fetching drivers:', err);
      }
    };
    
    fetchDrivers();
  }, []);

  const handleTruckSelect = (truckId: string) => {
    setSelectedTruck(truckId);
    setShowForm(true);
  };

  const handleSubmit = async (tripData: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await addTrip({
        ...tripData,
        truckId: selectedTruck,
      });
      Alert.alert('Success', 'Trip added successfully!');
      // Reset form
      setShowForm(false);
      setSelectedTruck('');
    } catch (error) {
      Alert.alert('Error', 'Failed to add trip. Please try again.');
    }
  };

  if (trucks.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <View style={styles.emptyIconCircle}>
                <View style={styles.emptyIconInner} />
              </View>
            </View>
            <View style={styles.emptyTextContainer}>
              <View style={styles.emptyTitle} />
              <View style={styles.emptySubtitle} />
              <View style={styles.emptyButton} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (!showForm && trucks.length > 1) {
    return (
      <View style={styles.container}>
        <View style={styles.truckSelectionContainer}>
          <View style={styles.header}>
            <View style={styles.title} />
            <View style={styles.subtitle} />
          </View>
          
          <View style={styles.truckList}>
            {trucks.map(truck => (
              <View key={truck.id} style={styles.truckCard}>
                <View style={styles.truckInfo}>
                  <View style={styles.truckNumber} />
                  <View style={styles.truckName} />
                </View>
                <View style={styles.selectButton} />
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TripForm
        onSubmit={handleSubmit}
        drivers={drivers.map(d => ({ id: d.id, name: d.name }))}
        loading={tripLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 24,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIconInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
  },
  emptyTextContainer: {
    alignItems: 'center',
    width: '100%',
  },
  emptyTitle: {
    width: '60%',
    height: 24,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  emptySubtitle: {
    width: '80%',
    height: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginBottom: 24,
  },
  emptyButton: {
    width: 120,
    height: 40,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
  },
  truckSelectionContainer: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    width: '70%',
    height: 28,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  subtitle: {
    width: '50%',
    height: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
  },
  truckList: {
    gap: 12,
  },
  truckCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  truckInfo: {
    flex: 1,
  },
  truckNumber: {
    width: '40%',
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 4,
  },
  truckName: {
    width: '60%',
    height: 14,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
  },
  selectButton: {
    width: 80,
    height: 32,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
  },
});
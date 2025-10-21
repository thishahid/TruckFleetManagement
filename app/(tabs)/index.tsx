import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';
import { Colors } from '../../constants/Colors';
import { useReports } from '../../hooks/useReports';
import { useTrips } from '../../hooks/useTrips';
import { useTrucks } from '../../hooks/useTrucks';
import { Truck } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { formatDate, getTruckStatusColor } from '../../utils/formatters';

export default function HomeScreen() {
  const { trucks, loading: trucksLoading } = useTrucks();
  const { trips, loading: tripsLoading } = useTrips();
  const { reportData, loading: reportsLoading } = useReports();
  const router = useRouter();
  
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));
  
  // Calculate summary data
  const totalActiveTrucks = trucks.filter(t => t.status === 'on-trip').length;
  const totalTrucks = trucks.length;
  
  // Get current month trips
  const currentMonthTrips = trips.filter(trip => 
    trip.date.startsWith(currentMonth)
  );
  const totalTripsThisMonth = currentMonthTrips.length;
  
  // Calculate pending tasks (insurance expiry reminders)
  const pendingTasks = trucks.filter(truck => {
    const insuranceDate = new Date(truck.insuranceExpiry);
    const today = new Date();
    const diffTime = insuranceDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays >= 0;
  });

  const handleAddTruck = () => {
    router.push({ pathname: '/modal', params: { type: 'add-truck' }});
  };

  const handleAddTrip = () => {
    router.push('/(tabs)/new-trip');
  };

  const handleTruckPress = (truck: Truck) => {
    router.push({
      pathname: '/(tabs)/truck-dashboard',
      params: { truckId: truck.id }
    });
  };

  const handleProfilePress = () => {
    router.push({ pathname: '/modal', params: { type: 'settings' } });
  };

  if (trucksLoading || tripsLoading || reportsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="subtitle">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text variant="title">Welcome back!</Text>
          <Text variant="caption">Manage your fleet efficiently</Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={handleProfilePress}>
          <MaterialIcons name="account-circle" size={32} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Total Fleet Profit</Text>
          <Text variant="title" style={styles.cardValue}>
            {formatCurrency(reportData?.totalProfit || 0)}
          </Text>
          <Text variant="caption">This Month</Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Active Trucks</Text>
          <Text variant="title" style={styles.cardValue}>
            {totalActiveTrucks}/{totalTrucks}
          </Text>
          <Text variant="caption">On Road</Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Trips Completed</Text>
          <Text variant="title" style={styles.cardValue}>
            {totalTripsThisMonth}
          </Text>
          <Text variant="caption">This Month</Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Pending Tasks</Text>
          <Text variant="title" style={[styles.cardValue, pendingTasks.length > 0 && styles.warning]}>
            {pendingTasks.length}
          </Text>
          <Text variant="caption">Reminders</Text>
        </Card>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <Text variant="subtitle" style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <Button
            title="Add New Trip"
            onPress={handleAddTrip}
            variant="primary"
            style={styles.actionButton}
          />
          <Button
            title="Add Truck"
            onPress={handleAddTruck}
            variant="secondary"
            style={styles.actionButton}
          />
        </View>
      </View>

      {/* Your Trucks List */}
      <View style={styles.trucksContainer}>
        <Text variant="subtitle" style={styles.sectionTitle}>Your Trucks</Text>
        
        {trucks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text variant="body" style={styles.emptyText}>
              No trucks added yet. Tap "Add Truck" to get started.
            </Text>
          </Card>
        ) : (
          trucks.map(truck => {
            // Get last trip for this truck
            const lastTrip = trips
              .filter(t => t.truckId === truck.id)
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
            
            return (
              <TouchableOpacity
                key={truck.id}
                onPress={() => handleTruckPress(truck)}
              >
                <Card style={styles.truckCard}>
                  <View style={styles.truckHeader}>
                    <View>
                      <Text variant="subtitle">{truck.number}</Text>
                      <Text variant="caption">{truck.name}</Text>
                    </View>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: getTruckStatusColor(truck.status) + '20' }
                    ]}>
                      <Text variant="caption" style={[
                        styles.statusText,
                        { color: getTruckStatusColor(truck.status) }
                      ]}>
                        {truck.status.replace('-', ' ')}
                      </Text>
                    </View>
                  </View>
                  
                  {lastTrip && (
                    <View style={styles.lastTripInfo}>
                      <Text variant="caption">Last Trip:</Text>
                      <Text variant="body" style={styles.profitText}>
                        {formatCurrency(lastTrip.freightEarnings + lastTrip.otherIncome)}
                      </Text>
                      <Text variant="caption" style={styles.dateText}>
                        {formatDate(lastTrip.date)}
                      </Text>
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    backgroundColor: Colors.card,
  },
  profileButton: {
    padding: 4,
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: 16,
  },
  cardLabel: {
    marginBottom: 4,
  },
  cardValue: {
    color: Colors.primary,
  },
  warning: {
    color: Colors.warning,
  },
  actionsContainer: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  trucksContainer: {
    padding: 16,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textLight,
  },
  truckCard: {
    marginBottom: 12,
  },
  truckHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    textTransform: 'capitalize',
  },
  lastTripInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profitText: {
    fontWeight: '600',
    color: Colors.success,
  },
  dateText: {
    marginLeft: 'auto',
  },
});
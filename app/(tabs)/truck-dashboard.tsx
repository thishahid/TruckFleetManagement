import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';
import { Colors } from '../../constants/Colors';
import { useExpenses } from '../../hooks/useExpenses';
import { useTrips } from '../../hooks/useTrips';
import { useTrucks } from '../../hooks/useTrucks';
import { Expense, Trip, Truck } from '../../types';
import { calculateFuelEfficiency, formatCurrency, formatNumber } from '../../utils/calculations';
import { formatDate, formatFuelEfficiency, formatKm } from '../../utils/formatters';

type TruckDashboardParams = {
  truckId?: string;
};

type TabType = 'trips' | 'expenses' | 'documents';

type TruckStats = {
  totalProfit: number;
  totalKm: number;
  avgFuelEfficiency: number;
  profitPerKm: number;
  tripCount: number;
};

export default function TruckDashboardScreen() {
  const { trucks } = useTrucks();
  const { trips, addTrip, removeTrip } = useTrips();
  const { expenses, addExpense } = useExpenses();

  const router = useRouter();
  const params = useLocalSearchParams<TruckDashboardParams>();
  const { truckId } = params;
  
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('trips');

  // Calculate truck statistics
  const getTruckStats = (truckId: string): TruckStats => {
    const truckTrips = trips.filter(t => t.truckId === truckId);
    const truckExpenses = expenses.filter(e => e.truckId === truckId);
    
    const totalProfit = truckTrips.reduce((sum, trip) => {
      const income = trip.freightEarnings + trip.otherIncome;
      const tripExpenses = trip.dieselCost + trip.provisions + trip.tolls + 
                      trip.loadingCharges + trip.repairs + trip.fines + trip.otherExpenses;
      return sum + (income - tripExpenses);
    }, 0);
    
    const totalKm = truckTrips.reduce((sum, trip) => sum + trip.travelKm, 0);
    const totalLiters = truckTrips.reduce((sum, trip) => sum + trip.litersPurchased, 0);
    const avgFuelEfficiency = calculateFuelEfficiency(totalKm, totalLiters);
    const profitPerKm = totalKm > 0 ? totalProfit / totalKm : 0;
    
    return {
      totalProfit,
      totalKm,
      avgFuelEfficiency,
      profitPerKm,
      tripCount: truckTrips.length,
    };
  };

  useEffect(() => {
    if (truckId && trucks.length > 0) {
      const truck = trucks.find(t => t.id === truckId);
      if (truck) {
        setSelectedTruck(truck);
      }
    }
  }, [truckId, trucks]);

  const handleAddTrip = () => {
    if (!selectedTruck) {
      Alert.alert('Select Truck', 'Please select a truck first');
      return;
    }
    router.push({
      pathname: '/(tabs)/new-trip',
      params: { truckId: selectedTruck.id }
    });
  };

  const handleAddExpense = () => {
    if (!selectedTruck) {
      Alert.alert('Select Truck', 'Please select a truck first');
      return;
    }
    router.push({ 
      pathname: '/modal', 
      params: { type: 'add-expense', truckId: selectedTruck.id } 
    });
  };

  const handleTripPress = (trip: Trip) => {
    Alert.alert('Trip Details', `Trip from ${trip.origin} to ${trip.destination}`);
  };

  const handleEditTruck = () => {
    if (!selectedTruck) {
      Alert.alert('Select Truck', 'Please select a truck first');
      return;
    }
    // Navigate to the modal with edit-truck type
    router.push({ 
      pathname: '/modal', 
      params: { type: 'edit-truck', truckId: selectedTruck.id } 
    });
  };

  const renderTruckSelector = () => (
    <View style={styles.truckSelector}>
      <Text variant="subtitle" style={styles.sectionTitle}>Select Truck</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {trucks.map(truck => (
          <TouchableOpacity
            key={truck.id}
            onPress={() => setSelectedTruck(truck)}
            style={[
              styles.truckChip,
              selectedTruck?.id === truck.id && styles.selectedTruckChip
            ]}
          >
            <Text variant="body" style={[
              styles.truckChipText,
              selectedTruck?.id === truck.id && styles.selectedTruckChipText
            ]}>
              {truck.number}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderKPIs = () => {
    if (!selectedTruck) return null;
    
    const stats = getTruckStats(selectedTruck.id);
    
    return (
      <View style={styles.kpiContainer}>
        <Card style={styles.kpiCard}>
          <Text variant="caption" style={styles.kpiLabel}>Total Profit/Loss</Text>
          <Text variant="title" style={[
            styles.kpiValue,
            stats.totalProfit >= 0 ? styles.profit : styles.loss
          ]}>
            {formatCurrency(stats.totalProfit)}
          </Text>
        </Card>
        
        <Card style={styles.kpiCard}>
          <Text variant="caption" style={styles.kpiLabel}>Total KM</Text>
          <Text variant="title" style={styles.kpiValue}>
            {formatNumber(stats.totalKm)}
          </Text>
        </Card>
        
        <Card style={styles.kpiCard}>
          <Text variant="caption" style={styles.kpiLabel}>Avg Fuel Efficiency</Text>
          <Text variant="title" style={styles.kpiValue}>
            {formatFuelEfficiency(stats.avgFuelEfficiency)}
          </Text>
        </Card>
        
        <Card style={styles.kpiCard}>
          <Text variant="caption" style={styles.kpiLabel}>Profit per KM</Text>
          <Text variant="title" style={[
            styles.kpiValue,
            stats.profitPerKm >= 0 ? styles.profit : styles.loss
          ]}>
            {formatCurrency(stats.profitPerKm)}
          </Text>
        </Card>
      </View>
    );
  };

  const renderActions = () => (
    <View style={styles.actionsContainer}>
      <Button
        title="+ Add New Trip"
        onPress={handleAddTrip}
        variant="primary"
        style={styles.actionButton}
      />
      <Button
        title="+ Add Recurring Expense"
        onPress={handleAddExpense}
        variant="secondary"
        style={styles.actionButton}
      />
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'trips' && styles.activeTab]}
        onPress={() => setActiveTab('trips')}
      >
        <Text variant="body" style={[
          styles.tabText,
          activeTab === 'trips' && styles.activeTabText
        ]}>
          Trips
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'expenses' && styles.activeTab]}
        onPress={() => setActiveTab('expenses')}
      >
        <Text variant="body" style={[
          styles.tabText,
          activeTab === 'expenses' && styles.activeTabText
        ]}>
          Expenses
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'documents' && styles.activeTab]}
        onPress={() => setActiveTab('documents')}
      >
        <Text variant="body" style={[
          styles.tabText,
          activeTab === 'documents' && styles.activeTabText
        ]}>
          Documents
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTrips = () => {
    if (!selectedTruck) return null;
    
    const truckTrips = trips
      .filter(t => t.truckId === selectedTruck.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (truckTrips.length === 0) {
      return (
        <Card style={styles.emptyCard}>
          <Text variant="body" style={styles.emptyText}>
            No trips recorded for this truck yet.
          </Text>
        </Card>
      );
    }
    
    return truckTrips.map(trip => {
      const profit = (trip.freightEarnings + trip.otherIncome) - 
                    (trip.dieselCost + trip.provisions + trip.tolls + 
                     trip.loadingCharges + trip.repairs + trip.fines + trip.otherExpenses);
      
      return (
        <TouchableOpacity key={trip.id} onPress={() => handleTripPress(trip)}>
          <Card style={styles.tripCard}>
            <View style={styles.tripHeader}>
              <View>
                <Text variant="subtitle">{formatDate(trip.date)}</Text>
                <Text variant="caption">{trip.origin} → {trip.destination}</Text>
              </View>
              <Text variant="subtitle" style={[
                styles.profitText,
                profit >= 0 ? styles.profit : styles.loss
              ]}>
                {formatCurrency(profit)}
              </Text>
            </View>
            <View style={styles.tripDetails}>
              <Text variant="caption">{formatKm(trip.travelKm)}</Text>
              <Text variant="caption">•</Text>
              <Text variant="caption">{formatFuelEfficiency(calculateFuelEfficiency(trip.travelKm, trip.litersPurchased))}</Text>
            </View>
          </Card>
        </TouchableOpacity>
      );
    });
  };

    const renderExpenses = () => {
    if (!selectedTruck) return null;
    
    const truckExpenses = expenses
        .filter((e: Expense) => e.truckId === selectedTruck.id)  // Added type annotation
        .sort((a: Expense, b: Expense) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (truckExpenses.length === 0) {
        return (
        <Card style={styles.emptyCard}>
            <Text variant="body" style={styles.emptyText}>
            No recurring expenses recorded for this truck yet.
            </Text>
        </Card>
        );
    }
    
    return truckExpenses.map((expense: Expense) => (
        <Card key={expense.id} style={styles.expenseCard}>
        <View style={styles.expenseHeader}>
            <View>
            <Text variant="subtitle" style={{ textTransform: 'capitalize' }}>
                {expense.type}
            </Text>
            <Text variant="caption">{formatDate(expense.date)}</Text>
            </View>
            <Text variant="subtitle" style={styles.expenseAmount}>
            {formatCurrency(expense.amount)}
            </Text>
        </View>
        <Text variant="caption">{expense.description}</Text>
        </Card>
    ));
    };

  const renderDocuments = () => (
    <Card style={styles.emptyCard}>
      <Text variant="body" style={styles.emptyText}>
        Document management feature coming soon.
      </Text>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      {renderTruckSelector()}
      
      {selectedTruck && (
        <>
          <Card style={styles.truckHeaderCard}>
            <View style={styles.truckHeaderRow}>
              <View>
                <Text variant="title">{selectedTruck.number}</Text>
                <Text variant="caption">{selectedTruck.name}</Text>
              </View>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={handleEditTruck}
              >
                <MaterialIcons name="edit" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </Card>
          
          {renderKPIs()}
          {renderActions()}
          {renderTabs()}
          
          <View style={styles.contentContainer}>
            {activeTab === 'trips' && renderTrips()}
            {activeTab === 'expenses' && renderExpenses()}
            {activeTab === 'documents' && renderDocuments()}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  truckSelector: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  truckChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: Colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectedTruckChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  truckChipText: {
    color: Colors.text,
  },
  selectedTruckChipText: {
    color: Colors.card,
  },
  truckHeaderCard: {
    margin: 16,
    marginTop: 0,
  },
  truckHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
  },
  kpiContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: 16,
  },
  kpiLabel: {
    marginBottom: 4,
  },
  kpiValue: {
    color: Colors.primary,
  },
  profit: {
    color: Colors.success,
  },
  loss: {
    color: Colors.error,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: Colors.card,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    color: Colors.textLight,
  },
  activeTabText: {
    color: Colors.card,
    fontWeight: '600',
  },
  contentContainer: {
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
  tripCard: {
    marginBottom: 12,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  profitText: {
    fontWeight: '600',
  },
  tripDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expenseCard: {
    marginBottom: 12,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  expenseAmount: {
    color: Colors.error,
    fontWeight: '600',
  },
});
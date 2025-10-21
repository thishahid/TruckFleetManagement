import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import { TruckForm } from '../components/forms/TruckForm';
import { Button } from '../components/ui/Button';
import { Text } from '../components/ui/Text';
import { Colors } from '../constants/Colors';
import { useTrucks } from '../hooks/useTrucks';

interface ModalScreenProps {
  type: 'add-truck' | 'add-expense' | 'settings';
}

export default function ModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addTruck, loading } = useTrucks();
  
  // Get modal type from router params
  const type = (params.type as ModalScreenProps['type']) || 'add-truck';

  const handleClose = () => {
    router.back();
  };

  const handleAddTruck = async (truckData: any) => {
    try {
      await addTruck(truckData);
      Alert.alert('Success', 'Truck added successfully!');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to add truck. Please try again.');
    }
  };

  const renderContent = () => {
    switch (type) {
      case 'add-truck':
        return (
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="title">Add New Truck</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <MaterialIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <TruckForm onSubmit={handleAddTruck} loading={loading} />
          </View>
        );
        
      case 'add-expense':
        return (
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="title">Add Recurring Expense</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <MaterialIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.placeholder}>
              <Text variant="body">Expense form coming soon</Text>
            </View>
          </View>
        );
        
      case 'settings':
        return (
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="title">Settings</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <MaterialIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.settingsContainer}>
              <View style={styles.settingItem}>
                <Text variant="body">Currency</Text>
                <Text variant="body" style={styles.settingValue}>INR (₹)</Text>
              </View>
              <View style={styles.settingItem}>
                <Text variant="body">Distance Unit</Text>
                <Text variant="body" style={styles.settingValue}>Kilometers</Text>
              </View>
              <View style={styles.settingItem}>
                <Text variant="body">Fuel Unit</Text>
                <Text variant="body" style={styles.settingValue}>Liters</Text>
              </View>
              <Button
                title="Export All Data"
                variant="secondary"
                style={styles.exportButton}
                onPress={() => Alert.alert('Export', 'Data export feature coming soon')}
              />
              <Button
                title="Clear All Data"
                variant="danger"
                style={styles.clearButton}
                onPress={() => {
                  Alert.alert(
                    'Clear All Data',
                    'Are you sure you want to delete all data? This action cannot be undone.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Deleted', 'All data cleared') },
                    ]
                  );
                }}
              />
            </View>
          </View>
        );
        
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={handleClose}
      />
      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    flex: 1,
    marginTop: 100,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  closeButton: {
    padding: 4,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsContainer: {
    padding: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingValue: {
    color: Colors.textLight,
  },
  exportButton: {
    marginTop: 24,
  },
  clearButton: {
    marginTop: 12,
  },
});
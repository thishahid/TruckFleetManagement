import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Trip } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Text } from '../ui/Text';

interface TripFormProps {
  onSubmit: (trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Partial<Trip>;
  drivers: { id: string; name: string }[];
  loading?: boolean;
}

export const TripForm: React.FC<TripFormProps> = ({
  onSubmit,
  initialData,
  drivers,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    truckId: initialData?.truckId || '',
    driverId: initialData?.driverId || '',
    date: initialData?.date || new Date().toISOString().split('T')[0],
    origin: initialData?.origin || '',
    destination: initialData?.destination || '',
    travelKm: initialData?.travelKm?.toString() || '',
    freightEarnings: initialData?.freightEarnings?.toString() || '',
    otherIncome: initialData?.otherIncome?.toString() || '',
    dieselCost: initialData?.dieselCost?.toString() || '',
    litersPurchased: initialData?.litersPurchased?.toString() || '',
    driverFund: initialData?.driverFund?.toString() || '',
    provisions: initialData?.provisions?.toString() || '',
    tolls: initialData?.tolls?.toString() || '',
    loadingCharges: initialData?.loadingCharges?.toString() || '',
    repairs: initialData?.repairs?.toString() || '',
    fines: initialData?.fines?.toString() || '',
    otherExpenses: initialData?.otherExpenses?.toString() || '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const tripData = {
      truckId: formData.truckId,
      driverId: formData.driverId,
      date: formData.date,
      origin: formData.origin,
      destination: formData.destination,
      travelKm: parseFloat(formData.travelKm) || 0,
      freightEarnings: parseFloat(formData.freightEarnings) || 0,
      otherIncome: parseFloat(formData.otherIncome) || 0,
      dieselCost: parseFloat(formData.dieselCost) || 0,
      litersPurchased: parseFloat(formData.litersPurchased) || 0,
      driverFund: parseFloat(formData.driverFund) || 0,
      provisions: parseFloat(formData.provisions) || 0,
      tolls: parseFloat(formData.tolls) || 0,
      loadingCharges: parseFloat(formData.loadingCharges) || 0,
      repairs: parseFloat(formData.repairs) || 0,
      fines: parseFloat(formData.fines) || 0,
      otherExpenses: parseFloat(formData.otherExpenses) || 0,
    };

    onSubmit(tripData);
  };

  const calculateTotals = () => {
    const totalIncome = (parseFloat(formData.freightEarnings) || 0) + 
                       (parseFloat(formData.otherIncome) || 0);
    const totalExpenses = (parseFloat(formData.dieselCost) || 0) + 
                         (parseFloat(formData.provisions) || 0) +
                         (parseFloat(formData.tolls) || 0) +
                         (parseFloat(formData.loadingCharges) || 0) +
                         (parseFloat(formData.repairs) || 0) +
                         (parseFloat(formData.fines) || 0) +
                         (parseFloat(formData.otherExpenses) || 0);
    const profit = totalIncome - totalExpenses;
    
    return { totalIncome, totalExpenses, profit };
  };

  const { totalIncome, totalExpenses, profit } = calculateTotals();

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Text variant="title" style={styles.sectionTitle}>Trip Information</Text>
        
        <Input
          label="Date"
          value={formData.date}
          onChangeText={(text) => handleInputChange('date', text)}
          placeholder="YYYY-MM-DD"
        />
        
        <Input
          label="Origin"
          value={formData.origin}
          onChangeText={(text) => handleInputChange('origin', text)}
          placeholder="Starting location"
        />
        
        <Input
          label="Destination"
          value={formData.destination}
          onChangeText={(text) => handleInputChange('destination', text)}
          placeholder="Ending location"
        />
        
        <Input
          label="Travel KM"
          value={formData.travelKm}
          onChangeText={(text) => handleInputChange('travelKm', text)}
          placeholder="Distance traveled"
          keyboardType="numeric"
        />
      </Card>

      <Card style={styles.card}>
        <Text variant="title" style={styles.sectionTitle}>Financials</Text>
        
        <Text variant="subtitle" style={styles.subsectionTitle}>Income</Text>
        
        <Input
          label="Freight Earnings"
          value={formData.freightEarnings}
          onChangeText={(text) => handleInputChange('freightEarnings', text)}
          placeholder="Amount earned"
          keyboardType="numeric"
        />
        
        <Input
          label="Other Income"
          value={formData.otherIncome}
          onChangeText={(text) => handleInputChange('otherIncome', text)}
          placeholder="Additional income"
          keyboardType="numeric"
        />
        
        <Text variant="subtitle" style={styles.subsectionTitle}>Expenses</Text>
        
        <Input
          label="Diesel Cost"
          value={formData.dieselCost}
          onChangeText={(text) => handleInputChange('dieselCost', text)}
          placeholder="Total diesel cost"
          keyboardType="numeric"
        />
        
        <Input
          label="Liters Purchased"
          value={formData.litersPurchased}
          onChangeText={(text) => handleInputChange('litersPurchased', text)}
          placeholder="Total liters"
          keyboardType="numeric"
        />
        
        <Input
          label="Driver Fund / Advance"
          value={formData.driverFund}
          onChangeText={(text) => handleInputChange('driverFund', text)}
          placeholder="Cash given to driver"
          keyboardType="numeric"
        />
        
        <Input
          label="Provisions / Food"
          value={formData.provisions}
          onChangeText={(text) => handleInputChange('provisions', text)}
          placeholder="Food expenses"
          keyboardType="numeric"
        />
        
        <Input
          label="Tolls / Fastag"
          value={formData.tolls}
          onChangeText={(text) => handleInputChange('tolls', text)}
          placeholder="Toll charges"
          keyboardType="numeric"
        />
        
        <Input
          label="Loading / Unloading Charges"
          value={formData.loadingCharges}
          onChangeText={(text) => handleInputChange('loadingCharges', text)}
          placeholder="Loading fees"
          keyboardType="numeric"
        />
        
        <Input
          label="On-road Repairs"
          value={formData.repairs}
          onChangeText={(text) => handleInputChange('repairs', text)}
          placeholder="Repair costs"
          keyboardType="numeric"
        />
        
        <Input
          label="Fines / Penalties"
          value={formData.fines}
          onChangeText={(text) => handleInputChange('fines', text)}
          placeholder="Fine amounts"
          keyboardType="numeric"
        />
        
        <Input
          label="Other Expenses"
          value={formData.otherExpenses}
          onChangeText={(text) => handleInputChange('otherExpenses', text)}
          placeholder="Other costs"
          keyboardType="numeric"
        />
      </Card>

      <Card style={styles.card}>
        <Text variant="title" style={styles.sectionTitle}>Summary</Text>
        
        <View style={styles.summaryRow}>
          <Text variant="body">Total Income:</Text>
          <Text variant="body" style={styles.amount}>{formatCurrency(totalIncome)}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text variant="body">Total Expenses:</Text>
          <Text variant="body" style={styles.amount}>{formatCurrency(totalExpenses)}</Text>
        </View>
        
        <View style={[styles.summaryRow, styles.profitRow]}>
          <Text variant="subtitle">Trip Profit:</Text>
          <Text 
            variant="subtitle" 
            style={[styles.amount, profit >= 0 ? styles.profit : styles.loss]}
          >
            {formatCurrency(profit)}
          </Text>
        </View>
      </Card>

      <Button
        title={initialData ? 'Update Trip' : 'Add Trip'}
        onPress={handleSubmit}
        loading={loading}
        style={styles.submitButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  subsectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  profitRow: {
    borderBottomWidth: 0,
    marginTop: 8,
  },
  amount: {
    fontWeight: '600',
  },
  profit: {
    color: '#4CAF50',
  },
  loss: {
    color: '#F44336',
  },
  submitButton: {
    marginVertical: 24,
  },
});
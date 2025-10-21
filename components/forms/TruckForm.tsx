import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Truck } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Text } from '../ui/Text';

interface TruckFormProps {
  onSubmit: (truck: Omit<Truck, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Partial<Truck>;
  loading?: boolean;
}

export const TruckForm: React.FC<TruckFormProps> = ({
  onSubmit,
  initialData,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    number: initialData?.number || '',
    name: initialData?.name || '',
    status: initialData?.status || 'idle' as Truck['status'],
    purchaseDate: initialData?.purchaseDate || new Date().toISOString().split('T')[0],
    insuranceExpiry: initialData?.insuranceExpiry || '',
    lastServiceDate: initialData?.lastServiceDate || new Date().toISOString().split('T')[0],
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const truckData = {
      number: formData.number,
      name: formData.name,
      status: formData.status,
      purchaseDate: formData.purchaseDate,
      insuranceExpiry: formData.insuranceExpiry,
      lastServiceDate: formData.lastServiceDate,
    };

    onSubmit(truckData);
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Text variant="title" style={styles.sectionTitle}>Truck Details</Text>
        
        <Input
          label="Truck Number"
          value={formData.number}
          onChangeText={(text) => handleInputChange('number', text)}
          placeholder="e.g., AB-1234"
        />
        
        <Input
          label="Truck Name"
          value={formData.name}
          onChangeText={(text) => handleInputChange('name', text)}
          placeholder="e.g., Blue Whale"
        />
        
        <Input
          label="Purchase Date"
          value={formData.purchaseDate}
          onChangeText={(text) => handleInputChange('purchaseDate', text)}
          placeholder="YYYY-MM-DD"
        />
      </Card>

      <Card style={styles.card}>
        <Text variant="title" style={styles.sectionTitle}>Maintenance Information</Text>
        
        <Input
          label="Insurance Expiry"
          value={formData.insuranceExpiry}
          onChangeText={(text) => handleInputChange('insuranceExpiry', text)}
          placeholder="YYYY-MM-DD"
        />
        
        <Input
          label="Last Service Date"
          value={formData.lastServiceDate}
          onChangeText={(text) => handleInputChange('lastServiceDate', text)}
          placeholder="YYYY-MM-DD"
        />
      </Card>

      <Button
        title={initialData ? 'Update Truck' : 'Add Truck'}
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
  submitButton: {
    marginVertical: 24,
  },
});
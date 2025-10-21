import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { CustomBarChart } from '../../components/charts/BarChart';
import { CustomPieChart } from '../../components/charts/PieChart';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';
import { Colors } from '../../constants/Colors';
import { useReports } from '../../hooks/useReports';
import { useTrucks } from '../../hooks/useTrucks';
import { formatCurrency, formatNumber } from '../../utils/calculations';

export default function ReportsScreen() {
  const { trucks } = useTrucks();
  const [selectedTruck, setSelectedTruck] = useState<string>('');
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year'>('month');
  const [reportType, setReportType] = useState<'p&l' | 'expenses' | 'fuel' | 'comparison'>('p&l');
  
  // Calculate date range
  const getDateRange = () => {
    const now = new Date();
    const startDate = new Date();
    
    switch (dateRange) {
      case 'month':
        startDate.setDate(1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return {
      start: startDate.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0],
    };
  };
  
  const { reportData, loading } = useReports(
    selectedTruck || undefined,
    getDateRange().start,
    getDateRange().end
  );

  const getExpenseBreakdown = () => {
    if (!reportData) return [];
    
    const breakdown = {
      Diesel: reportData.trips.reduce((sum, trip) => sum + trip.dieselCost, 0),
      Tolls: reportData.trips.reduce((sum, trip) => sum + trip.tolls, 0),
      Repairs: reportData.trips.reduce((sum, trip) => sum + trip.repairs, 0),
      Provisions: reportData.trips.reduce((sum, trip) => sum + trip.provisions, 0),
      Other: reportData.trips.reduce((sum, trip) => sum + trip.otherExpenses, 0),
    };
    
    return Object.entries(breakdown).map(([name, amount]) => ({
      name,
      amount,
      color: name === 'Diesel' ? Colors.primary : 
             name === 'Tolls' ? Colors.secondary :
             name === 'Repairs' ? Colors.error :
             name === 'Provisions' ? Colors.warning : Colors.info,
    })).filter(item => item.amount > 0);
  };

  const getTruckComparison = () => {
    if (!reportData) return { labels: [], datasets: [{ data: [] }] };
    
    const truckProfits = trucks.map(truck => {
      const truckTrips = reportData.trips.filter(t => t.truckId === truck.id);
      const profit = truckTrips.reduce((sum, trip) => {
        const income = trip.freightEarnings + trip.otherIncome;
        const expenses = trip.dieselCost + trip.provisions + trip.tolls + 
                        trip.loadingCharges + trip.repairs + trip.fines + trip.otherExpenses;
        return sum + (income - expenses);
      }, 0);
      return { truck: truck.number, profit };
    }).filter(item => item.profit !== 0);
    
    return {
      labels: truckProfits.map(item => item.truck),
      datasets: [{
        data: truckProfits.map(item => item.profit),
      }],
    };
  };

  const getFuelEfficiencyData = () => {
    if (!reportData) return { labels: [], datasets: [{ data: [] }] };
    
    // Group trips by month
    const monthlyData: { [key: string]: { km: number; liters: number } } = {};
    
    reportData.trips.forEach(trip => {
      const month = trip.date.slice(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = { km: 0, liters: 0 };
      }
      monthlyData[month].km += trip.travelKm;
      monthlyData[month].liters += trip.litersPurchased;
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    
    return {
      labels: sortedMonths.map(month => {
        const date = new Date(month + '-01');
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }),
      datasets: [{
        data: sortedMonths.map(month => {
          const data = monthlyData[month];
          return data.liters > 0 ? data.km / data.liters : 0;
        }),
      }],
    };
  };

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <View style={styles.filterSection}>
        <Text variant="caption" style={styles.filterLabel}>Truck</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[styles.filterButton, !selectedTruck && styles.activeFilterButton]}
              onPress={() => setSelectedTruck('')}
            >
              <Text variant="caption" style={[
                styles.filterButtonText,
                !selectedTruck && styles.activeFilterButtonText
              ]}>
                All Trucks
              </Text>
            </TouchableOpacity>
            {trucks.map(truck => (
              <TouchableOpacity
                key={truck.id}
                style={[styles.filterButton, selectedTruck === truck.id && styles.activeFilterButton]}
                onPress={() => setSelectedTruck(truck.id)}
              >
                <Text variant="caption" style={[
                  styles.filterButtonText,
                  selectedTruck === truck.id && styles.activeFilterButtonText
                ]}>
                  {truck.number}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
      
      <View style={styles.filterSection}>
        <Text variant="caption" style={styles.filterLabel}>Date Range</Text>
        <View style={styles.filterButtons}>
          {(['month', 'quarter', 'year'] as const).map(range => (
            <TouchableOpacity
              key={range}
              style={[styles.filterButton, dateRange === range && styles.activeFilterButton]}
              onPress={() => setDateRange(range)}
            >
              <Text variant="caption" style={[
                styles.filterButtonText,
                dateRange === range && styles.activeFilterButtonText
              ]}>
                {range === 'month' ? 'This Month' : range === 'quarter' ? 'Last Quarter' : 'This Year'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      <View style={styles.filterSection}>
        <Text variant="caption" style={styles.filterLabel}>Report Type</Text>
        <View style={styles.filterButtons}>
          {(['p&l', 'expenses', 'fuel', 'comparison'] as const).map(type => (
            <TouchableOpacity
              key={type}
              style={[styles.filterButton, reportType === type && styles.activeFilterButton]}
              onPress={() => setReportType(type)}
            >
              <Text variant="caption" style={[
                styles.filterButtonText,
                reportType === type && styles.activeFilterButtonText
              ]}>
                {type === 'p&l' ? 'P&L Statement' : 
                 type === 'expenses' ? 'Expenses' :
                 type === 'fuel' ? 'Fuel Efficiency' : 'Truck Comparison'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderSummaryCards = () => {
    if (!reportData) return null;
    
    return (
      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Total Income</Text>
          <Text variant="title" style={styles.cardValue}>
            {formatCurrency(reportData.totalIncome)}
          </Text>
        </Card>
        
        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Total Expenses</Text>
          <Text variant="title" style={[styles.cardValue, styles.expenseValue]}>
            {formatCurrency(reportData.totalExpenses)}
          </Text>
        </Card>
        
        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Net Profit</Text>
          <Text variant="title" style={[
            styles.cardValue,
            reportData.totalProfit >= 0 ? styles.profitValue : styles.lossValue
          ]}>
            {formatCurrency(reportData.totalProfit)}
          </Text>
        </Card>
        
        <Card style={styles.summaryCard}>
          <Text variant="caption" style={styles.cardLabel}>Total KM</Text>
          <Text variant="title" style={styles.cardValue}>
            {formatNumber(reportData.totalKm)}
          </Text>
        </Card>
      </View>
    );
  };

  const renderReportContent = () => {
    if (!reportData) return null;
    
    switch (reportType) {
      case 'p&l':
        return (
          <Card style={styles.reportCard}>
            <Text variant="subtitle" style={styles.reportTitle}>Profit & Loss Statement</Text>
            <View style={styles.pnlContainer}>
              <View style={styles.pnlRow}>
                <Text variant="body">Total Income</Text>
                <Text variant="body">{formatCurrency(reportData.totalIncome)}</Text>
              </View>
              <View style={styles.pnlRow}>
                <Text variant="body">Total Expenses</Text>
                <Text variant="body">{formatCurrency(reportData.totalExpenses)}</Text>
              </View>
              <View style={[styles.pnlRow, styles.pnlTotal]}>
                <Text variant="subtitle">Net Profit</Text>
                <Text variant="subtitle" style={[
                  reportData.totalProfit >= 0 ? styles.profitValue : styles.lossValue
                ]}>
                  {formatCurrency(reportData.totalProfit)}
                </Text>
              </View>
            </View>
          </Card>
        );
        
      case 'expenses':
        const expenseData = getExpenseBreakdown();
        return (
          <>
            <Card style={styles.reportCard}>
              <Text variant="subtitle" style={styles.reportTitle}>Expense Breakdown</Text>
              <CustomPieChart data={expenseData} />
            </Card>
            <Card style={styles.reportCard}>
              <Text variant="subtitle" style={styles.reportTitle}>Expense Details</Text>
              {expenseData.map((item, index) => (
                <View key={index} style={styles.expenseRow}>
                  <View style={styles.expenseColorIndicator}>
                    <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                    <Text variant="body">{item.name}</Text>
                  </View>
                  <Text variant="body">{formatCurrency(item.amount)}</Text>
                </View>
              ))}
            </Card>
          </>
        );
        
      case 'fuel':
        const fuelData = getFuelEfficiencyData();
        return (
          <Card style={styles.reportCard}>
            <Text variant="subtitle" style={styles.reportTitle}>Fuel Efficiency Trend</Text>
            <CustomBarChart 
              data={fuelData}
              yAxisSuffix=" km/l"
            />
          </Card>
        );
        
      case 'comparison':
        const comparisonData = getTruckComparison();
        return (
          <Card style={styles.reportCard}>
            <Text variant="subtitle" style={styles.reportTitle}>Truck Performance Comparison</Text>
            <CustomBarChart 
              data={comparisonData}
              yAxisLabel="₹"
            />
          </Card>
        );
        
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="subtitle">Generating report...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {renderFilters()}
      {renderSummaryCards()}
      {renderReportContent()}
      
      <View style={styles.exportContainer}>
        <Button
          title="Export Report"
          variant="primary"
          style={styles.exportButton}
          onPress={() => Alert.alert('Export', 'Report export feature coming soon')}
        />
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
  },
  filtersContainer: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 16,
  },
  filterLabel: {
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeFilterButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    color: Colors.text,
  },
  activeFilterButtonText: {
    color: Colors.card,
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
  expenseValue: {
    color: Colors.error,
  },
  profitValue: {
    color: Colors.success,
  },
  lossValue: {
    color: Colors.error,
  },
  reportCard: {
    margin: 16,
    marginTop: 0,
    padding: 16,
  },
  reportTitle: {
    marginBottom: 16,
  },
  pnlContainer: {
    gap: 8,
  },
  pnlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  pnlTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 8,
    marginTop: 8,
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  expenseColorIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  exportContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  exportButton: {
    width: '100%',
  },
});
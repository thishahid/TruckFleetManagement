import { useEffect, useState } from 'react';
import { getExpenses, getTrips } from '../database/queries';
import { Expense, Trip } from '../types';

export interface ReportData {
  totalProfit: number;
  totalExpenses: number;
  totalIncome: number;
  totalKm: number;
  averageFuelEfficiency: number;
  profitPerKm: number;
  trips: Trip[];
  expenses: Expense[];
}

export const useReports = (truckId?: string, startDate?: string, endDate?: string) => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateReport = async () => {
    try {
      setLoading(true);
      const trips = await getTrips(truckId);
      const expenses = await getExpenses(truckId);
      
      // Filter by date range if provided
      const filteredTrips = trips.filter(trip => {
        if (!startDate || !endDate) return true;
        const tripDate = new Date(trip.date);
        return tripDate >= new Date(startDate) && tripDate <= new Date(endDate);
      });
      
      const filteredExpenses = expenses.filter(expense => {
        if (!startDate || !endDate) return true;
        const expenseDate = new Date(expense.date);
        return expenseDate >= new Date(startDate) && expenseDate <= new Date(endDate);
      });
      
      // Calculate totals
      let totalIncome = 0;
      let totalExpenses = 0;
      let totalKm = 0;
      let totalLiters = 0;
      
      filteredTrips.forEach(trip => {
        totalIncome += trip.freightEarnings + trip.otherIncome;
        totalExpenses += trip.dieselCost + trip.provisions + trip.tolls + 
                         trip.loadingCharges + trip.repairs + trip.fines + trip.otherExpenses;
        totalKm += trip.travelKm;
        totalLiters += trip.litersPurchased;
      });
      
      filteredExpenses.forEach(expense => {
        totalExpenses += expense.amount;
      });
      
      const totalProfit = totalIncome - totalExpenses;
      const averageFuelEfficiency = totalKm > 0 && totalLiters > 0 ? totalKm / totalLiters : 0;
      const profitPerKm = totalKm > 0 ? totalProfit / totalKm : 0;
      
      setReportData({
        totalProfit,
        totalExpenses,
        totalIncome,
        totalKm,
        averageFuelEfficiency,
        profitPerKm,
        trips: filteredTrips,
        expenses: filteredExpenses,
      });
      setError(null);
    } catch (err) {
      setError('Failed to generate report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateReport();
  }, [truckId, startDate, endDate]);

  return {
    reportData,
    loading,
    error,
    refreshReport: generateReport,
  };
};
import { useEffect, useState } from 'react';
import {
    deleteExpense,
    getExpenses,
    insertExpense,
    updateExpense
} from '../database/queries';
import { Expense } from '../types';

export const useExpenses = (truckId?: string) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const data = await getExpenses(truckId);
      setExpenses(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch expenses');
      console.error('Error fetching expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      await insertExpense(expense);
      await fetchExpenses();
      return true;
    } catch (err) {
      setError('Failed to add expense');
      console.error('Error adding expense:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const editExpense = async (expense: Partial<Expense> & { id: string }) => {
    try {
      setLoading(true);
      await updateExpense(expense);
      await fetchExpenses();
      return true;
    } catch (err) {
      setError('Failed to update expense');
      console.error('Error updating expense:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeExpense = async (id: string) => {
    try {
      setLoading(true);
      await deleteExpense(id);
      await fetchExpenses();
      return true;
    } catch (err) {
      setError('Failed to delete expense');
      console.error('Error deleting expense:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getExpenseById = (id: string): Expense | undefined => {
    return expenses.find(expense => expense.id === id);
  };

  const getExpensesByType = (type: Expense['type']): Expense[] => {
    return expenses.filter(expense => expense.type === type);
  };

  const getTotalExpenses = (type?: Expense['type']): number => {
    const filteredExpenses = type 
      ? expenses.filter(expense => expense.type === type)
      : expenses;
    
    return filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getExpensesByDateRange = (startDate: string, endDate: string): Expense[] => {
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= new Date(startDate) && expenseDate <= new Date(endDate);
    });
  };

  useEffect(() => {
    fetchExpenses();
  }, [truckId]);

  return {
    expenses,
    loading,
    error,
    addExpense,
    editExpense,
    removeExpense,
    getExpenseById,
    getExpensesByType,
    getTotalExpenses,
    getExpensesByDateRange,
    refreshExpenses: fetchExpenses,
  };
};
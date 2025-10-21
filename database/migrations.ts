import * as SQLite from 'expo-sqlite';

// Define types for SQLite transaction and result objects
type SQLTransaction = {
  executeSql: (
    sql: string,
    args?: any[],
    success?: (tx: SQLTransaction, result: SQLResultSet) => void,
    error?: (tx: SQLTransaction, error: SQLError) => boolean
  ) => void;
};

type SQLResultSet = {
  insertId?: number;
  rows: {
    _array: any[];
    length: number;
    item: (index: number) => any;
  };
};

type SQLError = {
  message: string;
  code?: number;
};

// Use openDatabaseSync which is the correct method in newer versions
const db = SQLite.openDatabaseSync('mytruck.db');

export const initDatabase = () => {
  const promise = new Promise((resolve, reject) => {
    try {
      // Trucks table
      db.execAsync(
        `CREATE TABLE IF NOT EXISTS trucks (
          id TEXT PRIMARY KEY NOT NULL,
          number TEXT NOT NULL,
          name TEXT NOT NULL,
          status TEXT NOT NULL,
          purchaseDate TEXT NOT NULL,
          insuranceExpiry TEXT NOT NULL,
          lastServiceDate TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );`
      ).catch((err: SQLError) => console.error('Error creating trucks table:', err));

      // Trips table
      db.execAsync(
        `CREATE TABLE IF NOT EXISTS trips (
          id TEXT PRIMARY KEY NOT NULL,
          truckId TEXT NOT NULL,
          driverId TEXT NOT NULL,
          date TEXT NOT NULL,
          origin TEXT NOT NULL,
          destination TEXT NOT NULL,
          travelKm REAL NOT NULL,
          freightEarnings REAL NOT NULL,
          otherIncome REAL NOT NULL,
          dieselCost REAL NOT NULL,
          litersPurchased REAL NOT NULL,
          driverFund REAL NOT NULL,
          provisions REAL NOT NULL,
          tolls REAL NOT NULL,
          loadingCharges REAL NOT NULL,
          repairs REAL NOT NULL,
          fines REAL NOT NULL,
          otherExpenses REAL NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );`
      ).catch((err: SQLError) => console.error('Error creating trips table:', err));

      // Expenses table
      db.execAsync(
        `CREATE TABLE IF NOT EXISTS expenses (
          id TEXT PRIMARY KEY NOT NULL,
          truckId TEXT NOT NULL,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          date TEXT NOT NULL,
          description TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );`
      ).catch((err: SQLError) => console.error('Error creating expenses table:', err));

      // Drivers table
      db.execAsync(
        `CREATE TABLE IF NOT EXISTS drivers (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          licenseNumber TEXT NOT NULL,
          phone TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );`
      ).catch((err: SQLError) => console.error('Error creating drivers table:', err));

      resolve(true);
    } catch (err: any) {
      reject(err);
    }
  });

  return promise;
};

export default db;
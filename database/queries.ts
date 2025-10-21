import { Driver, Expense, Trip, Truck } from '../types';
import db from './migrations';

// Define types for SQLite result objects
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

// Truck Queries
export const insertTruck = (truck: Omit<Truck, 'id' | 'createdAt' | 'updatedAt'>) => {
  return new Promise<Truck>((resolve, reject) => {
    try {
      const id = `truck_${Date.now()}`;
      const now = new Date().toISOString();
      
      db.runAsync(
        `INSERT INTO trucks (
          id, number, name, status, purchaseDate, insuranceExpiry, 
          lastServiceDate, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id, truck.number, truck.name, truck.status, truck.purchaseDate,
          truck.insuranceExpiry, truck.lastServiceDate, now, now
        ]
      ).then(() => {
        resolve({ ...truck, id, createdAt: now, updatedAt: now });
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const getTrucks = (): Promise<Truck[]> => {
  return new Promise((resolve, reject) => {
    try {
      db.getAllAsync('SELECT * FROM trucks ORDER BY createdAt DESC;')
        .then((rows: any[]) => resolve(rows as Truck[]))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const getTruckById = (id: string): Promise<Truck | null> => {
  return new Promise((resolve, reject) => {
    try {
      db.getFirstAsync('SELECT * FROM trucks WHERE id = ?;', [id])
        .then((row: any) => resolve(row as Truck || null))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const updateTruck = (truck: Partial<Truck> & { id: string }) => {
  return new Promise((resolve, reject) => {
    try {
      const now = new Date().toISOString();
      const fields = Object.keys(truck).filter(key => key !== 'id');
      const values = fields.map(key => (truck as any)[key]);
      
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      
      db.runAsync(
        `UPDATE trucks SET ${setClause}, updatedAt = ? WHERE id = ?;`,
        [...values, now, truck.id]
      ).then(() => {
        resolve(true);
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const deleteTruck = (id: string) => {
  return new Promise((resolve, reject) => {
    try {
      db.runAsync('DELETE FROM trucks WHERE id = ?;', [id])
        .then(() => resolve(true))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

// Trip Queries
export const insertTrip = (trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) => {
  return new Promise<Trip>((resolve, reject) => {
    try {
      const id = `trip_${Date.now()}`;
      const now = new Date().toISOString();
      
      db.runAsync(
        `INSERT INTO trips (
          id, truckId, driverId, date, origin, destination, travelKm,
          freightEarnings, otherIncome, dieselCost, litersPurchased, driverFund,
          provisions, tolls, loadingCharges, repairs, fines, otherExpenses,
          createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id, trip.truckId, trip.driverId, trip.date, trip.origin, trip.destination,
          trip.travelKm, trip.freightEarnings, trip.otherIncome, trip.dieselCost,
          trip.litersPurchased, trip.driverFund, trip.provisions, trip.tolls,
          trip.loadingCharges, trip.repairs, trip.fines, trip.otherExpenses, now, now
        ]
      ).then(() => {
        resolve({ ...trip, id, createdAt: now, updatedAt: now });
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const getTrips = (truckId?: string): Promise<Trip[]> => {
  return new Promise((resolve, reject) => {
    try {
      const query = truckId 
        ? 'SELECT * FROM trips WHERE truckId = ? ORDER BY date DESC;'
        : 'SELECT * FROM trips ORDER BY date DESC;';
      const params = truckId ? [truckId] : [];
      
      db.getAllAsync(query, ...params)
        .then((rows: any[]) => resolve(rows as Trip[]))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const getTripById = (id: string): Promise<Trip | null> => {
  return new Promise((resolve, reject) => {
    try {
      db.getFirstAsync('SELECT * FROM trips WHERE id = ?;', [id])
        .then((row: any) => resolve(row as Trip || null))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const updateTrip = (trip: Partial<Trip> & { id: string }) => {
  return new Promise((resolve, reject) => {
    try {
      const now = new Date().toISOString();
      const fields = Object.keys(trip).filter(key => key !== 'id');
      const values = fields.map(key => (trip as any)[key]);
      
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      
      db.runAsync(
        `UPDATE trips SET ${setClause}, updatedAt = ? WHERE id = ?;`,
        [...values, now, trip.id]
      ).then(() => {
        resolve(true);
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const deleteTrip = (id: string) => {
  return new Promise((resolve, reject) => {
    try {
      db.runAsync('DELETE FROM trips WHERE id = ?;', [id])
        .then(() => resolve(true))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

// Expense Queries
export const insertExpense = (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
  return new Promise<Expense>((resolve, reject) => {
    try {
      const id = `expense_${Date.now()}`;
      const now = new Date().toISOString();
      
      db.runAsync(
        `INSERT INTO expenses (
          id, truckId, type, amount, date, description, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [id, expense.truckId, expense.type, expense.amount, expense.date, expense.description, now, now]
      ).then(() => {
        resolve({ ...expense, id, createdAt: now, updatedAt: now });
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const getExpenses = (truckId?: string): Promise<Expense[]> => {
  return new Promise((resolve, reject) => {
    try {
      const query = truckId 
        ? 'SELECT * FROM expenses WHERE truckId = ? ORDER BY date DESC;'
        : 'SELECT * FROM expenses ORDER BY date DESC;';
      const params = truckId ? [truckId] : [];
      
      db.getAllAsync(query, ...params)
        .then((rows: any[]) => resolve(rows as Expense[]))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

// Driver Queries
export const insertDriver = (driver: Omit<Driver, 'id' | 'createdAt' | 'updatedAt'>) => {
  return new Promise<Driver>((resolve, reject) => {
    try {
      const id = `driver_${Date.now()}`;
      const now = new Date().toISOString();
      
      db.runAsync(
        `INSERT INTO drivers (
          id, name, licenseNumber, phone, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?);`,
        [id, driver.name, driver.licenseNumber, driver.phone, now, now]
      ).then(() => {
        resolve({ ...driver, id, createdAt: now, updatedAt: now });
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const getDrivers = (): Promise<Driver[]> => {
  return new Promise((resolve, reject) => {
    try {
      db.getAllAsync('SELECT * FROM drivers ORDER BY createdAt DESC;')
        .then((rows: any[]) => resolve(rows as Driver[]))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const updateDriver = (driver: Partial<Driver> & { id: string }) => {
  return new Promise((resolve, reject) => {
    try {
      const now = new Date().toISOString();
      const fields = Object.keys(driver).filter(key => key !== 'id');
      const values = fields.map(key => (driver as any)[key]);
      
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      
      db.runAsync(
        `UPDATE drivers SET ${setClause}, updatedAt = ? WHERE id = ?;`,
        [...values, now, driver.id]
      ).then(() => {
        resolve(true);
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const deleteDriver = (id: string) => {
  return new Promise((resolve, reject) => {
    try {
      db.runAsync('DELETE FROM drivers WHERE id = ?;', [id])
        .then(() => resolve(true))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const getDriverById = (id: string): Promise<Driver | null> => {
  return new Promise((resolve, reject) => {
    try {
      db.getFirstAsync('SELECT * FROM drivers WHERE id = ?;', [id])
        .then((row: any) => resolve(row as Driver || null))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const updateExpense = (expense: Partial<Expense> & { id: string }) => {
  return new Promise((resolve, reject) => {
    try {
      const now = new Date().toISOString();
      const fields = Object.keys(expense).filter(key => key !== 'id');
      const values = fields.map(key => (expense as any)[key]);
      
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      
      db.runAsync(
        `UPDATE expenses SET ${setClause}, updatedAt = ? WHERE id = ?;`,
        [...values, now, expense.id]
      ).then(() => {
        resolve(true);
      }).catch((err: SQLError) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const deleteExpense = (id: string) => {
  return new Promise((resolve, reject) => {
    try {
      db.runAsync('DELETE FROM expenses WHERE id = ?;', [id])
        .then(() => resolve(true))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};

export const getExpenseById = (id: string): Promise<Expense | null> => {
  return new Promise((resolve, reject) => {
    try {
      db.getFirstAsync('SELECT * FROM expenses WHERE id = ?;', [id])
        .then((row: any) => resolve(row as Expense || null))
        .catch((err: SQLError) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
};
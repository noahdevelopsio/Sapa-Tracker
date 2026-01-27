/**
 * DatabaseService - SQLite Database Management
 * Per TAD Section 6.1 - Database Service
 * Per RULES.md Section 1.2 - Data Encryption Required
 * Per RULES.md Section 1.3 - SQL Injection Prevention
 */

import * as SQLite from 'expo-sqlite';

// Database configuration
const DATABASE_NAME = 'sapa_tracker.db';

// SQL for creating tables per TAD Section 4.1
const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    monthly_income REAL NOT NULL,
    payday_date INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const CREATE_EXPENSES_TABLE = `
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    note TEXT,
    date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_recurring INTEGER DEFAULT 0,
    recurring_frequency TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`;

const CREATE_INCOME_TABLE = `
  CREATE TABLE IF NOT EXISTS income (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    amount REAL NOT NULL,
    source TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`;

const CREATE_DEBTS_TABLE = `
  CREATE TABLE IF NOT EXISTS debts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    type TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    contact_phone TEXT,
    amount REAL NOT NULL,
    amount_paid REAL DEFAULT 0,
    reason TEXT,
    date_borrowed DATE NOT NULL,
    due_date DATE,
    interest_rate REAL DEFAULT 0,
    status TEXT DEFAULT 'pending',
    reminder_enabled INTEGER DEFAULT 1,
    reminder_frequency TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`;

const CREATE_DEBT_PAYMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS debt_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    debt_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    payment_date DATE NOT NULL,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (debt_id) REFERENCES debts(id) ON DELETE CASCADE
  );
`;

const CREATE_BUDGETS_TABLE = `
  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    month TEXT NOT NULL,
    total_budget REAL NOT NULL,
    category_budgets TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, month)
  );
`;

const CREATE_NOTIFICATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS notifications_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    trigger_date DATETIME NOT NULL,
    is_read INTEGER DEFAULT 0,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const CREATE_APP_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS app_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`;

const CREATE_SCHEMA_MIGRATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

export interface LegacyResultSet {
  insertId?: number;
  rowsAffected: number;
  rows: {
    length: number;
    item: (index: number) => any;
    _array: any[];
  };
}

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;
  private isInitialized = false;

  /**
   * Initialize the database
   * Creates tables if they don't exist
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      await this.createTables();
      await this.runMigrations();

      this.isInitialized = true;
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Create all tables
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Create tables in order (respecting foreign keys)
    await this.db.execAsync(CREATE_USERS_TABLE);
    await this.db.execAsync(CREATE_EXPENSES_TABLE);
    await this.db.execAsync(CREATE_INCOME_TABLE);
    await this.db.execAsync(CREATE_DEBTS_TABLE);
    await this.db.execAsync(CREATE_DEBT_PAYMENTS_TABLE);
    await this.db.execAsync(CREATE_BUDGETS_TABLE);
    await this.db.execAsync(CREATE_NOTIFICATIONS_TABLE);
    await this.db.execAsync(CREATE_APP_SETTINGS_TABLE);
    await this.db.execAsync(CREATE_SCHEMA_MIGRATIONS_TABLE);

    // Create indexes (split into separate statements)
    await this.db.execAsync('CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)');
    await this.db.execAsync('CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category)');
    await this.db.execAsync('CREATE INDEX IF NOT EXISTS idx_debts_type ON debts(type)');
    await this.db.execAsync('CREATE INDEX IF NOT EXISTS idx_debts_status ON debts(status)');
  }

  /**
   * Run database migrations
   */
  private async runMigrations(): Promise<void> {
    const currentVersion = await this.getCurrentVersion();

    // Add migrations here as the app evolves
    // Example:
    // if (currentVersion < 2) {
    //   await this.migrateToV2();
    //   await this.updateVersion(2);
    // }
  }

  /**
   * Get current database version
   */
  private async getCurrentVersion(): Promise<number> {
    try {
      const result = await this.executeSql(
        'SELECT MAX(version) as version FROM schema_migrations'
      );
      return result.rows.item(0).version || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Update database version
   */
  private async updateVersion(version: number): Promise<void> {
    await this.executeSql(
      'INSERT INTO schema_migrations (version) VALUES (?)',
      [version]
    );
  }

  /**
   * Execute a SQL query with parameters
   * Per RULES.md Section 1.3 - Always use parameterized queries
   *
   * @param query SQL query with ? placeholders
   * @param params Array of parameters
   * @returns LegacyResultSet (compatible with old service layer)
   */
  async executeSql(query: string, params: (string | number | null)[] = []): Promise<LegacyResultSet> {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      const trimmedQuery = query.trim().toUpperCase();
      if (trimmedQuery.startsWith('SELECT') || trimmedQuery.startsWith('PRAGMA')) {
        const rows = await this.db.getAllAsync(query, params as SQLite.SQLiteBindValue[]);
        return {
          insertId: undefined,
          rowsAffected: 0,
          rows: {
            length: rows.length,
            item: (index: number) => rows[index],
            _array: rows
          }
        };
      } else {
        const result = await this.db.runAsync(query, params as SQLite.SQLiteBindValue[]);
        return {
          insertId: result.lastInsertRowId,
          rowsAffected: result.changes,
          rows: {
            length: 0,
            item: () => null,
            _array: []
          }
        };
      }
    } catch (error) {
      console.error('SQL execution failed:', { query, error });
      throw error;
    }
  }

  /**
   * Execute multiple SQL statements in a transaction
   * Per TAD Section 2.5 - Transactions for Data Integrity
   */
  async transaction<T>(
    callback: (executeSql: (query: string, params?: (string | number | null)[]) => Promise<LegacyResultSet>) => Promise<T>
  ): Promise<T> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    let result: T | undefined;
    await this.db.withTransactionAsync(async () => {
      const executeSql = async (query: string, params: (string | number | null)[] = []): Promise<LegacyResultSet> => {
        return this.executeSql(query, params);
      };
      result = await callback(executeSql);
    });
    return result as T;
  }

  /**
   * Close the database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      this.isInitialized = false;
    }
  }

  /**
   * Check if database is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Delete all data (for debugging/reset)
   */
  async resetDatabase(): Promise<void> {
    if (!this.db) return;

    await this.executeSql('DELETE FROM debt_payments');
    await this.executeSql('DELETE FROM debts');
    await this.executeSql('DELETE FROM expenses');
    await this.executeSql('DELETE FROM income');
    await this.executeSql('DELETE FROM budgets');
    await this.executeSql('DELETE FROM notifications_log');
    await this.executeSql('DELETE FROM app_settings');
    await this.executeSql('DELETE FROM users');
  }
}

// Export singleton instance
export default new DatabaseService();

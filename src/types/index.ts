/**
 * Core type definitions for Sapa Tracker
 * Based on TAD Section 4.1 and 5.1
 */

// ========== User Types ==========
export interface User {
    id: number;
    monthly_income: number;
    payday_date: number; // Day of month (1-31)
    created_at: string;
    updated_at: string;
}

export interface UserProfile {
    id: number;
    monthlyIncome: number;
    paydayDate: number;
    currentBalance: number;
}

// ========== Expense Types ==========
export interface Expense {
    id: number;
    user_id: number;
    amount: number;
    category: ExpenseCategory;
    subcategory?: string;
    note?: string;
    date: string;
    is_recurring: boolean;
    recurring_frequency?: RecurringFrequency;
    created_at: string;
    updated_at: string;
}

export interface NewExpense {
    amount: number;
    category: ExpenseCategory;
    subcategory?: string;
    note?: string;
    date: string;
    isRecurring?: boolean;
    recurringFrequency?: RecurringFrequency;
}

export type ExpenseCategory =
    | 'transport'
    | 'food'
    | 'data'
    | 'bills'
    | 'entertainment'
    | 'shopping'
    | 'health'
    | 'emergency'
    | 'other';

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly';

export interface CategorySummary {
    category: ExpenseCategory;
    total: number;
    count: number;
}

// ========== Income Types ==========
export interface Income {
    id: number;
    user_id: number;
    amount: number;
    source: IncomeSource;
    description?: string;
    date: string;
    created_at: string;
    updated_at: string;
}

export type IncomeSource =
    | 'salary'
    | 'side_hustle'
    | 'debt_return'
    | 'gift'
    | 'other';

// ========== Debt Types ==========
export interface Debt {
    id: number;
    user_id: number;
    type: DebtType;
    contact_name: string;
    contact_phone?: string;
    amount: number;
    amount_paid: number;
    reason?: string;
    date_borrowed: string;
    due_date?: string;
    interest_rate: number;
    status: DebtStatus;
    reminder_enabled: boolean;
    reminder_frequency?: RecurringFrequency;
    created_at: string;
    updated_at: string;
}

export interface NewDebt {
    type: DebtType;
    contactName: string;
    contactPhone?: string;
    amount: number;
    reason?: string;
    dateBorrowed: string;
    dueDate?: string;
    interestRate?: number;
    reminderEnabled?: boolean;
    reminderFrequency?: RecurringFrequency;
}

export type DebtType = 'i_borrow' | 'dem_owe_me';
export type DebtStatus = 'pending' | 'partial' | 'paid';

export interface DebtPayment {
    id: number;
    debt_id: number;
    amount: number;
    payment_date: string;
    note?: string;
    created_at: string;
}

// ========== Budget Types ==========
export interface Budget {
    id: number;
    user_id: number;
    month: string; // 'YYYY-MM'
    total_budget: number;
    category_budgets: Record<ExpenseCategory, number>;
    created_at: string;
    updated_at: string;
}

export type SapaLevel = 'green' | 'yellow' | 'red' | 'choke';

// ========== Notification Types ==========
export interface AppNotification {
    id: number;
    type: NotificationType;
    title: string;
    message: string;
    trigger_date: string;
    is_read: boolean;
    metadata?: string;
    created_at: string;
}

export type NotificationType =
    | 'sapa_alert'
    | 'debt_reminder'
    | 'payday_reminder';

// ========== App Settings Types ==========
export interface AppSettings {
    darkMode: boolean;
    biometricEnabled: boolean;
    notificationsEnabled: boolean;
    language: 'en' | 'pidgin';
    sapaAlertThresholds: [number, number, number]; // [70, 85, 95]
}

// ========== Date Range ==========
export interface DateRange {
    startDate: string;
    endDate: string;
}

/**
 * Redux State Types for Sapa Tracker
 * Based on TAD Section 5.1
 */

import {
    Expense,
    CategorySummary,
    Income,
    Debt,
    Budget,
    AppNotification,
    AppSettings,
    SapaLevel,
    ExpenseCategory,
} from './index';

// Re-export AppSettings for convenience
export type { AppSettings } from './index';

// ========== User Slice State ==========
export interface UserState {
    profile: {
        id: number;
        monthlyIncome: number;
        paydayDate: number;
        currentBalance: number;
    } | null;
    isOnboarded: boolean;
    lastSyncedAt: string | null;
    loading: boolean;
    error: string | null;
}

// ========== Expenses Slice State ==========
export interface ExpensesState {
    items: Expense[];
    currentMonthTotal: number;
    todayTotal: number;
    categories: CategorySummary[];
    filters: {
        dateRange: [string, string];
        categories: ExpenseCategory[];
        searchQuery: string;
    };
    loading: boolean;
    error: string | null;
}

// ========== Income Slice State ==========
export interface IncomeState {
    items: Income[];
    currentMonthTotal: number;
    loading: boolean;
    error: string | null;
}

// ========== Debts Slice State ==========
export interface DebtsState {
    iBorrow: Debt[];
    demOweMe: Debt[];
    totalBorrowed: number;
    totalOwed: number;
    loading: boolean;
    error: string | null;
}

// ========== Budget Slice State ==========
export interface BudgetState {
    currentMonth: string;
    totalBudget: number;
    categoryBudgets: Record<ExpenseCategory, number>;
    spent: Record<ExpenseCategory, number>;
    remaining: Record<ExpenseCategory, number>;
    sapaLevel: SapaLevel;
    alertsTriggered: string[];
    loading: boolean;
    error: string | null;
}

// ========== Notifications Slice State ==========
export interface NotificationsState {
    items: AppNotification[];
    unreadCount: number;
    loading: boolean;
    error: string | null;
}

// ========== App Slice State ==========
export interface AppState {
    settings: AppSettings;
    isLocked: boolean;
    lastActiveAt: string;
    isInitialized: boolean;
}

// ========== Root State ==========
export interface RootState {
    user: UserState;
    expenses: ExpensesState;
    income: IncomeState;
    debts: DebtsState;
    budget: BudgetState;
    notifications: NotificationsState;
    app: AppState;
}

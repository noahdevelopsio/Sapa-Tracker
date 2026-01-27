/**
 * Expenses Slice - Expense State Management
 * Per TAD Section 5.1 and 5.2
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ExpensesState } from '@/types/store.types';
import { Expense, ExpenseCategory, CategorySummary } from '@/types';

const initialState: ExpensesState = {
    items: [],
    currentMonthTotal: 0,
    todayTotal: 0,
    categories: [],
    filters: {
        dateRange: ['', ''],
        categories: [],
        searchQuery: '',
    },
    loading: false,
    error: null,
};

const expensesSlice = createSlice({
    name: 'expenses',
    initialState,
    reducers: {
        setExpenses: (state, action: PayloadAction<Expense[]>) => {
            state.items = action.payload;
        },
        addExpense: (state, action: PayloadAction<Expense>) => {
            state.items.unshift(action.payload);
        },
        updateExpense: (state, action: PayloadAction<Expense>) => {
            const index = state.items.findIndex((e) => e.id === action.payload.id);
            if (index !== -1) {
                state.items[index] = action.payload;
            }
        },
        deleteExpense: (state, action: PayloadAction<number>) => {
            state.items = state.items.filter((e) => e.id !== action.payload);
        },
        setTotals: (state, action: PayloadAction<{ currentMonth: number; today: number }>) => {
            state.currentMonthTotal = action.payload.currentMonth;
            state.todayTotal = action.payload.today;
        },
        setCategories: (state, action: PayloadAction<CategorySummary[]>) => {
            state.categories = action.payload;
        },
        setFilters: (state, action: PayloadAction<Partial<ExpensesState['filters']>>) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        clearExpenses: () => initialState,
    },
});

export const {
    setExpenses,
    addExpense,
    updateExpense,
    deleteExpense,
    setTotals,
    setCategories,
    setFilters,
    setLoading,
    setError,
    clearExpenses,
} = expensesSlice.actions;

export default expensesSlice.reducer;

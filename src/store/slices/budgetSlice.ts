/**
 * Budget Slice - Budget State Management
 * Per TAD Section 5.1
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BudgetState } from '@/types/store.types';
import { SapaLevel, ExpenseCategory } from '@/types';
import { getCurrentMonth } from '@/utils/formatters';

const initialCategoryBudgets: Record<ExpenseCategory, number> = {
    transport: 0,
    food: 0,
    data: 0,
    bills: 0,
    entertainment: 0,
    shopping: 0,
    health: 0,
    emergency: 0,
    other: 0,
};

const initialState: BudgetState = {
    currentMonth: getCurrentMonth(),
    totalBudget: 0,
    categoryBudgets: { ...initialCategoryBudgets },
    spent: { ...initialCategoryBudgets },
    remaining: { ...initialCategoryBudgets },
    sapaLevel: 'green',
    alertsTriggered: [],
    loading: false,
    error: null,
};

const budgetSlice = createSlice({
    name: 'budget',
    initialState,
    reducers: {
        setBudget: (state, action: PayloadAction<{
            totalBudget: number;
            categoryBudgets: Record<ExpenseCategory, number>;
        }>) => {
            state.totalBudget = action.payload.totalBudget;
            state.categoryBudgets = action.payload.categoryBudgets;
            // Recalculate remaining
            Object.keys(state.categoryBudgets).forEach((cat) => {
                const category = cat as ExpenseCategory;
                state.remaining[category] = state.categoryBudgets[category] - (state.spent[category] || 0);
            });
        },
        updateSpent: (state, action: PayloadAction<Record<ExpenseCategory, number>>) => {
            state.spent = action.payload;
            // Recalculate remaining
            Object.keys(state.categoryBudgets).forEach((cat) => {
                const category = cat as ExpenseCategory;
                state.remaining[category] = state.categoryBudgets[category] - (state.spent[category] || 0);
            });
        },
        setSapaLevel: (state, action: PayloadAction<SapaLevel>) => {
            state.sapaLevel = action.payload;
        },
        addAlertTriggered: (state, action: PayloadAction<string>) => {
            if (!state.alertsTriggered.includes(action.payload)) {
                state.alertsTriggered.push(action.payload);
            }
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        resetBudget: () => initialState,
    },
});

export const {
    setBudget,
    updateSpent,
    setSapaLevel,
    addAlertTriggered,
    setLoading,
    setError,
    resetBudget,
} = budgetSlice.actions;

export default budgetSlice.reducer;

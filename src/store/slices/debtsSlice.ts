/**
 * Debts Slice - Debt State Management
 * Per TAD Section 5.1
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DebtsState } from '@/types/store.types';
import { Debt } from '@/types';

const initialState: DebtsState = {
    iBorrow: [],
    demOweMe: [],
    totalBorrowed: 0,
    totalOwed: 0,
    loading: false,
    error: null,
};

const debtsSlice = createSlice({
    name: 'debts',
    initialState,
    reducers: {
        setDebts: (state, action: PayloadAction<{ iBorrow: Debt[]; demOweMe: Debt[] }>) => {
            state.iBorrow = action.payload.iBorrow;
            state.demOweMe = action.payload.demOweMe;
            // Calculate totals
            state.totalBorrowed = action.payload.iBorrow.reduce(
                (sum, d) => sum + (d.amount - d.amount_paid),
                0
            );
            state.totalOwed = action.payload.demOweMe.reduce(
                (sum, d) => sum + (d.amount - d.amount_paid),
                0
            );
        },
        addDebt: (state, action: PayloadAction<Debt>) => {
            if (action.payload.type === 'i_borrow') {
                state.iBorrow.unshift(action.payload);
                state.totalBorrowed += action.payload.amount;
            } else {
                state.demOweMe.unshift(action.payload);
                state.totalOwed += action.payload.amount;
            }
        },
        updateDebt: (state, action: PayloadAction<Debt>) => {
            const list = action.payload.type === 'i_borrow' ? state.iBorrow : state.demOweMe;
            const index = list.findIndex((d) => d.id === action.payload.id);
            if (index !== -1) {
                list[index] = action.payload;
            }
        },
        deleteDebt: (state, action: PayloadAction<{ id: number; type: string }>) => {
            if (action.payload.type === 'i_borrow') {
                state.iBorrow = state.iBorrow.filter((d) => d.id !== action.payload.id);
            } else {
                state.demOweMe = state.demOweMe.filter((d) => d.id !== action.payload.id);
            }
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        clearDebts: () => initialState,
    },
});

export const {
    setDebts,
    addDebt,
    updateDebt,
    deleteDebt,
    setLoading,
    setError,
    clearDebts,
} = debtsSlice.actions;

export default debtsSlice.reducer;

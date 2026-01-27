/**
 * App Slice - Global App State
 * Per TAD Section 5.1
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, AppSettings } from '@/types/store.types';
import { DEFAULT_SAPA_THRESHOLDS } from '@/utils/constants';

const initialSettings: AppSettings = {
    darkMode: false,
    biometricEnabled: false,
    notificationsEnabled: true,
    language: 'en',
    sapaAlertThresholds: DEFAULT_SAPA_THRESHOLDS,
};

const initialState: AppState = {
    settings: initialSettings,
    isLocked: false,
    lastActiveAt: new Date().toISOString(),
    isInitialized: false,
};

const appSlice = createSlice({
    name: 'app',
    initialState,
    reducers: {
        setInitialized: (state, action: PayloadAction<boolean>) => {
            state.isInitialized = action.payload;
        },
        updateSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
            state.settings = { ...state.settings, ...action.payload };
        },
        toggleDarkMode: (state) => {
            state.settings.darkMode = !state.settings.darkMode;
        },
        setLocked: (state, action: PayloadAction<boolean>) => {
            state.isLocked = action.payload;
        },
        updateLastActive: (state) => {
            state.lastActiveAt = new Date().toISOString();
        },
    },
});

export const {
    setInitialized,
    updateSettings,
    toggleDarkMode,
    setLocked,
    updateLastActive,
} = appSlice.actions;

export default appSlice.reducer;

/**
 * User Slice - User Profile State
 * Per TAD Section 5.1
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserState } from '@/types/store.types';

const initialState: UserState = {
    profile: null,
    isOnboarded: false,
    lastSyncedAt: null,
    loading: false,
    error: null,
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setProfile: (state, action: PayloadAction<UserState['profile']>) => {
            state.profile = action.payload;
        },
        updateProfile: (state, action: PayloadAction<Partial<NonNullable<UserState['profile']>>>) => {
            if (state.profile) {
                state.profile = { ...state.profile, ...action.payload };
            }
        },
        setOnboarded: (state, action: PayloadAction<boolean>) => {
            state.isOnboarded = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        resetUser: () => initialState,
    },
});

export const {
    setProfile,
    updateProfile,
    setOnboarded,
    setLoading,
    setError,
    resetUser,
} = userSlice.actions;

export default userSlice.reducer;

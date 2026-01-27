/**
 * Redux Store Configuration
 * Per TAD Section 5.3 - Redux Persist Configuration
 */

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Slices
import appReducer from './slices/appSlice';
import userReducer from './slices/userSlice';
import expensesReducer from './slices/expensesSlice';
import budgetReducer from './slices/budgetSlice';
import debtsReducer from './slices/debtsSlice';

// Persist configuration per TAD Section 5.3
const persistConfig = {
    key: 'root',
    storage: AsyncStorage,
    whitelist: ['user', 'app'], // Only persist these slices
    // expenses, debts, budget come from SQLite - not persisted in Redux
};

const rootReducer = combineReducers({
    app: appReducer,
    user: userReducer,
    expenses: expensesReducer,
    budget: budgetReducer,
    debts: debtsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);

// Typed hooks for use throughout the app
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

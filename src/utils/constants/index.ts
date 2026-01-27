/**
 * Application Constants for Sapa Tracker
 * Per AGENT.md Section 3.3 - Nigerian Context & Tone
 * Per RULES.md Section 2.3 - Nigerian English + Pidgin Messaging
 */

import { ExpenseCategory, SapaLevel } from '@/types';

// ========== Expense Categories ==========
// Per Design Prompts - Category names reflect Nigerian context

// Using MaterialIcons names to match design (Material Symbols Outlined)
export const CATEGORIES: Record<ExpenseCategory, { label: string; icon: string }> = {
    transport: { label: 'Transport (Danfo, Keke, Uber)', icon: 'directions-car' },
    food: { label: 'Food (Chop)', icon: 'restaurant' },
    data: { label: 'Data/Airtime', icon: 'wifi' },
    bills: { label: 'Bills', icon: 'receipt-long' },
    entertainment: { label: 'Owambe/Hangout', icon: 'celebration' },
    shopping: { label: 'Shopping', icon: 'shopping-bag' },
    health: { label: 'Health', icon: 'medical-services' }, // 'local-hospital' alternate
    emergency: { label: 'Emergency', icon: 'warning' },
    other: { label: 'Other', icon: 'more-horiz' },
};

export const CATEGORY_LIST = Object.entries(CATEGORIES).map(([key, value]) => ({
    id: key as ExpenseCategory,
    ...value,
}));

// ========== Sapa Messages ==========
// Per AGENT.md - Nigerian English + Pidgin where appropriate

export const SAPA_MESSAGES: Record<SapaLevel, { title: string; message: string; emoji: string }> = {
    green: {
        title: 'You Dey Safe 👍',
        message: 'Budget still dey intact. Keep am up!',
        emoji: '👍',
    },
    yellow: {
        title: "Omo, You Don Spend 70%! 🟡",
        message: "Take am easy o! E remain small.",
        emoji: '🟡',
    },
    red: {
        title: 'Sapa Is Loading... 🔴',
        message: "E don remain small! Manage am well!",
        emoji: '🔴',
    },
    choke: {
        title: 'E CHOKE! Budget Don Finish 🚨',
        message: "Sapa mode activated! No money remain till payday.",
        emoji: '🚨',
    },
};

// ========== Sapa Alert Thresholds ==========
// Per TAD Section 5.1 - Default thresholds [70, 85, 95]

export const DEFAULT_SAPA_THRESHOLDS: [number, number, number] = [70, 85, 95];

// ========== Budget Templates ==========
// Per Design Prompts Screen 2 - Quick Setup

export const BUDGET_TEMPLATES = {
    student: {
        name: 'Student/Corper',
        range: '₦30,000-₦50,000',
        allocations: {
            transport: 15,
            food: 30,
            data: 10,
            bills: 10,
            entertainment: 10,
            shopping: 5,
            health: 5,
            emergency: 5,
            other: 10,
        },
    },
    entryLevel: {
        name: 'Entry Level',
        range: '₦50,000-₦100,000',
        allocations: {
            transport: 15,
            food: 20,
            data: 8,
            bills: 25,
            entertainment: 10,
            shopping: 7,
            health: 5,
            emergency: 5,
            other: 5,
        },
    },
    balanced: {
        name: 'Balanced',
        range: '₦100,000+',
        allocations: {
            transport: 12,
            food: 18,
            data: 5,
            bills: 20,
            entertainment: 12,
            shopping: 10,
            health: 8,
            emergency: 10,
            other: 5,
        },
    },
};

// ========== Quick Amounts ==========
// Per Design Prompts Screen 2 - Common amount quick-select

export const QUICK_INCOME_AMOUNTS = [
    { label: '₦33,000 (Corp Member)', value: 33000 },
    { label: '₦50,000', value: 50000 },
    { label: '₦80,000', value: 80000 },
    { label: '₦100,000', value: 100000 },
];

// ========== App Info ==========
export const APP_INFO = {
    name: 'Sapa Tracker',
    tagline: 'Never run out of money before payday again',
    version: '1.0.0',
    currency: 'NGN',
    currencySymbol: '₦',
};

// ========== Theme Colors ==========
// Per Design Prompts - Design System

export const COLORS = {
    primary: '#008552', // Design: primary
    primaryDark: '#006b42', // Design: primary-dark
    secondary: '#E8F5E9', // Design: secondary
    accent: '#00A86B', // Legacy accent (kept for compatibility)
    warning: '#FFC107', // Design: accent-warning
    danger: '#FF5252', // Design: accent-danger
    backgroundLight: '#f5f8f7', // Design: background-light
    backgroundDark: '#0f231b', // Design: background-dark
    surfaceLight: '#ffffff', // Design: surface-light
    surfaceDark: '#1a382d', // Design: surface-dark
    text: '#0f172a', // Slate 900
    textSecondary: '#64748b', // Slate 500
    border: '#cbd5e1', // Slate 300
    white: '#ffffff',
    black: '#000000',
};

// Re-export old text keys aliased to new palette for backward compatibility
export const THEME = {
    ...COLORS,
    background: COLORS.backgroundLight,
};

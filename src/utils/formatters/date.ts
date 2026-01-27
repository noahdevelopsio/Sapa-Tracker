/**
 * Date Formatting Utilities for Sapa Tracker
 * Per AGENT.md Section 3.3 - Use familiar Nigerian date formats
 */

import { format, differenceInDays, getDaysInMonth } from 'date-fns';

/**
 * Format date in Nigerian format (dd/MM/yyyy)
 * @param date - Date to format
 * @returns Formatted string like "19/01/2026"
 */
export const formatDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'dd/MM/yyyy');
};

/**
 * Format date as day-month (e.g., "Jan 19")
 */
export const formatShortDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMM d');
};

/**
 * Format month and year (e.g., "January 2026")
 */
export const formatMonthYear = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMMM yyyy');
};

/**
 * Get current month in YYYY-MM format for budget references
 */
export const getCurrentMonth = (): string => {
    return format(new Date(), 'yyyy-MM');
};

/**
 * Calculate days remaining till payday
 * Per Design Prompts - Countdown to salary feature
 * @param paydayDate - Day of month (1-31)
 * @returns Number of days remaining
 */
export const calculateDaysTillSalary = (paydayDate: number): number => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // If payday hasn't occurred this month, calculate days remaining
    // Otherwise, calculate days till payday next month
    if (currentDay <= paydayDate) {
        return paydayDate - currentDay;
    } else {
        const daysInMonth = getDaysInMonth(today);
        return daysInMonth - currentDay + paydayDate;
    }
};

/**
 * Get the next payday date
 * @param paydayDate - Day of month (1-31)
 * @returns Date object of next payday
 */
export const getNextPayday = (paydayDate: number): Date => {
    const today = new Date();
    const currentDay = today.getDate();

    if (currentDay <= paydayDate) {
        return new Date(today.getFullYear(), today.getMonth(), paydayDate);
    } else {
        return new Date(today.getFullYear(), today.getMonth() + 1, paydayDate);
    }
};

/**
 * Format relative time like "Today", "Yesterday", "Jan 15"
 */
export const formatRelativeDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();
    const diff = differenceInDays(today, d);

    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff} days ago`;
    return formatShortDate(d);
};

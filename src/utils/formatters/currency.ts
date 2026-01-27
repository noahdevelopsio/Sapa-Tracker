/**
 * Currency Formatting Utilities for Sapa Tracker
 * Per RULES.md Section 2.1 - Nigerian Currency & Formatting Only
 * Per AGENT.md Section 3.3 - Nigerian Context & Tone
 */

/**
 * Format amount with Naira (₦) symbol and Nigerian formatting
 * @param amount - The amount to format
 * @returns Formatted string like "₦50,000" or "₦50,000.50"
 */
export const formatCurrency = (amount: number): string => {
    const formatted = amount.toLocaleString('en-NG', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
    return `₦${formatted}`;
};

/**
 * Format amount with Naira symbol, always showing decimals
 * @param amount - The amount to format
 * @returns Formatted string like "₦50,000.00"
 */
export const formatCurrencyWithDecimals = (amount: number): string => {
    const formatted = amount.toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return `₦${formatted}`;
};

/**
 * Parse currency string back to number
 * Removes ₦ symbol and commas
 * @param currencyString - String like "₦50,000"
 * @returns Number like 50000
 */
export const parseCurrency = (currencyString: string): number => {
    const cleaned = currencyString.replace(/[₦,\s]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : Math.abs(parsed);
};

/**
 * Format amount with sign for display (expense/income)
 * @param amount - The amount to format
 * @param isExpense - Whether this is an expense (negative) or income (positive)
 * @returns Formatted string like "-₦1,200" or "+₦15,000"
 */
export const formatCurrencyWithSign = (
    amount: number,
    isExpense: boolean
): string => {
    const sign = isExpense ? '-' : '+';
    return `${sign}${formatCurrency(amount)}`;
};

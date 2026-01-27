/**
 * ExportService - Data Export Utilities
 * Per RULES.md - Data export feature
 * 
 * Features:
 * - Export transactions to CSV
 * - Export debts to CSV
 * - Export all data as backup
 */

import { format } from 'date-fns';
import ExpenseService from './ExpenseService';
import DebtService from './DebtService';
import { CATEGORIES } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import { Expense, Debt } from '@/types';

class ExportService {
    /**
     * Export expenses to CSV format
     * Per TAD - Data export feature
     */
    async exportExpensesToCSV(startDate: string, endDate: string): Promise<string> {
        const expenses = await ExpenseService.getExpenses(startDate, endDate);

        if (expenses.length === 0) {
            return 'No transactions found for this period';
        }

        const headers = ['Date', 'Category', 'Amount (₦)', 'Note', 'Recurring'];
        const rows = expenses.map((expense: Expense) => [
            expense.date,
            CATEGORIES[expense.category]?.label || expense.category,
            expense.amount.toString(),
            expense.note || '',
            expense.is_recurring ? 'Yes' : 'No',
        ]);

        return this.formatCSV(headers, rows);
    }

    /**
     * Export debts to CSV format
     */
    async exportDebtsToCSV(): Promise<string> {
        const { iBorrow, demOweMe } = await DebtService.getActiveDebts();
        const allDebts = [...iBorrow, ...demOweMe];

        if (allDebts.length === 0) {
            return 'No debts found';
        }

        const headers = ['Type', 'Contact', 'Amount (₦)', 'Paid (₦)', 'Remaining (₦)', 'Status', 'Date', 'Due Date'];
        const rows = allDebts.map((debt: Debt) => [
            debt.type === 'i_borrow' ? 'I Borrow' : 'Dem Owe Me',
            debt.contact_name,
            debt.amount.toString(),
            debt.amount_paid.toString(),
            (debt.amount - debt.amount_paid).toString(),
            debt.status,
            debt.date_borrowed,
            debt.due_date || 'N/A',
        ]);

        return this.formatCSV(headers, rows);
    }

    /**
     * Export monthly summary to CSV
     */
    async exportMonthlySummary(month: string): Promise<string> {
        const totals = await ExpenseService.getAllCategoryTotals();

        const headers = ['Category', 'Amount (₦)', 'Percentage'];
        const total = Object.values(totals).reduce((sum, val) => sum + val, 0);

        const rows = Object.entries(totals)
            .filter(([_, amount]) => amount > 0)
            .sort(([, a], [, b]) => b - a)
            .map(([category, amount]) => [
                CATEGORIES[category as keyof typeof CATEGORIES]?.label || category,
                amount.toString(),
                total > 0 ? `${Math.round((amount / total) * 100)}%` : '0%',
            ]);

        // Add total row
        rows.push(['TOTAL', total.toString(), '100%']);

        return this.formatCSV(headers, rows);
    }

    /**
     * Format data as CSV string
     */
    private formatCSV(headers: string[], rows: string[][]): string {
        const escapeCell = (cell: string): string => {
            // Escape quotes and wrap in quotes if contains comma or quote
            if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
                return `"${cell.replace(/"/g, '""')}"`;
            }
            return cell;
        };

        const headerLine = headers.map(escapeCell).join(',');
        const dataLines = rows.map(row => row.map(escapeCell).join(','));

        return [headerLine, ...dataLines].join('\n');
    }

    /**
     * Generate filename for export
     */
    generateFilename(type: 'expenses' | 'debts' | 'summary'): string {
        const date = format(new Date(), 'yyyy-MM-dd');
        return `sapa_tracker_${type}_${date}.csv`;
    }

    /**
     * Get file size estimate
     */
    getFileSizeEstimate(csvContent: string): string {
        const bytes = new Blob([csvContent]).size;
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${Math.round(bytes / (1024 * 1024))} MB`;
    }

    /**
     * Get export statistics
     */
    async getExportStats(): Promise<{
        totalExpenses: number;
        totalDebts: number;
        dateRange: { from: string; to: string };
    }> {
        const expenses = await ExpenseService.getCurrentMonthExpenses();
        const { iBorrow, demOweMe } = await DebtService.getActiveDebts();

        const dates = expenses.map(e => new Date(e.date).getTime());
        const minDate = dates.length > 0 ? new Date(Math.min(...dates)) : new Date();
        const maxDate = dates.length > 0 ? new Date(Math.max(...dates)) : new Date();

        return {
            totalExpenses: expenses.length,
            totalDebts: iBorrow.length + demOweMe.length,
            dateRange: {
                from: format(minDate, 'yyyy-MM-dd'),
                to: format(maxDate, 'yyyy-MM-dd'),
            },
        };
    }
}

// Export singleton instance
export default new ExportService();

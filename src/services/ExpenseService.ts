/**
 * ExpenseService - Expense Data Management
 * Per TAD Section 6.2 - Expense Service
 * Per RULES.md Section 1.3 - SQL Injection Prevention (parameterized queries)
 */

import DatabaseService from './DatabaseService';
import { Expense, NewExpense, CategorySummary, ExpenseCategory } from '@/types';
import { format, startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';

class ExpenseService {
    /**
     * Add a new expense
     * Per TAD Section 6.2
     */
    async addExpense(expense: NewExpense): Promise<Expense> {
        const query = `
      INSERT INTO expenses (
        amount, category, subcategory, note, date, 
        is_recurring, recurring_frequency
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

        const params = [
            expense.amount,
            expense.category,
            expense.subcategory || null,
            expense.note || null,
            expense.date,
            expense.isRecurring ? 1 : 0,
            expense.recurringFrequency || null,
        ];

        const result = await DatabaseService.executeSql(query, params);
        const insertId = result.insertId;

        // Fetch and return the created expense
        const created = await this.getExpenseById(insertId);
        if (!created) {
            throw new Error('Failed to create expense');
        }
        return created;
    }

    /**
     * Get expense by ID
     */
    async getExpenseById(id: number): Promise<Expense | null> {
        const result = await DatabaseService.executeSql(
            'SELECT * FROM expenses WHERE id = ?',
            [id]
        );

        if (result.rows.length === 0) {
            return null;
        }

        return this.mapRowToExpense(result.rows.item(0));
    }

    /**
     * Get expenses for a date range
     * Per TAD Section 6.2
     */
    async getExpenses(startDate: string, endDate: string): Promise<Expense[]> {
        const query = `
      SELECT * FROM expenses
      WHERE date BETWEEN ? AND ?
      ORDER BY date DESC, created_at DESC
    `;

        const result = await DatabaseService.executeSql(query, [startDate, endDate]);
        return this.mapResultsToExpenses(result);
    }

    /**
     * Get expenses for current month
     */
    async getCurrentMonthExpenses(): Promise<Expense[]> {
        const now = new Date();
        const start = format(startOfMonth(now), 'yyyy-MM-dd');
        const end = format(endOfMonth(now), 'yyyy-MM-dd');
        return this.getExpenses(start, end);
    }

    /**
     * Get today's expenses
     */
    async getTodayExpenses(): Promise<Expense[]> {
        const today = format(new Date(), 'yyyy-MM-dd');
        return this.getExpenses(today, today);
    }

    /**
     * Update an expense
     */
    async updateExpense(id: number, updates: Partial<NewExpense>): Promise<void> {
        const fields: string[] = [];
        const values: (string | number | null)[] = [];

        if (updates.amount !== undefined) {
            fields.push('amount = ?');
            values.push(updates.amount);
        }
        if (updates.category !== undefined) {
            fields.push('category = ?');
            values.push(updates.category);
        }
        if (updates.subcategory !== undefined) {
            fields.push('subcategory = ?');
            values.push(updates.subcategory);
        }
        if (updates.note !== undefined) {
            fields.push('note = ?');
            values.push(updates.note);
        }
        if (updates.date !== undefined) {
            fields.push('date = ?');
            values.push(updates.date);
        }
        if (updates.isRecurring !== undefined) {
            fields.push('is_recurring = ?');
            values.push(updates.isRecurring ? 1 : 0);
        }
        if (updates.recurringFrequency !== undefined) {
            fields.push('recurring_frequency = ?');
            values.push(updates.recurringFrequency);
        }

        if (fields.length === 0) return;

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(id);

        const query = `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`;
        await DatabaseService.executeSql(query, values);
    }

    /**
     * Delete an expense
     */
    async deleteExpense(id: number): Promise<void> {
        await DatabaseService.executeSql('DELETE FROM expenses WHERE id = ?', [id]);
    }

    /**
     * Get monthly total spent
     * Per TAD Section 6.2
     */
    async getMonthlyTotal(month?: string): Promise<number> {
        const targetMonth = month || format(new Date(), 'yyyy-MM');

        const query = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM expenses
      WHERE strftime('%Y-%m', date) = ?
    `;

        const result = await DatabaseService.executeSql(query, [targetMonth]);
        return result.rows.item(0).total || 0;
    }

    /**
     * Get today's total spent
     */
    async getTodayTotal(): Promise<number> {
        const today = format(new Date(), 'yyyy-MM-dd');

        const result = await DatabaseService.executeSql(
            'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date = ?',
            [today]
        );
        return result.rows.item(0).total || 0;
    }

    /**
     * Get spending breakdown by category
     * Per TAD Section 6.2
     */
    async getCategoryBreakdown(startDate: string, endDate: string): Promise<CategorySummary[]> {
        const query = `
      SELECT 
        category,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expenses
      WHERE date BETWEEN ? AND ?
      GROUP BY category
      ORDER BY total DESC
    `;

        const result = await DatabaseService.executeSql(query, [startDate, endDate]);
        const summaries: CategorySummary[] = [];

        for (let i = 0; i < result.rows.length; i++) {
            const row = result.rows.item(i);
            summaries.push({
                category: row.category as ExpenseCategory,
                total: row.total,
                count: row.count,
            });
        }

        return summaries;
    }

    /**
     * Get category total for current month
     */
    async getCategoryTotal(category: ExpenseCategory): Promise<number> {
        const month = format(new Date(), 'yyyy-MM');

        const result = await DatabaseService.executeSql(
            `SELECT COALESCE(SUM(amount), 0) as total 
       FROM expenses 
       WHERE category = ? AND strftime('%Y-%m', date) = ?`,
            [category, month]
        );

        return result.rows.item(0).total || 0;
    }

    /**
     * Get all category totals for current month
     */
    async getAllCategoryTotals(): Promise<Record<ExpenseCategory, number>> {
        const month = format(new Date(), 'yyyy-MM');

        const result = await DatabaseService.executeSql(
            `SELECT category, COALESCE(SUM(amount), 0) as total 
       FROM expenses 
       WHERE strftime('%Y-%m', date) = ?
       GROUP BY category`,
            [month]
        );

        const totals: Partial<Record<ExpenseCategory, number>> = {};
        for (let i = 0; i < result.rows.length; i++) {
            const row = result.rows.item(i);
            totals[row.category as ExpenseCategory] = row.total;
        }

        // Ensure all categories have a value
        const allCategories: ExpenseCategory[] = [
            'transport', 'food', 'data', 'bills', 'entertainment',
            'shopping', 'health', 'emergency', 'other'
        ];

        const fullTotals: Record<ExpenseCategory, number> = {} as Record<ExpenseCategory, number>;
        allCategories.forEach(cat => {
            fullTotals[cat] = totals[cat] || 0;
        });

        return fullTotals;
    }

    /**
     * Search expenses by note
     */
    async searchExpenses(query: string): Promise<Expense[]> {
        const searchQuery = `
      SELECT * FROM expenses
      WHERE note LIKE ?
      ORDER BY date DESC
      LIMIT 50
    `;

        const result = await DatabaseService.executeSql(searchQuery, [`%${query}%`]);
        return this.mapResultsToExpenses(result);
    }

    /**
     * Get paginated expenses
     * Per AGENT.md - Performance optimization
     */
    async getExpensesPaginated(page: number, limit: number = 20): Promise<Expense[]> {
        const offset = page * limit;

        const query = `
      SELECT * FROM expenses
      ORDER BY date DESC, created_at DESC
      LIMIT ? OFFSET ?
    `;

        const result = await DatabaseService.executeSql(query, [limit, offset]);
        return this.mapResultsToExpenses(result);
    }

    /**
     * Map a database row to Expense type
     */
    private mapRowToExpense(row: Record<string, unknown>): Expense {
        return {
            id: row.id as number,
            user_id: row.user_id as number,
            amount: row.amount as number,
            category: row.category as ExpenseCategory,
            subcategory: row.subcategory as string | undefined,
            note: row.note as string | undefined,
            date: row.date as string,
            is_recurring: Boolean(row.is_recurring),
            recurring_frequency: row.recurring_frequency as Expense['recurring_frequency'],
            created_at: row.created_at as string,
            updated_at: row.updated_at as string,
        };
    }

    /**
     * Map result set to Expense array
     */
    private mapResultsToExpenses(result: { rows: { length: number; item: (index: number) => Record<string, unknown> } }): Expense[] {
        const expenses: Expense[] = [];
        for (let i = 0; i < result.rows.length; i++) {
            expenses.push(this.mapRowToExpense(result.rows.item(i)));
        }
        return expenses;
    }
}

// Export singleton instance
export default new ExpenseService();

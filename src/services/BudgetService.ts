/**
 * BudgetService - Budget Management
 * Per TAD Section 6.3 - Budget Service
 */

import DatabaseService from './DatabaseService';
import ExpenseService from './ExpenseService';
import { Budget, SapaLevel, ExpenseCategory } from '@/types';
import { format } from 'date-fns';

class BudgetService {
    /**
     * Get current month's budget
     * Per TAD Section 6.3
     */
    async getCurrentBudget(): Promise<Budget | null> {
        const currentMonth = this.getCurrentMonth();

        const result = await DatabaseService.executeSql(
            'SELECT * FROM budgets WHERE month = ?',
            [currentMonth]
        );

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows.item(0);
        return {
            id: row.id as number,
            user_id: row.user_id as number,
            month: row.month as string,
            total_budget: row.total_budget as number,
            category_budgets: JSON.parse(row.category_budgets as string),
            created_at: row.created_at as string,
            updated_at: row.updated_at as string,
        };
    }

    /**
     * Create or update budget for a month
     */
    async saveBudget(
        month: string,
        totalBudget: number,
        categoryBudgets: Record<ExpenseCategory, number>
    ): Promise<void> {
        const query = `
      INSERT OR REPLACE INTO budgets (month, total_budget, category_budgets, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `;

        await DatabaseService.executeSql(query, [
            month,
            totalBudget,
            JSON.stringify(categoryBudgets),
        ]);
    }

    /**
     * Create default budget based on income
     */
    async createDefaultBudget(monthlyIncome: number): Promise<void> {
        const currentMonth = this.getCurrentMonth();

        // Default allocation per Design Prompts
        const categoryBudgets: Record<ExpenseCategory, number> = {
            transport: Math.round(monthlyIncome * 0.15),
            food: Math.round(monthlyIncome * 0.25),
            data: Math.round(monthlyIncome * 0.08),
            bills: Math.round(monthlyIncome * 0.20),
            entertainment: Math.round(monthlyIncome * 0.10),
            shopping: Math.round(monthlyIncome * 0.07),
            health: Math.round(monthlyIncome * 0.05),
            emergency: Math.round(monthlyIncome * 0.05),
            other: Math.round(monthlyIncome * 0.05),
        };

        await this.saveBudget(currentMonth, monthlyIncome, categoryBudgets);
    }

    /**
     * Calculate Sapa Level based on spending
     * Per TAD Section 6.3 and Design Prompts
     * 
     * Sapa Levels:
     * - green: 0-60% spent
     * - yellow: 61-85% spent
     * - red: 86-100% spent
     * - choke: 100%+ spent
     */
    async calculateSapaLevel(): Promise<SapaLevel> {
        const budget = await this.getCurrentBudget();
        if (!budget) {
            return 'green'; // No budget set, assume safe
        }

        const spent = await ExpenseService.getMonthlyTotal();
        const percentageSpent = (spent / budget.total_budget) * 100;

        if (percentageSpent <= 60) return 'green';
        if (percentageSpent <= 85) return 'yellow';
        if (percentageSpent <= 100) return 'red';
        return 'choke';
    }

    /**
     * Get percentage of budget spent
     */
    async getSpentPercentage(): Promise<number> {
        const budget = await this.getCurrentBudget();
        if (!budget || budget.total_budget === 0) {
            return 0;
        }

        const spent = await ExpenseService.getMonthlyTotal();
        return Math.round((spent / budget.total_budget) * 100);
    }

    /**
     * Get remaining budget
     * Per TAD Section 6.3
     */
    async getRemainingBudget(): Promise<number> {
        const budget = await this.getCurrentBudget();
        if (!budget) {
            return 0;
        }

        const spent = await ExpenseService.getMonthlyTotal();
        return budget.total_budget - spent;
    }

    /**
     * Get remaining budget per category
     */
    async getCategoryRemaining(): Promise<Record<ExpenseCategory, number>> {
        const budget = await this.getCurrentBudget();
        const spent = await ExpenseService.getAllCategoryTotals();

        const remaining: Record<ExpenseCategory, number> = {} as Record<ExpenseCategory, number>;

        const categories: ExpenseCategory[] = [
            'transport', 'food', 'data', 'bills', 'entertainment',
            'shopping', 'health', 'emergency', 'other'
        ];

        categories.forEach(cat => {
            const budgetAmount = budget?.category_budgets[cat] || 0;
            const spentAmount = spent[cat] || 0;
            remaining[cat] = budgetAmount - spentAmount;
        });

        return remaining;
    }

    /**
     * Check if any alert thresholds are crossed
     */
    async checkAlertThresholds(thresholds: [number, number, number]): Promise<{
        triggered: boolean;
        level: 'yellow' | 'red' | 'choke' | null;
        percentage: number;
    }> {
        const percentage = await this.getSpentPercentage();

        if (percentage >= 100) {
            return { triggered: true, level: 'choke', percentage };
        }
        if (percentage >= thresholds[2]) { // Usually 95%
            return { triggered: true, level: 'red', percentage };
        }
        if (percentage >= thresholds[1]) { // Usually 85%
            return { triggered: true, level: 'red', percentage };
        }
        if (percentage >= thresholds[0]) { // Usually 70%
            return { triggered: true, level: 'yellow', percentage };
        }

        return { triggered: false, level: null, percentage };
    }

    /**
     * Get current month in YYYY-MM format
     */
    private getCurrentMonth(): string {
        return format(new Date(), 'yyyy-MM');
    }
}

// Export singleton instance
export default new BudgetService();

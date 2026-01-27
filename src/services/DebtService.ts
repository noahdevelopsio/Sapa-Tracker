/**
 * DebtService - Debt Tracking
 * Per TAD Section 6 - Business Logic Layer
 * Handles "I Borrow" (money you owe others) and "Dem Owe Me" (money owed to you)
 */

import DatabaseService from './DatabaseService';
import { Debt, NewDebt, DebtPayment, DebtType, DebtStatus } from '@/types';

class DebtService {
    /**
     * Add a new debt
     */
    async addDebt(debt: NewDebt): Promise<Debt> {
        const query = `
      INSERT INTO debts (
        type, contact_name, contact_phone, amount, reason,
        date_borrowed, due_date, interest_rate, reminder_enabled, reminder_frequency
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const params = [
            debt.type,
            debt.contactName,
            debt.contactPhone || null,
            debt.amount,
            debt.reason || null,
            debt.dateBorrowed,
            debt.dueDate || null,
            debt.interestRate || 0,
            debt.reminderEnabled ? 1 : 0,
            debt.reminderFrequency || null,
        ];

        const result = await DatabaseService.executeSql(query, params);
        const created = await this.getDebtById(result.insertId);

        if (!created) {
            throw new Error('Failed to create debt');
        }
        return created;
    }

    /**
     * Get debt by ID
     */
    async getDebtById(id: number): Promise<Debt | null> {
        const result = await DatabaseService.executeSql(
            'SELECT * FROM debts WHERE id = ?',
            [id]
        );

        if (result.rows.length === 0) {
            return null;
        }

        return this.mapRowToDebt(result.rows.item(0));
    }

    /**
     * Get all debts by type
     * Per Design Prompts Screen 7 - Debt Tracker
     */
    async getDebtsByType(type: DebtType): Promise<Debt[]> {
        const result = await DatabaseService.executeSql(
            'SELECT * FROM debts WHERE type = ? ORDER BY created_at DESC',
            [type]
        );

        return this.mapResultsToDebts(result);
    }

    /**
     * Get all "I Borrow" debts (money you owe)
     */
    async getIBorrowDebts(): Promise<Debt[]> {
        return this.getDebtsByType('i_borrow');
    }

    /**
     * Get all "Dem Owe Me" debts (money owed to you)
     */
    async getDemOweMeDebts(): Promise<Debt[]> {
        return this.getDebtsByType('dem_owe_me');
    }

    /**
     * Get all active (pending/partial) debts
     */
    async getActiveDebts(): Promise<{ iBorrow: Debt[]; demOweMe: Debt[] }> {
        const result = await DatabaseService.executeSql(
            `SELECT * FROM debts 
       WHERE status IN ('pending', 'partial') 
       ORDER BY due_date ASC, created_at DESC`
        );

        const debts = this.mapResultsToDebts(result);

        return {
            iBorrow: debts.filter(d => d.type === 'i_borrow'),
            demOweMe: debts.filter(d => d.type === 'dem_owe_me'),
        };
    }

    /**
     * Update debt
     */
    async updateDebt(id: number, updates: Partial<NewDebt>): Promise<void> {
        const fields: string[] = [];
        const values: (string | number | null)[] = [];

        if (updates.contactName !== undefined) {
            fields.push('contact_name = ?');
            values.push(updates.contactName);
        }
        if (updates.contactPhone !== undefined) {
            fields.push('contact_phone = ?');
            values.push(updates.contactPhone);
        }
        if (updates.amount !== undefined) {
            fields.push('amount = ?');
            values.push(updates.amount);
        }
        if (updates.reason !== undefined) {
            fields.push('reason = ?');
            values.push(updates.reason);
        }
        if (updates.dueDate !== undefined) {
            fields.push('due_date = ?');
            values.push(updates.dueDate);
        }
        if (updates.interestRate !== undefined) {
            fields.push('interest_rate = ?');
            values.push(updates.interestRate);
        }
        if (updates.reminderEnabled !== undefined) {
            fields.push('reminder_enabled = ?');
            values.push(updates.reminderEnabled ? 1 : 0);
        }

        if (fields.length === 0) return;

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(id);

        const query = `UPDATE debts SET ${fields.join(', ')} WHERE id = ?`;
        await DatabaseService.executeSql(query, values);
    }

    /**
     * Record a payment towards a debt
     */
    async recordPayment(debtId: number, amount: number, note?: string): Promise<void> {
        await DatabaseService.transaction(async (executeSql) => {
            // Insert payment record
            await executeSql(
                `INSERT INTO debt_payments (debt_id, amount, payment_date, note)
         VALUES (?, ?, date('now'), ?)`,
                [debtId, amount, note || null]
            );

            // Update debt amount_paid and status
            const debtResult = await executeSql(
                'SELECT amount, amount_paid FROM debts WHERE id = ?',
                [debtId]
            );

            if (debtResult.rows.length > 0) {
                const debt = debtResult.rows.item(0);
                const newAmountPaid = (debt.amount_paid as number) + amount;
                const totalAmount = debt.amount as number;

                let newStatus: DebtStatus = 'partial';
                if (newAmountPaid >= totalAmount) {
                    newStatus = 'paid';
                }

                await executeSql(
                    `UPDATE debts SET amount_paid = ?, status = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
                    [newAmountPaid, newStatus, debtId]
                );
            }
        });
    }

    /**
     * Mark debt as fully paid
     */
    async markAsPaid(debtId: number): Promise<void> {
        const debt = await this.getDebtById(debtId);
        if (!debt) return;

        const remainingAmount = debt.amount - debt.amount_paid;
        if (remainingAmount > 0) {
            await this.recordPayment(debtId, remainingAmount, 'Marked as paid');
        } else {
            await DatabaseService.executeSql(
                `UPDATE debts SET status = 'paid', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                [debtId]
            );
        }
    }

    /**
     * Delete a debt
     */
    async deleteDebt(id: number): Promise<void> {
        // Payments will be cascade deleted
        await DatabaseService.executeSql('DELETE FROM debts WHERE id = ?', [id]);
    }

    /**
     * Get payment history for a debt
     */
    async getPaymentHistory(debtId: number): Promise<DebtPayment[]> {
        const result = await DatabaseService.executeSql(
            'SELECT * FROM debt_payments WHERE debt_id = ? ORDER BY payment_date DESC',
            [debtId]
        );

        const payments: DebtPayment[] = [];
        for (let i = 0; i < result.rows.length; i++) {
            const row = result.rows.item(i);
            payments.push({
                id: row.id as number,
                debt_id: row.debt_id as number,
                amount: row.amount as number,
                payment_date: row.payment_date as string,
                note: row.note as string | undefined,
                created_at: row.created_at as string,
            });
        }
        return payments;
    }

    /**
     * Get total money borrowed (I Borrow - outstanding)
     */
    async getTotalBorrowed(): Promise<number> {
        const result = await DatabaseService.executeSql(
            `SELECT COALESCE(SUM(amount - amount_paid), 0) as total 
       FROM debts 
       WHERE type = 'i_borrow' AND status != 'paid'`
        );
        return result.rows.item(0).total || 0;
    }

    /**
     * Get total money owed to user (Dem Owe Me - outstanding)
     */
    async getTotalOwed(): Promise<number> {
        const result = await DatabaseService.executeSql(
            `SELECT COALESCE(SUM(amount - amount_paid), 0) as total 
       FROM debts 
       WHERE type = 'dem_owe_me' AND status != 'paid'`
        );
        return result.rows.item(0).total || 0;
    }

    /**
     * Get overdue debts
     */
    async getOverdueDebts(): Promise<Debt[]> {
        const result = await DatabaseService.executeSql(
            `SELECT * FROM debts 
       WHERE due_date < date('now') 
       AND status != 'paid'
       ORDER BY due_date ASC`
        );
        return this.mapResultsToDebts(result);
    }

    /**
     * Get debts due within N days
     */
    async getDebtsDueSoon(days: number = 7): Promise<Debt[]> {
        const result = await DatabaseService.executeSql(
            `SELECT * FROM debts 
       WHERE due_date BETWEEN date('now') AND date('now', '+${days} days')
       AND status != 'paid'
       ORDER BY due_date ASC`
        );
        return this.mapResultsToDebts(result);
    }

    /**
     * Map database row to Debt type
     */
    private mapRowToDebt(row: Record<string, unknown>): Debt {
        return {
            id: row.id as number,
            user_id: row.user_id as number,
            type: row.type as DebtType,
            contact_name: row.contact_name as string,
            contact_phone: row.contact_phone as string | undefined,
            amount: row.amount as number,
            amount_paid: row.amount_paid as number,
            reason: row.reason as string | undefined,
            date_borrowed: row.date_borrowed as string,
            due_date: row.due_date as string | undefined,
            interest_rate: row.interest_rate as number,
            status: row.status as DebtStatus,
            reminder_enabled: Boolean(row.reminder_enabled),
            reminder_frequency: row.reminder_frequency as Debt['reminder_frequency'],
            created_at: row.created_at as string,
            updated_at: row.updated_at as string,
        };
    }

    /**
     * Map result set to Debt array
     */
    private mapResultsToDebts(result: { rows: { length: number; item: (index: number) => Record<string, unknown> } }): Debt[] {
        const debts: Debt[] = [];
        for (let i = 0; i < result.rows.length; i++) {
            debts.push(this.mapRowToDebt(result.rows.item(i)));
        }
        return debts;
    }
}

// Export singleton instance
export default new DebtService();

/**
 * NotificationService - Local Notifications for Sapa Alerts
 * Per TAD Section 6 and Design Prompts Screen 11
 * 
 * Features:
 * - Sapa Alert notifications at 70%, 85%, 95% budget thresholds
 * - Payday reminders
 * - Debt reminders
 */

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { SapaLevel, NotificationType } from '@/types';
import { SAPA_MESSAGES, DEFAULT_SAPA_THRESHOLDS } from '@/utils/constants';
import { formatCurrency, calculateDaysTillSalary } from '@/utils/formatters';
import DatabaseService from './DatabaseService';

// Notification channel IDs for Android
const CHANNELS = {
    SAPA_ALERTS: 'sapa-alerts',
    DEBT_REMINDERS: 'debt-reminders',
    PAYDAY_REMINDERS: 'payday-reminders',
};

// Notification messages per Design Prompts Screen 11
const ALERT_MESSAGES = {
    70: {
        title: "Omo! 70% Don Go 🟡",
        body: (spent: number, budget: number) =>
            `You don spend ${formatCurrency(spent)} of your ${formatCurrency(budget)} budget. ${formatCurrency(budget - spent)} left. Take am easy o!`,
    },
    85: {
        title: "Sapa Is Loading... 85% 🟠",
        body: (remaining: number) =>
            `E don remain small! Only ${formatCurrency(remaining)} left for this month. Manage am well!`,
    },
    95: {
        title: "E CHOKE! Budget Almost Finish 🔴",
        body: (remaining: number, days: number) =>
            `Only ${formatCurrency(remaining)} remain! ${days} days till payday. Sapa mode loading...`,
    },
    100: {
        title: "E CHOKE! Budget Don Finish 🔴",
        body: (overspent: number, days: number) =>
            `You don spend pass your budget by ${formatCurrency(overspent)}. No money left till payday (${days} days). Sapa mode activated!`,
    },
    payday: {
        title: "Tomorrow Na Salary! 💰",
        body: "Payday is tomorrow! Just hold on small. You survived this month!",
    },
};

class NotificationService {
    private isConfigured = false;

    /**
     * Configure notification channels (Android)
     * Should be called on app startup
     */
    async configure(): Promise<void> {
        if (this.isConfigured) return;

        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
                shouldShowBanner: true,
                shouldShowList: true,
            }),
        });

        // Request permissions
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return;
        }

        // Create Android channels
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync(CHANNELS.SAPA_ALERTS, {
                name: 'Sapa Alerts',
                importance: Notifications.AndroidImportance.HIGH,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
            await Notifications.setNotificationChannelAsync(CHANNELS.DEBT_REMINDERS, {
                name: 'Debt Reminders',
                importance: Notifications.AndroidImportance.DEFAULT,
            });
            await Notifications.setNotificationChannelAsync(CHANNELS.PAYDAY_REMINDERS, {
                name: 'Payday Reminders',
                importance: Notifications.AndroidImportance.HIGH,
            });
        }

        this.isConfigured = true;
        console.log('NotificationService configured');
    }

    /**
     * Check if Sapa Alert should be triggered
     * Per Design Prompts - Sapa Alert Notifications
     */
    async checkSapaAlert(
        spent: number,
        budget: number,
        paydayDate: number,
        thresholds: [number, number, number] = DEFAULT_SAPA_THRESHOLDS
    ): Promise<{ shouldAlert: boolean; threshold: number | null }> {
        if (budget <= 0) return { shouldAlert: false, threshold: null };

        const percentage = (spent / budget) * 100;
        const daysTillSalary = calculateDaysTillSalary(paydayDate);
        const remaining = budget - spent;

        // Check each threshold (highest first)
        if (percentage >= 100) {
            await this.triggerSapaAlert(100, spent, budget, remaining, daysTillSalary);
            return { shouldAlert: true, threshold: 100 };
        }

        for (const threshold of [thresholds[2], thresholds[1], thresholds[0]].sort((a, b) => b - a)) {
            if (percentage >= threshold) {
                const alreadyTriggered = await this.hasAlertBeenTriggered(threshold);
                if (!alreadyTriggered) {
                    await this.triggerSapaAlert(threshold, spent, budget, remaining, daysTillSalary);
                    return { shouldAlert: true, threshold };
                }
            }
        }

        return { shouldAlert: false, threshold: null };
    }

    /**
     * Trigger a Sapa Alert notification
     */
    private async triggerSapaAlert(
        threshold: number,
        spent: number,
        budget: number,
        remaining: number,
        daysTillSalary: number
    ): Promise<void> {
        let message: { title: string; body: string };

        if (threshold >= 100) {
            message = {
                title: ALERT_MESSAGES[100].title,
                body: ALERT_MESSAGES[100].body(Math.abs(remaining), daysTillSalary),
            };
        } else if (threshold >= 95) {
            message = {
                title: ALERT_MESSAGES[95].title,
                body: ALERT_MESSAGES[95].body(remaining, daysTillSalary),
            };
        } else if (threshold >= 85) {
            message = {
                title: ALERT_MESSAGES[85].title,
                body: ALERT_MESSAGES[85].body(remaining),
            };
        } else {
            message = {
                title: ALERT_MESSAGES[70].title,
                body: ALERT_MESSAGES[70].body(spent, budget),
            };
        }

        await this.showLocalNotification(message.title, message.body, 'sapa_alert');
        await this.recordAlertTriggered(threshold);
    }

    /**
     * Schedule payday reminder notification
     */
    async schedulePaydayReminder(paydayDate: number): Promise<void> {
        const daysTillSalary = calculateDaysTillSalary(paydayDate);

        if (daysTillSalary === 1) {
            await this.showLocalNotification(
                ALERT_MESSAGES.payday.title,
                ALERT_MESSAGES.payday.body,
                'payday_reminder'
            );
        }
    }

    /**
     * Schedule debt reminder notification
     */
    async scheduleDebtReminder(
        contactName: string,
        amount: number,
        type: 'i_borrow' | 'dem_owe_me'
    ): Promise<void> {
        const title = type === 'i_borrow'
            ? `💸 Time to Pay ${contactName}`
            : `💰 Remind ${contactName}`;

        const body = type === 'i_borrow'
            ? `You owe ${contactName} ${formatCurrency(amount)}. Time to settle up!`
            : `${contactName} owes you ${formatCurrency(amount)}. Time to collect!`;

        await this.showLocalNotification(title, body, 'debt_reminder');
    }

    /**
     * Show a local notification immediately
     */
    private async showLocalNotification(
        title: string,
        message: string,
        type: NotificationType
    ): Promise<void> {
        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body: message,
                sound: true,
                data: { type },
            },
            trigger: null,
        });

        // Log the notification
        await this.logNotification(type, title, message);
        console.log(`[NOTIFICATION] ${title}: ${message}`);
    }

    /**
     * Log notification to database
     */
    private async logNotification(
        type: NotificationType,
        title: string,
        message: string
    ): Promise<void> {
        try {
            await DatabaseService.executeSql(
                `INSERT INTO notifications_log (type, title, message, trigger_date)
         VALUES (?, ?, ?, datetime('now'))`,
                [type, title, message]
            );
        } catch (error) {
            console.error('Failed to log notification:', error);
        }
    }

    /**
     * Check if an alert threshold has already been triggered this month
     */
    private async hasAlertBeenTriggered(threshold: number): Promise<boolean> {
        try {
            const result = await DatabaseService.executeSql(
                `SELECT COUNT(*) as count FROM notifications_log 
         WHERE type = 'sapa_alert' 
         AND message LIKE ? 
         AND strftime('%Y-%m', trigger_date) = strftime('%Y-%m', 'now')`,
                [`%${threshold}%`]
            );
            return result.rows.item(0).count > 0;
        } catch {
            return false;
        }
    }

    /**
     * Record that an alert was triggered
     */
    private async recordAlertTriggered(threshold: number): Promise<void> {
        // This is handled by logNotification, but we could add extra tracking here
    }

    /**
     * Get notification history
     */
    async getNotificationHistory(limit: number = 20): Promise<Array<{
        id: number;
        type: string;
        title: string;
        message: string;
        triggerDate: string;
        isRead: boolean;
    }>> {
        try {
            const result = await DatabaseService.executeSql(
                `SELECT * FROM notifications_log 
         ORDER BY trigger_date DESC 
         LIMIT ?`,
                [limit]
            );

            const notifications = [];
            for (let i = 0; i < result.rows.length; i++) {
                const row = result.rows.item(i);
                notifications.push({
                    id: row.id,
                    type: row.type,
                    title: row.title,
                    message: row.message,
                    triggerDate: row.trigger_date,
                    isRead: Boolean(row.is_read),
                });
            }
            return notifications;
        } catch {
            return [];
        }
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId: number): Promise<void> {
        await DatabaseService.executeSql(
            'UPDATE notifications_log SET is_read = 1 WHERE id = ?',
            [notificationId]
        );
    }

    /**
     * Clear old notifications (older than 30 days)
     */
    async clearOldNotifications(): Promise<void> {
        await DatabaseService.executeSql(
            `DELETE FROM notifications_log 
       WHERE trigger_date < datetime('now', '-30 days')`
        );
    }
}

// Export singleton instance
export default new NotificationService();

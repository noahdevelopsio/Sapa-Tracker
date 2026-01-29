/**
 * Budget Setup Screen
 * Per Design Prompts Screen 6 - Budget Setup/Management
 * 
 * Features:
 * - Total budget display
 * - Category allocation sliders/inputs
 * - Save budget for current month
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { COLORS, CATEGORIES, CATEGORY_LIST } from '@/utils/constants';
import { formatCurrency, parseCurrency, formatMonthYear } from '@/utils/formatters';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { setBudget } from '@/store/slices/budgetSlice';
import BudgetService from '@/services/BudgetService';
import { ExpenseCategory } from '@/types';

interface BudgetSetupScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'BudgetSetup'>;
}

const BudgetSetupScreen: React.FC<BudgetSetupScreenProps> = ({ navigation }) => {
    const dispatch = useAppDispatch();
    const { profile } = useAppSelector((state) => state.user);
    const { categoryBudgets: currentBudgets } = useAppSelector((state) => state.budget);

    const [budgets, setBudgets] = useState<Record<ExpenseCategory, number>>(
        { ...currentBudgets }
    );
    const [loading, setLoading] = useState(false);

    const totalBudget = Object.values(budgets).reduce((sum, val) => sum + (val || 0), 0);
    const income = profile?.monthlyIncome || 0;
    const remaining = income - totalBudget;

    const handleBudgetChange = (category: ExpenseCategory, value: string) => {
        const amount = parseCurrency(value);
        setBudgets((prev) => ({
            ...prev,
            [category]: amount,
        }));
    };

    const handleSave = async () => {
        if (totalBudget > income) {
            Alert.alert(
                'Budget Too High!',
                `Your budget (${formatCurrency(totalBudget)}) exceeds your income (${formatCurrency(income)})`,
                [{ text: 'OK' }]
            );
            return;
        }

        setLoading(true);

        try {
            const month = new Date().toISOString().slice(0, 7);
            await BudgetService.saveBudget(month, income, budgets);

            dispatch(setBudget({
                totalBudget: income,
                categoryBudgets: budgets,
            }));

            Alert.alert('Budget Updated! ✓', 'Your budget allocations have been saved', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            console.error('Failed to save budget:', error);
            Alert.alert('Error', "We couldn't save your budget. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getPercentage = (amount: number): number => {
        if (income <= 0) return 0;
        return Math.round((amount / income) * 100);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Budget Setup</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <Text style={styles.monthLabel}>{formatMonthYear(new Date())}</Text>
                    <View style={styles.summaryRow}>
                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Income</Text>
                            <Text style={styles.summaryValue}>{formatCurrency(income)}</Text>
                        </View>
                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Allocated</Text>
                            <Text style={[styles.summaryValue, totalBudget > income && styles.overBudget]}>
                                {formatCurrency(totalBudget)}
                            </Text>
                        </View>
                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Unallocated</Text>
                            <Text style={[styles.summaryValue, remaining < 0 && styles.overBudget]}>
                                {formatCurrency(remaining)}
                            </Text>
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressBar}>
                        <View
                            style={[
                                styles.progressFill,
                                { width: `${Math.min(100, getPercentage(totalBudget))}%` },
                                totalBudget > income && styles.progressOverflow,
                            ]}
                        />
                    </View>
                </View>

                {/* Category Budgets */}
                <Text style={styles.sectionTitle}>Category Allocations</Text>

                {CATEGORY_LIST.map((cat) => (
                    <View key={cat.id} style={styles.categoryCard}>
                        <View style={styles.categoryHeader}>
                            <MaterialIcons name={cat.icon as any} size={24} color={COLORS.primary} style={{ marginRight: 12 }} />
                            <Text style={styles.categoryName}>{cat.label}</Text>
                            <Text style={styles.categoryPercent}>
                                {getPercentage(budgets[cat.id] || 0)}%
                            </Text>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.currencySymbol}>₦</Text>
                            <TextInput
                                style={styles.budgetInput}
                                value={budgets[cat.id]?.toString() || ''}
                                onChangeText={(value) => handleBudgetChange(cat.id, value)}
                                placeholder="0"
                                placeholderTextColor={COLORS.textSecondary}
                                keyboardType="numeric"
                            />
                        </View>

                        {/* Mini Progress */}
                        <View style={styles.miniProgress}>
                            <View
                                style={[
                                    styles.miniProgressFill,
                                    { width: `${getPercentage(budgets[cat.id] || 0)}%` }
                                ]}
                            />
                        </View>
                    </View>
                ))}

                {/* Tips */}
                <View style={styles.tipsCard}>
                    <Text style={styles.tipsTitle}>💡 Budget Tips</Text>
                    <Text style={styles.tipsText}>
                        • Aim to save at least 10-20% of your income{'\n'}
                        • Keep transport + food under 40%{'\n'}
                        • Have an emergency fund for unexpected expenses
                    </Text>
                </View>
            </ScrollView>

            {/* Save Button */}
            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                    onPress={handleSave}
                    disabled={loading}
                >
                    <Text style={styles.saveButtonText}>
                        {loading ? 'Saving...' : 'Save Budget'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: COLORS.secondary,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    backButton: {
        padding: 8,
    },
    backText: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    headerTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        textAlign: 'center',
        marginRight: 40,
    },

    // Summary
    summaryCard: {
        backgroundColor: COLORS.secondary,
        borderRadius: 16,
        padding: 20,
        marginVertical: 16,
    },
    monthLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 12,
        textAlign: 'center',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 16,
    },
    summaryItem: {
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    overBudget: {
        color: COLORS.danger,
    },
    progressBar: {
        height: 8,
        backgroundColor: COLORS.border,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    progressOverflow: {
        backgroundColor: COLORS.danger,
    },

    // Section
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
    },

    // Category Card
    categoryCard: {
        backgroundColor: COLORS.secondary,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryEmoji: {
        fontSize: 24,
        marginRight: 12,
    },
    categoryName: {
        flex: 1,
        fontSize: 16,
        color: COLORS.text,
    },
    categoryPercent: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 8,
        paddingHorizontal: 12,
    },
    currencySymbol: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.primary,
        marginRight: 8,
    },
    budgetInput: {
        flex: 1,
        fontSize: 18,
        color: COLORS.text,
        paddingVertical: 10,
    },
    miniProgress: {
        height: 4,
        backgroundColor: COLORS.border,
        borderRadius: 2,
        marginTop: 12,
        overflow: 'hidden',
    },
    miniProgressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },

    // Tips
    tipsCard: {
        backgroundColor: `${COLORS.primary}10`,
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    tipsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 8,
    },
    tipsText: {
        fontSize: 13,
        color: COLORS.text,
        lineHeight: 20,
    },

    // Actions
    actions: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: COLORS.secondary,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonDisabled: {
        backgroundColor: COLORS.border,
    },
    saveButtonText: {
        color: COLORS.secondary,
        fontSize: 18,
        fontWeight: '600',
    },
});

export default BudgetSetupScreen;

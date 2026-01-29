/**
 * Home Screen (Dashboard)
 * Per Design Prompts Screen 3 - Dashboard
 * 
 * Features:
 * - Payday countdown
 * - Sapa Meter (budget usage ring)
 * - Quick stats cards
 * - Category progress with bars
 * - Recent transactions list
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    // SafeAreaView, // Deprecated, use from safe-area-context
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { COLORS, CATEGORIES, SAPA_MESSAGES } from '@/utils/constants';
import { FONTS } from '@/utils/theme';
import { formatCurrency, calculateDaysTillSalary, formatRelativeDate } from '@/utils/formatters';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { setTotals, setCategories, setExpenses } from '@/store/slices/expensesSlice';
import { setSapaLevel, updateSpent } from '@/store/slices/budgetSlice';
import ExpenseService from '@/services/ExpenseService';
import BudgetService from '@/services/BudgetService';
import { SapaLevel, Expense, ExpenseCategory } from '@/types';
import SapaMeter from '@/components/SapaMeter';

const HomeScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const dispatch = useAppDispatch();
    const { profile } = useAppSelector((state) => state.user);
    const { totalBudget, categoryBudgets, spent, sapaLevel } = useAppSelector((state) => state.budget);
    const { currentMonthTotal, todayTotal, items: recentExpenses } = useAppSelector((state) => state.expenses);

    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadDashboardData = useCallback(async () => {
        try {
            // Get monthly and daily totals
            const monthTotal = await ExpenseService.getMonthlyTotal();
            const dayTotal = await ExpenseService.getTodayTotal();
            dispatch(setTotals({ currentMonth: monthTotal, today: dayTotal }));

            // Get category breakdown
            const categories = await ExpenseService.getAllCategoryTotals();
            dispatch(updateSpent(categories));

            // Calculate Sapa level
            const level = await BudgetService.calculateSapaLevel();
            dispatch(setSapaLevel(level));

            // Get recent expenses
            const recent = await ExpenseService.getExpensesPaginated(0, 5);
            dispatch(setExpenses(recent));

            setLoading(false);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
            setLoading(false);
        }
    }, [dispatch]);

    useFocusEffect(
        useCallback(() => {
            loadDashboardData();
        }, [loadDashboardData])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadDashboardData();
        setRefreshing(false);
    };

    const daysTillSalary = profile?.paydayDate ? calculateDaysTillSalary(profile.paydayDate) : 0;
    const remaining = totalBudget - currentMonthTotal;
    const spentPercentage = totalBudget > 0 ? Math.round((currentMonthTotal / totalBudget) * 100) : 0;
    const sapaMessage = SAPA_MESSAGES[sapaLevel];

    const getSapaColor = (level: SapaLevel): string => {
        switch (level) {
            case 'green': return COLORS.primary;
            case 'yellow': return COLORS.warning;
            case 'red': return COLORS.danger;
            case 'choke': return '#8B0000';
            default: return COLORS.primary;
        }
    };

    const getCategoryPercentage = (category: string, budget: number) => {
        if (budget === 0) return 0;
        const categorySpend = spent[category as ExpenseCategory] || 0;
        return Math.min(Math.round((categorySpend / budget) * 100), 100);
    };

    const getProgressColor = (category: string) => {
        switch (category) {
            case 'transport': return '#F97316';
            case 'food': return '#3B82F6';
            case 'data': return '#EF4444';
            case 'bills': return '#A855F7';
            case 'entertainment': return '#EC4899';
            case 'shopping': return '#14B8A6';
            default: return COLORS.primary;
        }
    };

    const getCategoryBgColor = (category: string) => {
        switch (category) {
            case 'transport': return '#FFEDD5';
            case 'food': return '#DBEAFE';
            case 'data': return '#FEE2E2';
            case 'bills': return '#F3E8FF';
            case 'entertainment': return '#FCE7F3';
            case 'shopping': return '#CCFBF1';
            default: return COLORS.secondary;
        }
    };

    const getCategoryIconColor = (category: string) => {
        switch (category) {
            case 'transport': return '#EA580C';
            case 'food': return '#2563EB';
            case 'data': return '#DC2626';
            case 'bills': return '#9333EA';
            case 'entertainment': return '#DB2777';
            case 'shopping': return '#0D9488';
            default: return COLORS.primary;
        }
    };

    const getCategoryIcon = (cat: string) => {
        const category = CATEGORIES[cat as ExpenseCategory];
        return category?.icon || 'help-circle';
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.appTitle}>Sapa Tracker</Text>
                        <Text style={styles.greetingText}>Good Afternoon, Buddy 👋</Text>
                    </View>
                    <TouchableOpacity style={styles.notificationButton}>
                        <MaterialIcons name="notifications-none" size={24} color={COLORS.text} />
                        <View style={styles.notificationBadge} />
                    </TouchableOpacity>
                </View>

                {/* Countdown Card */}
                <View style={styles.countdownCard}>
                    <View style={styles.blob1} />
                    <View style={styles.blob2} />

                    <View style={styles.countdownContent}>
                        <View style={styles.countdownHeader}>
                            <View>
                                <Text style={styles.countdownLabel}>COUNTDOWN</Text>
                                <Text style={styles.countdownNumber}>{daysTillSalary} Days</Text>
                                <Text style={styles.countdownSubtext}>Till Salary lands 🚀</Text>
                            </View>
                            <View style={styles.countdownIconContainer}>
                                <MaterialIcons name="calendar-today" size={24} color={COLORS.white} />
                            </View>
                        </View>

                        <View style={styles.nextSalaryBadge}>
                            <MaterialIcons name="attach-money" size={14} color="rgba(255,255,255,0.8)" />
                            <Text style={styles.nextSalaryText}>
                                Next salary: {formatRelativeDate(profile?.paydayDate ? new Date(new Date().setDate(profile.paydayDate)) : new Date()).split(',')[0]}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Sapa Meter */}
                <View style={styles.sapaMeterCard}>
                    <SapaMeter percentage={spentPercentage} size={180}>
                        <View style={{ alignItems: 'center' }}>
                            <Text style={styles.meterLabel}>SPENT</Text>
                            <Text style={styles.spentAmount}>{formatCurrency(currentMonthTotal)}</Text>
                            <View style={styles.meterBadge}>
                                <Text style={styles.meterBadgeText}>{spentPercentage}% used</Text>
                            </View>
                        </View>
                    </SapaMeter>

                    <View style={styles.meterFooter}>
                        <View style={styles.sapaIndicator}>
                            <View style={[styles.statusDot, { backgroundColor: getSapaColor(sapaLevel) }]} />
                            <Text style={styles.sapaStatus}>Sapa Level: {sapaMessage.title.split(' ')[0] + '...'} {sapaMessage.emoji}</Text>
                        </View>
                        <Text style={styles.remainingText}>
                            {formatCurrency(remaining)} left for the next {daysTillSalary} days
                        </Text>
                    </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>TODAY</Text>
                        <Text style={styles.statValue}>{formatCurrency(todayTotal)}</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>THIS MONTH</Text>
                        <Text style={styles.statValue}>{formatCurrency(currentMonthTotal)}</Text>
                    </View>
                    <View style={[styles.statCard, styles.balanceCard]}>
                        <Text style={[styles.statLabel, styles.balanceLabel]}>BALANCE</Text>
                        <Text style={[styles.statValue, styles.balanceValue]}>
                            {formatCurrency(remaining)}
                        </Text>
                    </View>
                </View>

                {/* Category Progress */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Categories</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('BudgetSetup' as any)}>
                            <Text style={styles.seeAllLink}>View Budget</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.categoryGrid}>
                        {(Object.keys(CATEGORIES) as ExpenseCategory[]).slice(0, 6).map((cat) => {
                            const budget = categoryBudgets[cat] || 0;
                            // if (budget === 0) return null; // Show even if 0 for demo? Design shows all.

                            const spend = spent[cat] || 0;
                            const percentage = getCategoryPercentage(cat, budget || 1); // Avoid div by 0
                            const category = CATEGORIES[cat];
                            const uiColor = getProgressColor(cat);
                            const bgColor = getCategoryBgColor(cat);
                            const iconColor = getCategoryIconColor(cat);

                            return (
                                <View key={cat} style={styles.categoryCard}>
                                    <View style={styles.categoryHeader}>
                                        <View style={[styles.catIconBox, { backgroundColor: bgColor }]}>
                                            <MaterialIcons name={category.icon as any} size={20} color={iconColor} />
                                        </View>
                                        <Text style={styles.catPercentage}>{percentage}%</Text>
                                    </View>

                                    <View style={styles.catInfo}>
                                        <Text style={styles.categoryName}>{category.label.split(' ')[0]}</Text>
                                        <Text style={styles.catBudgetLines}>
                                            {formatCurrency(spend)} / {formatCurrency(budget)}
                                        </Text>
                                        <View style={styles.progressBarBg}>
                                            <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: uiColor }]} />
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Recent Transactions */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Transactions</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Expenses' as any)}>
                            <Text style={styles.seeAllLink}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {recentExpenses.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="description" size={48} color={COLORS.textSecondary} style={{ marginBottom: 12 }} />
                            <Text style={styles.emptyText}>No transactions yet</Text>
                            <Text style={styles.emptySubtext}>Tap + to add your first expense</Text>
                        </View>
                    ) : (
                        recentExpenses.slice(0, 3).map((expense: Expense) => (
                            <View key={expense.id} style={styles.transactionItem}>
                                <View style={styles.trxIconContainer}>
                                    <View style={styles.trxIconCircle}>
                                        <MaterialIcons
                                            name={CATEGORIES[expense.category]?.icon as any || 'help'}
                                            size={20}
                                            color={COLORS.textSecondary}
                                        />
                                    </View>
                                    <View>
                                        <Text style={styles.transactionCategory}>
                                            {expense.note || CATEGORIES[expense.category]?.label}
                                        </Text>
                                        <Text style={styles.transactionNote}>
                                            {formatRelativeDate(expense.date)}
                                        </Text>
                                    </View>
                                </View>
                                <Text style={styles.transactionAmount}>
                                    -{formatCurrency(expense.amount)}
                                </Text>
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddExpense')}
            >
                <MaterialIcons name="add" size={32} color={COLORS.white} />
                <Text style={styles.fabLabel}>Add Expense</Text>
            </TouchableOpacity>
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f8f7', // background-light from code.html
    },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 48,
        paddingBottom: 8,
    },
    appTitle: {
        fontSize: 20,
        // fontWeight: '800', // Removed to fix Android font loading
        color: '#0F172A', // slate-900
        fontFamily: FONTS.extraBold,
        letterSpacing: -0.5,
    },
    greetingText: {
        fontSize: 12,
        color: '#64748B', // slate-500
        fontFamily: FONTS.semiBold, // Was Medium
        marginTop: 2,
    },
    notificationButton: {
        padding: 8,
        backgroundColor: COLORS.white,
        borderRadius: 20,
    },
    notificationBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.danger,
        borderWidth: 1,
        borderColor: COLORS.white,
    },

    // Countdown
    countdownCard: {
        backgroundColor: COLORS.primary,
        marginHorizontal: 20,
        marginVertical: 12,
        padding: 20,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
        minHeight: 140,
    },
    blob1: {
        position: 'absolute',
        top: -30,
        right: -30,
        width: 128,
        height: 128,
        borderRadius: 64,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        // Blur not supported natively without library, transparency mimics it roughly
    },
    blob2: {
        position: 'absolute',
        bottom: -30,
        left: -30,
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    countdownContent: {
        zIndex: 10,
        flex: 1,
        justifyContent: 'space-between',
    },
    countdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    countdownLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontFamily: FONTS.semiBold, // Was Medium
        marginBottom: 4,
    },
    countdownNumber: {
        fontSize: 32, // text-2xl is usually 24px, 32px is nicer
        color: COLORS.white,
        fontFamily: FONTS.extraBold,
        lineHeight: 32,
    },
    countdownSubtext: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        fontFamily: FONTS.semiBold, // Was Medium
    },
    countdownIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    nextSalaryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 16,
        gap: 6,
    },
    nextSalaryText: {
        color: COLORS.white,
        fontSize: 12,
        fontFamily: FONTS.semiBold,
    },

    // Sapa Meter
    sapaMeterCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 20,
        marginVertical: 8,
        padding: 24,
        borderRadius: 16, // rounded-2xl
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10, // shadow-card
        elevation: 2,
    },
    meterLabel: {
        fontSize: 12,
        color: COLORS.textSecondary, // slate-400
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
        fontFamily: FONTS.semiBold, // Was Medium
    },
    spentAmount: {
        fontSize: 32, // text-2xl actually 24px in tailwind but looks bigger in mock
        color: COLORS.text, // slate-900
        fontFamily: FONTS.extraBold,
        letterSpacing: -1,
    },
    meterBadge: {
        backgroundColor: 'rgba(0, 133, 82, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        marginTop: 4,
    },
    meterBadgeText: {
        color: COLORS.primary,
        fontSize: 14,
        fontWeight: '500',
        fontFamily: FONTS.semiBold, // Was Medium
    },
    meterFooter: {
        alignItems: 'center',
        marginTop: 20,
        gap: 6,
    },
    sapaIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    sapaStatus: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text, // slate-700
        fontFamily: FONTS.bold,
    },
    remainingText: {
        fontSize: 12,
        color: COLORS.textSecondary, // slate-500
        fontFamily: FONTS.medium, // Was Medium is fine, keep it
    },

    // Stats
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginVertical: 8,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        padding: 12,
        borderRadius: 12, // rounded-xl
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    balanceCard: {
        backgroundColor: '#E8F5E9', // Explicit light green matches bg-primary/10 (assuming primary #008552)
        borderWidth: 1,
        borderColor: 'rgba(0, 133, 82, 0.2)',
    },
    statLabel: {
        fontSize: 10, // text-[10px]
        color: COLORS.textSecondary, // slate-400
        textTransform: 'uppercase',
        fontWeight: '600',
        marginBottom: 4,
        fontFamily: FONTS.bold, // Was SemiBold
    },
    balanceLabel: {
        color: COLORS.primary, // text-primary-dark
    },
    statValue: {
        fontSize: 14, // text-sm
        fontWeight: 'bold',
        color: COLORS.text, // slate-900
        fontFamily: FONTS.extraBold, // Was Bold
    },
    balanceValue: {
        color: COLORS.primary,
    },

    // Sections
    section: {
        marginHorizontal: 20,
        marginVertical: 12,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18, // text-lg
        fontWeight: 'bold',
        color: COLORS.text, // slate-900
        fontFamily: FONTS.extraBold, // Was Bold
    },
    seeAllLink: {
        color: COLORS.primary,
        fontSize: 12, // text-xs
        fontWeight: '600',
        fontFamily: FONTS.bold, // Was SemiBold
    },

    // Categories
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    categoryCard: {
        width: '48%', // grid-cols-2 gap-3
        backgroundColor: COLORS.white,
        padding: 16,
        borderRadius: 12, // rounded-xl
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
        marginBottom: 12,
    },
    categoryHeader: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    catIconBox: {
        padding: 8,
        borderRadius: 8,
    },
    catPercentage: {
        fontSize: 12, // text-xs
        fontWeight: 'bold',
        color: COLORS.textSecondary, // slate-400
        fontFamily: FONTS.bold,
    },
    catInfo: {
        width: '100%',
    },
    categoryName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 4,
        fontFamily: FONTS.bold,
    },
    catBudgetLines: {
        fontSize: 12, // text-xs
        color: COLORS.textSecondary, // slate-500
        marginBottom: 8,
        fontFamily: FONTS.semiBold, // Was Medium
    },
    progressBarBg: {
        height: 6, // h-1.5
        backgroundColor: '#F1F5F9', // slate-100
        borderRadius: 3, // rounded-full
        width: '100%',
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3,
    },

    // Transactions
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: 12, // p-3
        borderRadius: 12, // rounded-xl
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    trxIconContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    trxIconCircle: {
        width: 40, // h-10 w-10
        height: 40,
        borderRadius: 20, // rounded-full
        backgroundColor: '#F1F5F9', // bg-slate-100
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionInfo: {
        justifyContent: 'center',
    },
    transactionCategory: {
        fontSize: 14, // text-sm
        fontWeight: 'bold',
        color: COLORS.text, // slate-900
        fontFamily: FONTS.bold,
    },
    transactionNote: {
        fontSize: 12, // text-xs
        color: COLORS.textSecondary, // slate-500
        marginTop: 2, // mt-1
        fontFamily: FONTS.semiBold, // Was Medium
    },
    transactionAmount: {
        fontSize: 14, // text-sm
        fontWeight: 'bold',
        color: COLORS.text, // slate-900 (design shows black unless negative/income)
        fontFamily: FONTS.extraBold, // Was Bold
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        padding: 32,
        backgroundColor: '#F8FAFC', // slate-50
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0', // slate-200
        marginTop: 8,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
        fontFamily: FONTS.semiBold, // Was Medium
    },
    emptySubtext: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 4,
        fontFamily: FONTS.semiBold, // Was Medium
    },

    // FAB
    fab: {
        position: 'absolute',
        bottom: 100, // Above the 80px navbar
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        height: 56, // h-14 (56px)
        borderRadius: 28, // rounded-full
        backgroundColor: COLORS.primary,
        elevation: 6,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    fabLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.white,
        fontFamily: FONTS.bold,
    },
    fabText: {
        fontSize: 24, // Fallback
        color: COLORS.white,
    },
});

export default HomeScreen;

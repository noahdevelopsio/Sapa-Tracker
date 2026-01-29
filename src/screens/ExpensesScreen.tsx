/**
 * Expenses Screen - Transaction History
 * Per Design Prompts Screen 5 - Transaction History
 * 
 * Features:
 * - Monthly summary header
 * - Transaction list grouped by date
 * - Filter by category
 * - Search functionality
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    // SafeAreaView,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, CATEGORIES, CATEGORY_LIST } from '@/utils/constants';
import { FONTS } from '@/utils/theme';
import { formatCurrency, formatRelativeDate, formatMonthYear } from '@/utils/formatters';
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux';
import { setExpenses, setTotals, setCategories, setFilters } from '@/store/slices/expensesSlice';
import ExpenseService from '@/services/ExpenseService';
import { Expense, ExpenseCategory } from '@/types';

const ExpensesScreen: React.FC = () => {
    const dispatch = useAppDispatch();
    const { items, currentMonthTotal, filters } = useAppSelector((state) => state.expenses);

    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');

    const loadExpenses = useCallback(async () => {
        try {
            const expenses = await ExpenseService.getCurrentMonthExpenses();
            const monthTotal = await ExpenseService.getMonthlyTotal();
            const todayTotal = await ExpenseService.getTodayTotal();

            dispatch(setExpenses(expenses));
            dispatch(setTotals({ currentMonth: monthTotal, today: todayTotal }));
        } catch (error) {
            console.error('Failed to load expenses:', error);
        }
    }, [dispatch]);

    useFocusEffect(
        useCallback(() => {
            loadExpenses();
        }, [loadExpenses])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadExpenses();
        setRefreshing(false);
    };

    // Filter expenses
    const filteredExpenses = items.filter((expense) => {
        const matchesCategory = selectedCategory === 'all' || expense.category === selectedCategory;
        const matchesSearch = !searchQuery ||
            expense.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            expense.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const renderExpenseItem = ({ item }: { item: Expense }) => (
        <TouchableOpacity style={styles.transactionItem}>
            <MaterialIcons
                name={CATEGORIES[item.category]?.icon as any || 'help-outline'}
                size={24}
                color={COLORS.primary}
                style={{ marginRight: 12 }}
            />
            <View style={styles.transactionInfo}>
                <Text style={styles.transactionCategory}>
                    {CATEGORIES[item.category]?.label || item.category}
                </Text>
                <Text style={styles.transactionNote}>
                    {item.note || formatRelativeDate(item.date)}
                </Text>
            </View>
            <Text style={styles.transactionAmount}>
                -{formatCurrency(item.amount)}
            </Text>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <MaterialIcons name="description" size={64} color={COLORS.textSecondary} style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Transactions Yet</Text>
            <Text style={styles.emptySubtext}>
                {searchQuery
                    ? `No results for "${searchQuery}"`
                    : 'Start tracking your spending'}
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Expenses</Text>
                <Text style={styles.headerSubtitle}>{formatMonthYear(new Date())}</Text>
            </View>

            {/* Monthly Total */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>This Month</Text>
                <Text style={styles.summaryAmount}>{formatCurrency(currentMonthTotal)}</Text>
                <Text style={styles.transactionCount}>{items.length} transactions</Text>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="🔍 Search transactions..."
                    placeholderTextColor={COLORS.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Category Filter */}
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={[{ id: 'all', icon: 'list', label: 'All' }, ...CATEGORY_LIST]}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.filterList}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            selectedCategory === item.id && styles.filterChipActive,
                        ]}
                        onPress={() => setSelectedCategory(item.id as ExpenseCategory | 'all')}
                    >
                        <MaterialIcons
                            name={item.icon as any}
                            size={16}
                            color={selectedCategory === item.id ? COLORS.secondary : COLORS.text}
                        />
                        <Text
                            style={[
                                styles.filterText,
                                selectedCategory === item.id && styles.filterTextActive,
                            ]}
                        >
                            {item.id === 'all' ? 'All' : item.id}
                        </Text>
                    </TouchableOpacity>
                )}
            />

            {/* Transactions List */}
            <FlatList
                data={filteredExpenses}
                renderItem={renderExpenseItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
    },

    // Header
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        fontFamily: FONTS.bold,
    },
    headerSubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
        fontFamily: FONTS.semiBold, // Was Medium
    },

    // Summary
    summaryCard: {
        backgroundColor: COLORS.secondary,
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        marginVertical: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    summaryLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontFamily: FONTS.semiBold, // Was Medium
    },
    summaryAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.danger,
        marginVertical: 4,
        fontFamily: FONTS.extraBold, // Was Bold
    },
    transactionCount: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontFamily: FONTS.medium, // Was Regular
    },

    // Search
    searchContainer: {
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    searchInput: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: COLORS.text,
        fontFamily: FONTS.medium, // Was Regular
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },

    // Filters
    filterList: {
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 8,
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        gap: 6,
        borderWidth: 1,
        borderColor: COLORS.secondary,
    },
    filterChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterText: {
        fontSize: 14,
        color: COLORS.text,
        textTransform: 'capitalize',
        fontFamily: FONTS.semiBold, // Was Medium
    },
    filterTextActive: {
        color: COLORS.white,
        fontWeight: '600',
        fontFamily: FONTS.bold, // Was SemiBold
    },

    // List
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    // Transaction Item
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    transactionInfo: {
        flex: 1,
    },
    transactionCategory: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
        fontFamily: FONTS.bold, // Was SemiBold
    },
    transactionNote: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
        fontFamily: FONTS.medium, // Was Regular
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.danger,
        fontFamily: FONTS.extraBold, // Was Bold
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        padding: 48,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
        fontFamily: FONTS.bold, // Was SemiBold
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        fontFamily: FONTS.medium, // Was Regular
    },
});

export default ExpensesScreen;

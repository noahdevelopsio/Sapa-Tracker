/**
 * Debts Screen
 * Per Design Prompts Screen 7 - Debt Tracker
 * 
 * Features:
 * - Segmented tabs: "I Borrow" / "Dem Owe Me"
 * - Debt list with contact, amount, status
 * - Total borrowed/owed display
 * - FAB to add new debt
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '@/utils/constants';
import { formatCurrency, formatRelativeDate } from '@/utils/formatters';
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux';
import { setDebts } from '@/store/slices/debtsSlice';
import DebtService from '@/services/DebtService';
import { Debt, DebtType } from '@/types';

const DebtsScreen: React.FC = () => {
    const dispatch = useAppDispatch();
    const { iBorrow, demOweMe, totalBorrowed, totalOwed } = useAppSelector((state) => state.debts);

    const [activeTab, setActiveTab] = useState<DebtType>('i_borrow');
    const [refreshing, setRefreshing] = useState(false);

    const loadDebts = useCallback(async () => {
        try {
            const debts = await DebtService.getActiveDebts();
            dispatch(setDebts(debts));
        } catch (error) {
            console.error('Failed to load debts:', error);
        }
    }, [dispatch]);

    useFocusEffect(
        useCallback(() => {
            loadDebts();
        }, [loadDebts])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadDebts();
        setRefreshing(false);
    };

    const currentDebts = activeTab === 'i_borrow' ? iBorrow : demOweMe;
    const currentTotal = activeTab === 'i_borrow' ? totalBorrowed : totalOwed;

    const getStatusColor = (status: string): string => {
        switch (status) {
            case 'paid': return COLORS.primary;
            case 'partial': return COLORS.warning;
            default: return COLORS.danger;
        }
    };

    const renderDebtItem = ({ item }: { item: Debt }) => {
        const remaining = item.amount - item.amount_paid;
        const progressPercent = (item.amount_paid / item.amount) * 100;

        return (
            <TouchableOpacity style={styles.debtCard}>
                {/* Contact Avatar */}
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {item.contact_name.charAt(0).toUpperCase()}
                    </Text>
                </View>

                {/* Debt Info */}
                <View style={styles.debtInfo}>
                    <Text style={styles.contactName}>{item.contact_name}</Text>
                    <Text style={styles.debtReason}>
                        {item.reason || (activeTab === 'i_borrow' ? 'Borrowed money' : 'Lent money')}
                    </Text>
                    {item.due_date && (
                        <Text style={styles.dueDate}>
                            Due: {formatRelativeDate(item.due_date)}
                        </Text>
                    )}

                    {/* Progress Bar */}
                    {item.amount_paid > 0 && (
                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
                            </View>
                            <Text style={styles.progressText}>
                                {Math.round(progressPercent)}% paid
                            </Text>
                        </View>
                    )}
                </View>

                {/* Amount */}
                <View style={styles.amountContainer}>
                    <Text style={styles.amountValue}>{formatCurrency(remaining)}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                            {item.status}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>
                {activeTab === 'i_borrow' ? '💪' : '🎉'}
            </Text>
            <Text style={styles.emptyTitle}>
                {activeTab === 'i_borrow' ? "You're Not Owing Anyone!" : 'Nobody Owes You!'}
            </Text>
            <Text style={styles.emptySubtext}>
                {activeTab === 'i_borrow'
                    ? "Great job managing your finances"
                    : "Or you're just very generous"}
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Debt Tracker</Text>
            </View>

            {/* Segmented Control */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'i_borrow' && styles.tabActive]}
                    onPress={() => setActiveTab('i_borrow')}
                >
                    <Text style={styles.tabEmoji}>😅</Text>
                    <Text style={[styles.tabText, activeTab === 'i_borrow' && styles.tabTextActive]}>
                        I Borrow
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'dem_owe_me' && styles.tabActive]}
                    onPress={() => setActiveTab('dem_owe_me')}
                >
                    <Text style={styles.tabEmoji}>😤</Text>
                    <Text style={[styles.tabText, activeTab === 'dem_owe_me' && styles.tabTextActive]}>
                        Dem Owe Me
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Total Summary */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>
                    {activeTab === 'i_borrow' ? 'Total You Owe' : 'Total Owed to You'}
                </Text>
                <Text style={[styles.summaryAmount, activeTab === 'i_borrow' && styles.summaryNegative]}>
                    {formatCurrency(currentTotal)}
                </Text>
            </View>

            {/* Debts List */}
            <FlatList
                data={currentDebts}
                renderItem={renderDebtItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            />

            {/* FAB */}
            <TouchableOpacity style={styles.fab}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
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
    },

    // Tabs
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        backgroundColor: COLORS.secondary,
        borderRadius: 12,
        padding: 4,
        marginVertical: 12,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
    },
    tabActive: {
        backgroundColor: COLORS.primary,
    },
    tabEmoji: {
        fontSize: 18,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },
    tabTextActive: {
        color: COLORS.secondary,
    },

    // Summary
    summaryCard: {
        backgroundColor: COLORS.secondary,
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    summaryLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    summaryAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    summaryNegative: {
        color: COLORS.danger,
    },

    // List
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    // Debt Card
    debtCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.secondary,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    debtInfo: {
        flex: 1,
    },
    contactName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    debtReason: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    dueDate: {
        fontSize: 12,
        color: COLORS.warning,
        marginTop: 4,
    },
    progressContainer: {
        marginTop: 8,
    },
    progressBar: {
        height: 4,
        backgroundColor: COLORS.border,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    progressText: {
        fontSize: 10,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    amountValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginTop: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        padding: 48,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },

    // FAB
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
    },
    fabText: {
        fontSize: 28,
        color: COLORS.secondary,
        fontWeight: '300',
    },
});

export default DebtsScreen;

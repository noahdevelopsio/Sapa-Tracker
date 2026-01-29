/**
 * Add Expense Screen
 * Per Design Prompts Screen 4 - Add Expense
 * 
 * Quick expense entry form with:
 * - Amount input with ₦ prefix
 * - Category grid selection
 * - Optional note
 * - Date picker
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { COLORS, CATEGORIES, CATEGORY_LIST } from '@/utils/constants';
import { formatCurrency, parseCurrency, formatDate } from '@/utils/formatters';
import { useAppDispatch } from '@/hooks/useRedux';
import { addExpense as addExpenseToStore } from '@/store/slices/expensesSlice';
import ExpenseService from '@/services/ExpenseService';
import BudgetService from '@/services/BudgetService';
import { ExpenseCategory, NewExpense, Expense } from '@/types';

interface AddExpenseScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'AddExpense'>;
}

const AddExpenseScreen: React.FC<AddExpenseScreenProps> = ({ navigation }) => {
    const dispatch = useAppDispatch();

    const [amount, setAmount] = useState<number>(0);
    const [amountInput, setAmountInput] = useState('');
    const [category, setCategory] = useState<ExpenseCategory | null>(null);
    const [note, setNote] = useState('');
    const [date, setDate] = useState(new Date());
    const [isRecurring, setIsRecurring] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAmountChange = (text: string) => {
        // Remove non-numeric characters except decimal
        const cleaned = text.replace(/[^0-9.]/g, '');
        setAmountInput(cleaned);
        const parsed = parseFloat(cleaned);
        setAmount(isNaN(parsed) ? 0 : parsed);
    };

    const handleCategorySelect = (cat: ExpenseCategory) => {
        setCategory(cat);
    };

    const handleSave = async () => {
        // Validation
        if (amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter an amount greater than 0');
            return;
        }

        if (!category) {
            Alert.alert('Select Category', 'Please select a category for this expense');
            return;
        }

        setLoading(true);

        try {
            const newExpense: NewExpense = {
                amount,
                category,
                note: note.trim() || undefined,
                date: date.toISOString().split('T')[0],
                isRecurring,
            };

            const savedExpense = await ExpenseService.addExpense(newExpense);
            dispatch(addExpenseToStore(savedExpense));

            // Show success and navigate back
            Alert.alert(
                'Expense Saved! ✓',
                `${formatCurrency(amount)} added to ${CATEGORIES[category].label}`,
                [
                    {
                        text: 'Add Another',
                        onPress: () => {
                            setAmount(0);
                            setAmountInput('');
                            setCategory(null);
                            setNote('');
                        },
                    },
                    {
                        text: 'Done',
                        onPress: () => navigation.goBack(),
                    },
                ]
            );
        } catch (error) {
            console.error('Failed to save expense:', error);
            Alert.alert('Error', "We couldn't save your expense. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (amount > 0 || note.trim()) {
            Alert.alert(
                'Discard Changes?',
                'You have unsaved changes. Are you sure you want to discard them?',
                [
                    { text: 'Keep Editing', style: 'cancel' },
                    { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
                ]
            );
        } else {
            navigation.goBack();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
                        <Text style={styles.headerButtonText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Add Expense</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
                        <Text style={styles.headerButtonText}>✕</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Amount Input */}
                    <View style={styles.amountSection}>
                        <Text style={styles.sectionLabel}>How much?</Text>
                        <View style={styles.amountInputContainer}>
                            <Text style={styles.currencySymbol}>₦</Text>
                            <TextInput
                                style={styles.amountInput}
                                value={amountInput}
                                onChangeText={handleAmountChange}
                                placeholder="0"
                                placeholderTextColor={COLORS.border}
                                keyboardType="numeric"
                                autoFocus
                            />
                        </View>
                    </View>

                    {/* Category Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Category</Text>
                        <View style={styles.categoryGrid}>
                            {CATEGORY_LIST.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.categoryButton,
                                        category === cat.id && styles.categoryButtonActive,
                                    ]}
                                    onPress={() => handleCategorySelect(cat.id)}
                                >
                                    <MaterialIcons
                                        name={cat.icon as any}
                                        size={24}
                                        color={category === cat.id ? COLORS.primary : COLORS.text}
                                        style={{ marginBottom: 4 }}
                                    />
                                    <Text
                                        style={[
                                            styles.categoryText,
                                            category === cat.id && styles.categoryTextActive,
                                        ]}
                                    >
                                        {cat.id}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Note Input */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Note (optional)</Text>
                        <TextInput
                            style={styles.noteInput}
                            value={note}
                            onChangeText={setNote}
                            placeholder="e.g., Uber to work"
                            placeholderTextColor={COLORS.textSecondary}
                            maxLength={50}
                        />
                    </View>

                    {/* Date Display */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Date</Text>
                        <TouchableOpacity style={styles.dateButton}>
                            <Text style={styles.dateText}>📅 Today - {formatDate(date)}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Recurring Toggle */}
                    <TouchableOpacity
                        style={styles.recurringToggle}
                        onPress={() => setIsRecurring(!isRecurring)}
                    >
                        <View style={[styles.checkbox, isRecurring && styles.checkboxActive]}>
                            {isRecurring && <Text style={styles.checkboxMark}>✓</Text>}
                        </View>
                        <Text style={styles.recurringText}>Recurring expense?</Text>
                    </TouchableOpacity>

                    {/* Preview Summary */}
                    {amount > 0 && category && (
                        <View style={styles.preview}>
                            <Text style={styles.previewText}>
                                {formatCurrency(amount)} • {CATEGORIES[category].label} • Today
                            </Text>
                        </View>
                    )}
                </ScrollView>

                {/* Save Button */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            (!amount || !category || loading) && styles.saveButtonDisabled,
                        ]}
                        onPress={handleSave}
                        disabled={!amount || !category || loading}
                    >
                        <Text style={styles.saveButtonText}>
                            {loading ? 'Saving...' : 'Save Expense'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelLink} onPress={handleClose}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.secondary,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 20,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerButton: {
        padding: 8,
        width: 44,
        alignItems: 'center',
    },
    headerButtonText: {
        fontSize: 20,
        color: COLORS.textSecondary,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },

    // Amount
    amountSection: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    sectionLabel: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    amountInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    currencySymbol: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    amountInput: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.text,
        minWidth: 100,
        textAlign: 'center',
    },

    // Sections
    section: {
        marginBottom: 24,
    },

    // Categories
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    categoryButton: {
        width: '30%',
        paddingVertical: 16,
        paddingHorizontal: 8,
        borderRadius: 12,
        backgroundColor: COLORS.backgroundLight,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    categoryButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}10`,
    },
    categoryEmoji: {
        fontSize: 24,
        marginBottom: 4,
    },
    categoryText: {
        fontSize: 12,
        color: COLORS.text,
        textTransform: 'capitalize',
        textAlign: 'center',
    },
    categoryTextActive: {
        color: COLORS.primary,
        fontWeight: '600',
    },

    // Note
    noteInput: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },

    // Date
    dateButton: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    dateText: {
        fontSize: 16,
        color: COLORS.text,
    },

    // Recurring
    recurringToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: COLORS.border,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    checkboxMark: {
        color: COLORS.secondary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    recurringText: {
        fontSize: 16,
        color: COLORS.text,
    },

    // Preview
    preview: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    previewText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },

    // Actions
    actions: {
        paddingHorizontal: 24,
        paddingVertical: 16,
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
    cancelLink: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
});

export default AddExpenseScreen;

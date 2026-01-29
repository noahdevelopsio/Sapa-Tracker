/**
 * Add Debt Screen
 * Per Design Prompts Screen 8 - Add Debt
 * 
 * Form for adding "I Borrow" or "Dem Owe Me" debts
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { COLORS } from '@/utils/constants';
import { formatCurrency, parseCurrency, formatDate } from '@/utils/formatters';
import { useAppDispatch } from '@/hooks/useRedux';
import { addDebt as addDebtToStore } from '@/store/slices/debtsSlice';
import DebtService from '@/services/DebtService';
import { DebtType, NewDebt } from '@/types';

interface AddDebtScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'AddDebt'>;
}

const AddDebtScreen: React.FC<AddDebtScreenProps> = ({ navigation }) => {
    const dispatch = useAppDispatch();

    const [debtType, setDebtType] = useState<DebtType>('i_borrow');
    const [contactName, setContactName] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [amount, setAmount] = useState(0);
    const [amountInput, setAmountInput] = useState('');
    const [reason, setReason] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [reminderEnabled, setReminderEnabled] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleAmountChange = (text: string) => {
        const cleaned = text.replace(/[^0-9.]/g, '');
        setAmountInput(cleaned);
        const parsed = parseFloat(cleaned);
        setAmount(isNaN(parsed) ? 0 : parsed);
    };

    const handleSave = async () => {
        // Validation
        if (!contactName.trim()) {
            Alert.alert('Missing Name', 'Please enter the person\'s name');
            return;
        }

        if (amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter an amount greater than 0');
            return;
        }

        setLoading(true);

        try {
            const newDebt: NewDebt = {
                type: debtType,
                contactName: contactName.trim(),
                contactPhone: contactPhone.trim() || undefined,
                amount,
                reason: reason.trim() || undefined,
                dateBorrowed: new Date().toISOString().split('T')[0],
                dueDate: dueDate || undefined,
                reminderEnabled,
            };

            const savedDebt = await DebtService.addDebt(newDebt);
            dispatch(addDebtToStore(savedDebt));

            const typeLabel = debtType === 'i_borrow' ? 'borrowed from' : 'lent to';
            Alert.alert(
                'Debt Added! ✓',
                `${formatCurrency(amount)} ${typeLabel} ${contactName}`,
                [
                    { text: 'Add Another', onPress: resetForm },
                    { text: 'Done', onPress: () => navigation.goBack() },
                ]
            );
        } catch (error) {
            console.error('Failed to save debt:', error);
            Alert.alert('Error', "We couldn't save this debt. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setContactName('');
        setContactPhone('');
        setAmount(0);
        setAmountInput('');
        setReason('');
        setDueDate('');
    };

    const handleClose = () => {
        navigation.goBack();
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
                    <Text style={styles.headerTitle}>Add Debt</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
                        <Text style={styles.headerButtonText}>✕</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Debt Type Toggle */}
                    <View style={styles.typeContainer}>
                        <TouchableOpacity
                            style={[styles.typeButton, debtType === 'i_borrow' && styles.typeButtonActive]}
                            onPress={() => setDebtType('i_borrow')}
                        >
                            <Text style={styles.typeEmoji}>😅</Text>
                            <Text style={[styles.typeText, debtType === 'i_borrow' && styles.typeTextActive]}>
                                I Borrow
                            </Text>
                            <Text style={styles.typeSubtext}>I owe them</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.typeButton, debtType === 'dem_owe_me' && styles.typeButtonActive]}
                            onPress={() => setDebtType('dem_owe_me')}
                        >
                            <Text style={styles.typeEmoji}>😤</Text>
                            <Text style={[styles.typeText, debtType === 'dem_owe_me' && styles.typeTextActive]}>
                                Dem Owe Me
                            </Text>
                            <Text style={styles.typeSubtext}>They owe me</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Contact Name */}
                    <View style={styles.section}>
                        <Text style={styles.label}>
                            {debtType === 'i_borrow' ? "Who lent you money?" : "Who owes you?"}
                        </Text>
                        <TextInput
                            style={styles.input}
                            value={contactName}
                            onChangeText={setContactName}
                            placeholder="Enter name"
                            placeholderTextColor={COLORS.textSecondary}
                        />
                    </View>

                    {/* Phone (Optional) */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Phone Number (optional)</Text>
                        <TextInput
                            style={styles.input}
                            value={contactPhone}
                            onChangeText={setContactPhone}
                            placeholder="e.g., 08012345678"
                            placeholderTextColor={COLORS.textSecondary}
                            keyboardType="phone-pad"
                        />
                    </View>

                    {/* Amount */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Amount</Text>
                        <View style={styles.amountContainer}>
                            <Text style={styles.currencySymbol}>₦</Text>
                            <TextInput
                                style={styles.amountInput}
                                value={amountInput}
                                onChangeText={handleAmountChange}
                                placeholder="0"
                                placeholderTextColor={COLORS.textSecondary}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    {/* Reason */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Reason (optional)</Text>
                        <TextInput
                            style={styles.input}
                            value={reason}
                            onChangeText={setReason}
                            placeholder="e.g., For rent, Emergency"
                            placeholderTextColor={COLORS.textSecondary}
                        />
                    </View>

                    {/* Reminder Toggle */}
                    <TouchableOpacity
                        style={styles.reminderToggle}
                        onPress={() => setReminderEnabled(!reminderEnabled)}
                    >
                        <View style={[styles.checkbox, reminderEnabled && styles.checkboxActive]}>
                            {reminderEnabled && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <View>
                            <Text style={styles.reminderText}>Enable reminders</Text>
                            <Text style={styles.reminderSubtext}>Get reminded to pay/collect</Text>
                        </View>
                    </TouchableOpacity>
                </ScrollView>

                {/* Save Button */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            (!contactName || amount <= 0 || loading) && styles.saveButtonDisabled,
                        ]}
                        onPress={handleSave}
                        disabled={!contactName || amount <= 0 || loading}
                    >
                        <Text style={styles.saveButtonText}>
                            {loading ? 'Saving...' : 'Save Debt'}
                        </Text>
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

    // Type Toggle
    typeContainer: {
        flexDirection: 'row',
        gap: 12,
        marginVertical: 20,
    },
    typeButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: COLORS.backgroundLight,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    typeButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}10`,
    },
    typeEmoji: {
        fontSize: 32,
        marginBottom: 8,
    },
    typeText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    typeTextActive: {
        color: COLORS.primary,
    },
    typeSubtext: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 4,
    },

    // Sections
    section: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },

    // Amount
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    currencySymbol: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginRight: 8,
    },
    amountInput: {
        flex: 1,
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        paddingVertical: 14,
    },

    // Reminder
    reminderToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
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
    checkmark: {
        color: COLORS.secondary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    reminderText: {
        fontSize: 16,
        color: COLORS.text,
    },
    reminderSubtext: {
        fontSize: 12,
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
});

export default AddDebtScreen;

/**
 * Setup Screen - 3-Step Onboarding Flow
 * Per Design Prompts Screen 2 - Quick Setup
 * 
 * Step 1: Income - "What's Your Monthly Income?"
 * Step 2: Payday - "When Do You Get Paid?"
 * Step 3: Budget - "Choose Your Budget Template"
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
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '@/navigation/types';
import { COLORS, QUICK_INCOME_AMOUNTS, BUDGET_TEMPLATES } from '@/utils/constants';
import { formatCurrency, parseCurrency } from '@/utils/formatters';
import { useAppDispatch } from '@/hooks/useRedux';
import { setProfile, setOnboarded } from '@/store/slices/userSlice';
import { setBudget } from '@/store/slices/budgetSlice';
import { ExpenseCategory } from '@/types';
import BudgetService from '@/services/BudgetService';
import DatabaseService from '@/services/DatabaseService';

interface SetupScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Setup'>;
    route: RouteProp<RootStackParamList, 'Setup'>;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ navigation, route }) => {
    const dispatch = useAppDispatch();
    const [currentStep, setCurrentStep] = useState(route.params?.step || 1);
    const [monthlyIncome, setMonthlyIncome] = useState<number>(0);
    const [incomeInput, setIncomeInput] = useState('');
    const [paydayDate, setPaydayDate] = useState<number>(28);
    const [selectedTemplate, setSelectedTemplate] = useState<string>('entryLevel');

    const handleIncomeSelect = (amount: number) => {
        setMonthlyIncome(amount);
        setIncomeInput(formatCurrency(amount));
    };

    const handleIncomeChange = (text: string) => {
        setIncomeInput(text);
        const amount = parseCurrency(text);
        setMonthlyIncome(amount);
    };

    const handleNext = async () => {
        if (currentStep < 3) {
            setCurrentStep(currentStep + 1);
        } else {
            await completeSetup();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        } else {
            navigation.goBack();
        }
    };

    const completeSetup = async () => {
        try {
            // Initialize database
            await DatabaseService.initialize();

            // Get template allocations
            const template = BUDGET_TEMPLATES[selectedTemplate as keyof typeof BUDGET_TEMPLATES];
            const categoryBudgets: Record<ExpenseCategory, number> = {} as Record<ExpenseCategory, number>;

            Object.entries(template.allocations).forEach(([category, percentage]) => {
                categoryBudgets[category as ExpenseCategory] = Math.round(monthlyIncome * percentage / 100);
            });

            // Save budget
            await BudgetService.saveBudget(
                new Date().toISOString().slice(0, 7), // YYYY-MM
                monthlyIncome,
                categoryBudgets
            );

            // Update Redux state
            dispatch(setProfile({
                id: 1,
                monthlyIncome,
                paydayDate,
                currentBalance: monthlyIncome,
            }));

            dispatch(setBudget({
                totalBudget: monthlyIncome,
                categoryBudgets,
            }));

            dispatch(setOnboarded(true));

            // Navigate to main app
            navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
            });
        } catch (error) {
            console.error('Setup failed:', error);
            // TODO: Show error alert
        }
    };

    const renderStep1 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's Your Monthly Income?</Text>
            <Text style={styles.stepSubtitle}>Don't worry, this stays on your phone</Text>

            {/* Income Input */}
            <View style={styles.inputContainer}>
                <Text style={styles.currencySymbol}>₦</Text>
                <TextInput
                    style={styles.amountInput}
                    value={incomeInput.replace('₦', '')}
                    onChangeText={handleIncomeChange}
                    placeholder="0"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="numeric"
                />
            </View>

            <Text style={styles.helperText}>Include salary, allowance, or side hustles</Text>

            {/* Quick Select */}
            <View style={styles.quickSelectContainer}>
                {QUICK_INCOME_AMOUNTS.map((item) => (
                    <TouchableOpacity
                        key={item.value}
                        style={[
                            styles.quickSelectButton,
                            monthlyIncome === item.value && styles.quickSelectButtonActive,
                        ]}
                        onPress={() => handleIncomeSelect(item.value)}
                    >
                        <Text
                            style={[
                                styles.quickSelectText,
                                monthlyIncome === item.value && styles.quickSelectTextActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep2 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>When Do You Get Paid?</Text>
            <Text style={styles.stepSubtitle}>We'll help you count down to payday</Text>

            {/* Day Selector Grid */}
            <View style={styles.dayGrid}>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <TouchableOpacity
                        key={day}
                        style={[
                            styles.dayButton,
                            paydayDate === day && styles.dayButtonActive,
                        ]}
                        onPress={() => setPaydayDate(day)}
                    >
                        <Text
                            style={[
                                styles.dayText,
                                paydayDate === day && styles.dayTextActive,
                            ]}
                        >
                            {day}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.helperText}>
                I get paid on the <Text style={styles.highlightText}>{paydayDate}th</Text> of every month
            </Text>
        </View>
    );

    const renderStep3 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Choose Your Budget Template</Text>
            <Text style={styles.stepSubtitle}>You can customize this later</Text>

            {/* Budget Templates */}
            <View style={styles.templatesContainer}>
                {Object.entries(BUDGET_TEMPLATES).map(([key, template]) => (
                    <TouchableOpacity
                        key={key}
                        style={[
                            styles.templateCard,
                            selectedTemplate === key && styles.templateCardActive,
                        ]}
                        onPress={() => setSelectedTemplate(key)}
                    >
                        <View style={styles.templateHeader}>
                            <Text style={styles.templateName}>{template.name}</Text>
                            <Text style={styles.templateRange}>{template.range}</Text>
                        </View>
                        <View style={styles.templateAllocations}>
                            <Text style={styles.allocationText}>
                                Transport {template.allocations.transport}% • Food {template.allocations.food}% • Data {template.allocations.data}%
                            </Text>
                        </View>
                        {selectedTemplate === key && (
                            <View style={styles.selectedIndicator}>
                                <Text style={styles.checkmark}>✓</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Let's Set You Up</Text>
                </View>

                {/* Progress */}
                <View style={styles.progressContainer}>
                    {[1, 2, 3].map((step) => (
                        <View
                            key={step}
                            style={[
                                styles.progressDot,
                                currentStep >= step && styles.progressDotActive,
                            ]}
                        />
                    ))}
                </View>
                <Text style={styles.stepIndicator}>Step {currentStep} of 3</Text>

                {/* Step Content */}
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {currentStep === 1 && renderStep1()}
                    {currentStep === 2 && renderStep2()}
                    {currentStep === 3 && renderStep3()}
                </ScrollView>

                {/* Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[
                            styles.nextButton,
                            (currentStep === 1 && monthlyIncome <= 0) && styles.nextButtonDisabled,
                        ]}
                        onPress={handleNext}
                        disabled={currentStep === 1 && monthlyIncome <= 0}
                    >
                        <Text style={styles.nextButtonText}>
                            {currentStep === 3 ? 'Finish Setup' : 'Next'}
                        </Text>
                    </TouchableOpacity>

                    {currentStep === 1 && (
                        <TouchableOpacity style={styles.skipButton} onPress={handleNext}>
                            <Text style={styles.skipText}>Skip for now</Text>
                        </TouchableOpacity>
                    )}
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
        flexGrow: 1,
        paddingHorizontal: 24,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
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

    // Progress
    progressContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
    },
    progressDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.border,
    },
    progressDotActive: {
        backgroundColor: COLORS.primary,
    },
    stepIndicator: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        fontSize: 14,
        marginBottom: 24,
    },

    // Step Content
    stepContent: {
        flex: 1,
    },
    stepTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    stepSubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 32,
    },

    // Income Input
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    currencySymbol: {
        fontSize: 40,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    amountInput: {
        fontSize: 40,
        fontWeight: 'bold',
        color: COLORS.text,
        minWidth: 150,
        textAlign: 'center',
    },
    helperText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 24,
    },
    highlightText: {
        color: COLORS.primary,
        fontWeight: '600',
    },

    // Quick Select
    quickSelectContainer: {
        gap: 12,
    },
    quickSelectButton: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    quickSelectButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}10`,
    },
    quickSelectText: {
        fontSize: 16,
        color: COLORS.text,
        textAlign: 'center',
    },
    quickSelectTextActive: {
        color: COLORS.primary,
        fontWeight: '600',
    },

    // Day Grid
    dayGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 24,
    },
    dayButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.backgroundLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayButtonActive: {
        backgroundColor: COLORS.primary,
    },
    dayText: {
        fontSize: 16,
        color: COLORS.text,
    },
    dayTextActive: {
        color: COLORS.secondary,
        fontWeight: '600',
    },

    // Templates
    templatesContainer: {
        gap: 16,
    },
    templateCard: {
        backgroundColor: COLORS.backgroundLight,
        borderRadius: 12,
        padding: 16,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    templateCardActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}10`,
    },
    templateHeader: {
        marginBottom: 8,
    },
    templateName: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    templateRange: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    templateAllocations: {
        marginTop: 4,
    },
    allocationText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    selectedIndicator: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmark: {
        color: COLORS.secondary,
        fontWeight: 'bold',
    },

    // Actions
    actions: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        gap: 12,
    },
    nextButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    nextButtonDisabled: {
        backgroundColor: COLORS.border,
    },
    nextButtonText: {
        color: COLORS.secondary,
        fontSize: 18,
        fontWeight: '600',
    },
    skipButton: {
        paddingVertical: 8,
        alignItems: 'center',
    },
    skipText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
});

export default SetupScreen;

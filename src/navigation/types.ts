/**
 * Navigation Types
 * Per TAD Section 2.1 - Navigation configuration
 */

export type RootStackParamList = {
    // Onboarding screens
    Onboarding: undefined;
    Setup: { step?: number };

    // Main app tabs
    MainTabs: undefined;

    // Modal screens
    AddExpense: undefined;
    AddDebt: undefined;
    ExpenseDetail: { expenseId: number };
    DebtDetail: { debtId: number };
    BudgetSetup: undefined;
    Reports: undefined;
};

export type MainTabParamList = {
    Home: undefined;
    Expenses: undefined;
    Debts: undefined;
    More: undefined;
};

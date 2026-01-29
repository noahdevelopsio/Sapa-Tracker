/**
 * More Screen (Settings & Menu)
 * Per Design Prompts Screen 10 - Settings
 * 
 * Features:
 * - Profile summary
 * - Settings list with groups
 * - Budget & income management
 * - Notifications
 * - Data management
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
} from 'react-native';
import { COLORS, APP_INFO } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { toggleDarkMode, updateSettings } from '@/store/slices/appSlice';

interface SettingsItemProps {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    destructive?: boolean;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
    destructive,
}) => (
    <TouchableOpacity
        style={styles.settingsItem}
        onPress={onPress}
        disabled={!onPress && !rightElement}
    >
        <Text style={styles.settingsIcon}>{icon}</Text>
        <View style={styles.settingsContent}>
            <Text style={[styles.settingsTitle, destructive && styles.destructiveText]}>
                {title}
            </Text>
            {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
        </View>
        {rightElement || (onPress && <Text style={styles.chevron}>›</Text>)}
    </TouchableOpacity>
);

const MoreScreen: React.FC = () => {
    const dispatch = useAppDispatch();
    const { profile } = useAppSelector((state) => state.user);
    const { settings } = useAppSelector((state) => state.app);

    const handleToggleDarkMode = () => {
        dispatch(toggleDarkMode());
    };

    const handleToggleNotifications = (value: boolean) => {
        dispatch(updateSettings({ notificationsEnabled: value }));
    };

    const handleExportData = () => {
        Alert.alert('Export Data', 'Your transaction history will be exported as CSV', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Export', onPress: () => console.log('Export data') },
        ]);
    };

    const handleDeleteData = () => {
        Alert.alert(
            'Delete All Data',
            'This will permanently delete all your expenses, debts, and settings. This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => console.log('Delete data') },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>More</Text>
                </View>

                {/* Profile Section */}
                <View style={styles.profileCard}>
                    <View style={styles.profileAvatar}>
                        <Text style={styles.avatarText}>₦</Text>
                    </View>
                    <View style={styles.profileInfo}>
                        <Text style={styles.profileName}>Your Profile</Text>
                        <Text style={styles.profileDetail}>
                            Monthly income: {formatCurrency(profile?.monthlyIncome || 0)}
                        </Text>
                        <Text style={styles.profileDetail}>
                            Payday: {profile?.paydayDate}th of every month
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.editButton}>
                        <Text style={styles.editText}>✏️</Text>
                    </TouchableOpacity>
                </View>

                {/* Budget & Income */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Budget & Income</Text>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="⚙️"
                            title="Monthly Income"
                            subtitle={formatCurrency(profile?.monthlyIncome || 0)}
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="📅"
                            title="Payday Date"
                            subtitle={`${profile?.paydayDate}th`}
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="💰"
                            title="Budget Settings"
                            subtitle="Manage your budget allocations"
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="🔄"
                            title="Reset Budget"
                            subtitle="Start fresh this month"
                            onPress={() => { }}
                        />
                    </View>
                </View>

                {/* Notifications */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notifications</Text>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="🔔"
                            title="Sapa Alerts"
                            subtitle="Get warned before you go broke"
                            rightElement={
                                <Switch
                                    value={settings.notificationsEnabled}
                                    onValueChange={handleToggleNotifications}
                                    trackColor={{ true: COLORS.primary }}
                                />
                            }
                        />
                        <SettingsItem
                            icon="📊"
                            title="Budget Warnings"
                            subtitle="70%, 85%, 95% thresholds"
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="💸"
                            title="Debt Reminders"
                            subtitle="Remind to collect/repay debts"
                            onPress={() => { }}
                        />
                    </View>
                </View>

                {/* Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Preferences</Text>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="🌙"
                            title="Dark Mode"
                            rightElement={
                                <Switch
                                    value={settings.darkMode}
                                    onValueChange={handleToggleDarkMode}
                                    trackColor={{ true: COLORS.primary }}
                                />
                            }
                        />
                        <SettingsItem
                            icon="🗣️"
                            title="Language"
                            subtitle="English + Pidgin"
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="💱"
                            title="Currency"
                            subtitle="Nigerian Naira (₦)"
                        />
                    </View>
                </View>

                {/* Data */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Data & Storage</Text>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="📤"
                            title="Export Data"
                            subtitle="Download as CSV"
                            onPress={handleExportData}
                        />
                        <SettingsItem
                            icon="🗄️"
                            title="Data & Storage"
                            subtitle="Manage your data"
                            onPress={() => { }}
                        />
                    </View>
                </View>

                {/* About */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="ℹ️"
                            title="About Sapa Tracker"
                            subtitle={`Version ${APP_INFO.version}`}
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="📄"
                            title="Privacy Policy"
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="⭐"
                            title="Rate App"
                            subtitle="Enjoying Sapa Tracker?"
                            onPress={() => { }}
                        />
                        <SettingsItem
                            icon="💬"
                            title="Send Feedback"
                            subtitle="Help us improve"
                            onPress={() => { }}
                        />
                    </View>
                </View>

                {/* Danger Zone */}
                <View style={styles.section}>
                    <View style={styles.settingsGroup}>
                        <SettingsItem
                            icon="🗑️"
                            title="Delete All Data"
                            destructive
                            onPress={handleDeleteData}
                        />
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        {APP_INFO.name} v{APP_INFO.version}
                    </Text>
                    <Text style={styles.footerSubtext}>Made with ❤️ in Nigeria</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
    },
    scrollContent: {
        paddingBottom: 100,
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

    // Profile
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.secondary,
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 12,
        marginVertical: 12,
    },
    profileAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    profileDetail: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    editButton: {
        padding: 8,
    },
    editText: {
        fontSize: 18,
    },

    // Sections
    section: {
        marginTop: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    settingsGroup: {
        backgroundColor: COLORS.secondary,
        borderRadius: 12,
        overflow: 'hidden',
    },

    // Settings Item
    settingsItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    settingsIcon: {
        fontSize: 20,
        marginRight: 12,
        width: 28,
        textAlign: 'center',
    },
    settingsContent: {
        flex: 1,
    },
    settingsTitle: {
        fontSize: 16,
        color: COLORS.text,
    },
    settingsSubtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    chevron: {
        fontSize: 20,
        color: COLORS.textSecondary,
    },
    destructiveText: {
        color: COLORS.danger,
    },

    // Footer
    footer: {
        alignItems: 'center',
        padding: 32,
    },
    footerText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    footerSubtext: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
});

export default MoreScreen;

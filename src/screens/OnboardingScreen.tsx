/**
 * Onboarding/Welcome Screen
 * Per Design Prompts Screen 1 - Welcome/Onboarding
 * 
 * App Name: Sapa Tracker
 * Tagline: "Never run out of money before payday again"
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { COLORS, APP_INFO } from '@/utils/constants';

const { width } = Dimensions.get('window');

interface BenefitCardProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
}

const BenefitCard: React.FC<BenefitCardProps> = ({ icon, title, description }) => (
    <View style={styles.benefitCard}>
        <Ionicons name={icon} size={32} color={COLORS.primary} style={{ marginRight: 12 }} />
        <View style={styles.benefitContent}>
            <Text style={styles.benefitTitle}>{title}</Text>
            <Text style={styles.benefitDescription}>{description}</Text>
        </View>
    </View>
);

interface OnboardingScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
    const handleGetStarted = () => {
        navigation.navigate('Setup', { step: 1 });
    };

    const handleExistingData = () => {
        // TODO: Handle data import/restore
        navigation.navigate('MainTabs');
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Logo Section */}
            <View style={styles.logoSection}>
                <View style={styles.logoCircle}>
                    <Text style={styles.logoText}>₦</Text>
                </View>
                <Text style={styles.appName}>{APP_INFO.name}</Text>
                <Text style={styles.tagline}>{APP_INFO.tagline}</Text>
            </View>

            {/* Benefits Section */}
            <View style={styles.benefitsSection}>
                <BenefitCard
                    icon="wallet"
                    title="Track Every Kobo"
                    description="Know where your money goes"
                />
                <BenefitCard
                    icon="calendar"
                    title="Countdown to Salary"
                    description="See days till payday"
                />
                <BenefitCard
                    icon="warning"
                    title="Sapa Alerts"
                    description="Get warned before you go broke"
                />
            </View>

            {/* Action Section */}
            <View style={styles.actionSection}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={handleGetStarted}
                    activeOpacity={0.8}
                >
                    <Text style={styles.primaryButtonText}>Get Started</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleExistingData}
                    activeOpacity={0.7}
                >
                    <Text style={styles.secondaryButtonText}>I already have data</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 24,
    },

    // Logo Section
    logoSection: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 40,
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 4,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    logoText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.secondary,
        fontFamily: 'PlusJakartaSans_800ExtraBold',
    },
    appName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    tagline: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
        fontFamily: 'PlusJakartaSans_400Regular',
        lineHeight: 24,
    },

    // Benefits Section
    benefitsSection: {
        flex: 2,
        justifyContent: 'center',
        gap: 16,
    },
    benefitCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 16,
        gap: 16,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },

    benefitContent: {
        flex: 1,
    },
    benefitTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
        fontFamily: 'PlusJakartaSans_600SemiBold',
    },
    benefitDescription: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontFamily: 'PlusJakartaSans_400Regular',
    },

    // Action Section
    actionSection: {
        flex: 1,
        justifyContent: 'center',
        gap: 16,
        paddingBottom: 24,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        elevation: 2,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    primaryButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: '600',
        fontFamily: 'PlusJakartaSans_600SemiBold',
    },
    secondaryButton: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: COLORS.textSecondary,
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_500Medium',
    },
});

export default OnboardingScreen;

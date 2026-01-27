/**
 * Root Navigator
 * Per TAD Section 2.1 - Navigation Configuration
 * Handles onboarding flow and main app navigation
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAppSelector } from '@/hooks/useRedux';

// Navigators
import MainTabNavigator from './MainTabNavigator';

// Screens
import OnboardingScreen from '@/screens/OnboardingScreen';
import SetupScreen from '@/screens/SetupScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
    const isOnboarded = useAppSelector((state) => state.user.isOnboarded);

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isOnboarded ? (
                    // Onboarding flow
                    <>
                        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                        <Stack.Screen name="Setup" component={SetupScreen} />
                        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
                    </>
                ) : (
                    // Main app
                    <Stack.Screen name="MainTabs" component={MainTabNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default RootNavigator;

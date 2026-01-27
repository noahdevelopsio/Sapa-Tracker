/**
 * Bottom Tab Navigator
 * Per Design Prompts - Bottom Navigation Bar
 * 4 tabs: Home, Expenses, Debts, More
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import { COLORS } from '@/utils/constants';

// Screens (placeholder - will be created)
import HomeScreen from '@/screens/HomeScreen';
import ExpensesScreen from '@/screens/ExpensesScreen';
import DebtsScreen from '@/screens/DebtsScreen';
import MoreScreen from '@/screens/MoreScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textSecondary,
                tabBarStyle: {
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Glass effect
                    borderTopWidth: 0,
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    borderTopLeftRadius: 30,
                    borderTopRightRadius: 30,
                    elevation: 10, // Shadow casting upwards
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 }, // Upward shadow
                    shadowOpacity: 0.1,
                    shadowRadius: 10,
                    height: 80, // Taller to accommodate roundness and home indicator
                    paddingBottom: 20, // Push content up slightly
                    paddingTop: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof MaterialIcons.glyphMap;

                    if (route.name === 'Home') {
                        iconName = 'home';
                    } else if (route.name === 'Expenses') {
                        iconName = 'account-balance-wallet'; // Wallet equivalent
                    } else if (route.name === 'Debts') {
                        iconName = 'attach-money'; // Cash equivalent
                    } else if (route.name === 'More') {
                        iconName = 'settings';
                    } else {
                        iconName = 'error';
                    }

                    return <MaterialIcons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Home',
                }}
            />
            <Tab.Screen
                name="Expenses"
                component={ExpensesScreen}
                options={{
                    tabBarLabel: 'Expenses',
                }}
            />
            <Tab.Screen
                name="Debts"
                component={DebtsScreen}
                options={{
                    tabBarLabel: 'Debts',
                }}
            />
            <Tab.Screen
                name="More"
                component={MoreScreen}
                options={{
                    tabBarLabel: 'More',
                }}
            />
        </Tab.Navigator>
    );
};

export default MainTabNavigator;

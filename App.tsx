/**
 * Sapa Tracker - Main App Component
 * Per TAD Section 2.1 - High-Level Architecture
 * 
 * Personal finance app for young Nigerians
 * Offline-first, privacy-first, performance-first
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';

import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { store, persistor } from '@/store';
import RootNavigator from '@/navigation/RootNavigator';
import { COLORS } from '@/utils/constants';
import DatabaseService from '@/services/DatabaseService';

// Custom theme for React Native Paper
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    secondary: COLORS.accent,
    error: COLORS.danger,
    background: COLORS.backgroundLight,
    surface: COLORS.surfaceLight,
  },
};

const App: React.FC = () => {
  const [isDbReady, setIsDbReady] = React.useState(false);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  React.useEffect(() => {
    const initDb = async () => {
      try {
        await DatabaseService.initialize();
        setIsDbReady(true);
      } catch (error) {
        console.error('Failed to initialize database:', error);
        // Fallback or error handling could go here
        setIsDbReady(true); // Attempt to proceed anyway
      }
    };

    initDb();
  }, []);

  if (!isDbReady || !fontsLoaded) {
    return null; // Or a custom loading component
  }

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <PaperProvider theme={theme}>
            <StatusBar
              barStyle="dark-content"
              backgroundColor={COLORS.backgroundLight}
            />
            <RootNavigator />
          </PaperProvider>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;

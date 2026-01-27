import { TextStyle } from 'react-native';
import { COLORS } from './constants';

// Typography System
export const FONTS = {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extraBold: 'PlusJakartaSans_800ExtraBold',
};

export const SIZES = {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 48,
};

// Reusable Text Styles
export const TYPOGRAPHY: Record<string, TextStyle> = {
    // Headings
    h1: {
        fontFamily: FONTS.extraBold,
        fontSize: SIZES.xxl,
        color: COLORS.text,
    },
    h2: {
        fontFamily: FONTS.bold,
        fontSize: SIZES.xl,
        color: COLORS.text,
    },
    h3: {
        fontFamily: FONTS.bold,
        fontSize: SIZES.lg,
        color: COLORS.text,
    },

    // Body Text
    body: {
        fontFamily: FONTS.medium,
        fontSize: SIZES.base,
        color: COLORS.text,
    },
    bodySmall: {
        fontFamily: FONTS.medium,
        fontSize: SIZES.sm,
        color: COLORS.textSecondary,
    },

    // Labels & UI Elements
    label: {
        fontFamily: FONTS.semiBold,
        fontSize: SIZES.xs,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: COLORS.textSecondary,
    },
    value: {
        fontFamily: FONTS.extraBold,
        fontSize: SIZES.base,
        color: COLORS.text,
    },

    // Special
    display: {
        fontFamily: FONTS.extraBold,
        fontSize: SIZES.xxxl,
        color: COLORS.text,
    },
};

export const COMMON_STYLES = {
    shadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 16,
    },
};

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { COLORS } from '@/utils/constants';

interface SapaMeterProps {
    percentage: number; // 0 to 100
    size?: number;
    strokeWidth?: number;
    children?: React.ReactNode;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SapaMeter: React.FC<SapaMeterProps> = ({
    percentage,
    size = 200,
    strokeWidth = 16,
    children,
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: percentage,
            duration: 1000,
            useNativeDriver: true,
        }).start();
    }, [percentage]);

    const strokeDashoffset = animatedValue.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0], // Inverted logic: SVG usually needs opposite
    });

    // Actually, distinct logic:
    // circumference - (percentage / 100) * circumference
    const progressStrokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <Defs>
                    <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <Stop offset="0%" stopColor={COLORS.primary} />
                        <Stop offset="100%" stopColor="#8BC34A" />
                    </LinearGradient>
                </Defs>

                {/* Background Track */}
                <Circle
                    stroke={COLORS.secondary}
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                />

                {/* Progress Circle */}
                {/* Rotating -90deg to start from top */}
                <Circle
                    stroke="url(#grad)"
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={progressStrokeDashoffset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </Svg>

            {/* Inner Content Positioned Absolutely */}
            <View style={StyleSheet.absoluteFillObject}>
                <View style={styles.innerContent}>
                    {children}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    innerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default SapaMeter;

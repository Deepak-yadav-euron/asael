/**
 * Splash Screen
 * Matches design exactly - Screen 1
 * 
 * TO RESTORE AUTH:
 * - Comment out the "WITHOUT AUTH" section
 * - Uncomment the "WITH AUTH" section
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Image, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from '../components/AppText';
import { theme } from '../theme/theme';

export const SplashScreen = () => {
  const navigation = useNavigation<any>();
  const bounceAnim1 = new Animated.Value(0);
  const bounceAnim2 = new Animated.Value(0);
  const bounceAnim3 = new Animated.Value(0);

  useEffect(() => {
    // Bounce animation for loading dots
    const createBounceAnimation = (animValue: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animValue, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createBounceAnimation(bounceAnim1, 0).start();
    createBounceAnimation(bounceAnim2, 200).start();
    createBounceAnimation(bounceAnim3, 400).start();

    // ==================== WITHOUT AUTH (CURRENT) ====================
    // No authentication required - always go to onboarding
    // Check if user has seen onboarding before
    const checkOnboarding = async () => {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');

        // Wait 2 seconds for splash animation
        setTimeout(() => {
          if (hasSeenOnboarding === 'true') {
            // Skip directly to home if user has seen onboarding
            navigation.replace('MainTabs');
          } else {
            // Show onboarding for first-time users
            navigation.replace('Onboarding');
          }
        }, 2000);
      } catch (error) {
        // On error, go to onboarding
        setTimeout(() => {
          navigation.replace('Onboarding');
        }, 2000);
      }
    };

    checkOnboarding();
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    // Check if user has seen onboarding
    const checkOnboarding = async () => {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
        const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');

        // Wait 2 seconds for splash animation
        setTimeout(() => {
          if (hasSeenOnboarding === 'true') {
            if (isLoggedIn === 'true') {
              // User is logged in - navigate to Login screen
              // AppNavigator will detect logged in state and switch to MainNavigator
              navigation.replace('Login');
            } else {
              navigation.replace('Login');
            }
          } else {
            navigation.replace('Onboarding');
          }
        }, 2000);
      } catch (error) {
        // On error, go to onboarding
        setTimeout(() => {
          navigation.replace('Onboarding');
        }, 2000);
      }
    };

    checkOnboarding();
    ==================== END WITH AUTH ==================== */
  }, []);

  const translateY1 = bounceAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const translateY2 = bounceAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const translateY3 = bounceAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={{
              uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-4b33a1051d1e2835871f.png',
            }}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <AppText style={styles.title}>Asael</AppText>
        <AppText style={styles.subtitle}>Your Talent, Your Currency</AppText>
        <View style={styles.loadingDots}>
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ translateY: translateY1 }] },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ translateY: translateY2 }] },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ translateY: translateY3 }] },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 160,
    height: 160,
    marginBottom: 16,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 60,
    lineHeight: 72, // Added lineHeight to prevent text clipping
    fontFamily: 'PinyonScript-Regular', // You may need to add this font
    color: theme.colors.primaryDark,
    marginBottom: 8,
    fontWeight: '400',
    includeFontPadding: false, // Android: Remove extra padding
    textAlignVertical: 'center', // Android: Ensure proper vertical alignment
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 32,
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary,
  },
});


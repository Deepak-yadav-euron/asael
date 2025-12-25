/**
 * Onboarding Screens
 * Matches design exactly - Screen 2
 * 
 * TO RESTORE AUTH:
 * - Comment out the "WITHOUT AUTH" sections in handleSkip, handleNext, handleGetStarted
 * - Uncomment the "WITH AUTH" sections
 * - Uncomment the "Sign In" button in the render section
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { theme } from '../theme/theme';

const { width } = Dimensions.get('window');

const onboardingData = [
  {
    id: 1,
    image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/613d0dc1d1-677c718ec84ae29f013e.png',
    title: 'Connect with Local Talent',
    description: 'Find skilled workers, artisans, and creative professionals in your area instantly',
  },
  {
    id: 2,
    image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/613d0dc1d1-f66035ec7f0845dc893a.png',
    title: 'Showcase Your Talent',
    description: 'Create your visual portfolio with photos and videos of your best work',
  },
  {
    id: 3,
    image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/613d0dc1d1-29b138bdb8cc91108a44.png',
    title: 'Showcase Your Skills',
    description: 'Build your profile, upload your work, and earn recognition through ratings and badges',
  },
  {
    id: 4,
    image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/613d0dc1d1-42e4d94e3fa92d40b86c.png',
    title: 'Direct Communication',
    description: 'Chat directly, book services, and manage projects all in one place',
  },
];

export const OnboardingScreen = () => {
  const navigation = useNavigation<any>();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleSkip = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    
    // ==================== WITHOUT AUTH (CURRENT) ====================
    // Skip directly to home - no authentication required
    navigation.replace('MainTabs');
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    // Check if user is already logged in
    const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
      // User is logged in - navigate to Login screen
      // AppNavigator checks auth state every second and will automatically switch to MainNavigator
      // This provides a smooth transition
      navigation.replace('Auth', { screen: 'Login' });
    } else {
      // User is not logged in, go to login screen
      navigation.replace('Auth', { screen: 'Login' });
    }
    ==================== END WITH AUTH ==================== */
  };

  const handleNext = async () => {
    if (currentIndex < onboardingData.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // ==================== WITHOUT AUTH (CURRENT) ====================
      // Last slide, go to home
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      navigation.replace('MainTabs');
      // ==================== END WITHOUT AUTH ====================

      /* ==================== WITH AUTH (COMMENTED OUT) ====================
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      navigation.replace('Auth', { screen: 'Login' });
      ==================== END WITH AUTH ==================== */
    }
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    
    // ==================== WITHOUT AUTH (CURRENT) ====================
    // Go directly to home - no authentication required
    navigation.replace('MainTabs');
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    navigation.replace('Auth', { screen: 'Signup' });
    ==================== END WITH AUTH ==================== */
  };

  const currentSlide = onboardingData[currentIndex];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <AppText style={styles.skipText}>Skip</AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        pagingEnabled
        horizontal
        scrollEnabled={false}
      >
        {onboardingData.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.imageContainer}>
              <Image source={{ uri: slide.image }} style={styles.image} resizeMode="contain" />
            </View>
            <AppText style={styles.title}>{slide.title}</AppText>
            <AppText style={styles.description}>{slide.description}</AppText>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {currentIndex === onboardingData.length - 1 ? (
          <View style={styles.buttonContainer}>
            <AppButton
              title="Get Started"
              onPress={handleGetStarted}
              style={styles.primaryButton}
            />
            {/* ==================== WITH AUTH: Uncomment to restore Sign In button ====================
            <AppButton
              title="Sign In"
              variant="outline"
              onPress={() => navigation.replace('Auth', { screen: 'Login' })}
              style={styles.secondaryButton}
            />
            ==================== END WITH AUTH ==================== */}
          </View>
        ) : (
          <AppButton
            title="Next"
            onPress={handleNext}
            style={styles.nextButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 32,
  },
  skipButton: {
    padding: 8,
  },
  skipText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
  },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  imageContainer: {
    width: '100%',
    height: 320,
    backgroundColor: theme.colors.panel,
    borderRadius: 24,
    marginBottom: 32,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  footer: {
    paddingBottom: 32,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
  },
  dotActive: {
    width: 32,
    backgroundColor: theme.colors.secondary,
  },
  buttonContainer: {
    gap: 12,
  },
  primaryButton: {
    marginBottom: 0,
  },
  secondaryButton: {
    borderColor: theme.colors.secondary,
    borderWidth: 2,
  },
  nextButton: {
    marginBottom: 0,
  },
});


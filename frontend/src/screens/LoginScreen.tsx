/**
 * Login Screen
 * Matches design exactly - Screen 3
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { useAlert } from '../context/AlertContext';
import { theme } from '../theme/theme';
import { authApi } from '../utils/api';
import { ArrowLeft, Mail, Eye, EyeOff, Check } from 'lucide-react-native';

export const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const { showAlert } = useAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // ==================== WITHOUT AUTH (CURRENT) ====================
    // No validation or API call - just go to home
    setLoading(true);

    // Small delay for better UX
    setTimeout(() => {
      setLoading(false);
      navigation.replace('MainTabs');
    }, 500);
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    if (!email.trim()) {
      showAlert('Error', 'Please enter your email or phone', 'error');
      return;
    }

    if (!password.trim()) {
      showAlert('Error', 'Please enter your password', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.login(email, password);
      
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('userEmail', email);
      await AsyncStorage.setItem('userId', response.user.id);
      if (response.user.name) {
        await AsyncStorage.setItem('userName', response.user.name);
      }
      if (rememberMe) {
        await AsyncStorage.setItem('rememberMe', 'true');
      }

      setLoading(false);
    } catch (error: any) {
      setLoading(false);
      const errorMessage = error.message || 'Login failed. Please check your credentials and try again.';
      showAlert('Login Failed', errorMessage, 'error');
    }
    ==================== END WITH AUTH ==================== */
  };

  const handleSkip = async () => {
    // ==================== WITHOUT AUTH (CURRENT) ====================
    // Skip directly to home
    navigation.replace('MainTabs');
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    // Set user as logged in with mock data
    await AsyncStorage.setItem('authToken', 'mock-token-skip');
    await AsyncStorage.setItem('isLoggedIn', 'true');
    await AsyncStorage.setItem('userEmail', 'skip@example.com');
    await AsyncStorage.setItem('userId', '1');
    await AsyncStorage.setItem('userName', 'Skip User');
    // AppNavigator will detect the logged in state and switch to MainNavigator
    ==================== END WITH AUTH ==================== */
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Back Button and Skip Button */}
            <View style={styles.topButtons}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Onboarding')}
                style={styles.backButton}
              >
                <ArrowLeft size={20} color={theme.colors.primaryDark} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                <AppText style={styles.skipButtonText}>Skip</AppText>
              </TouchableOpacity>
            </View>

            {/* Logo and Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Image
                  source={{
                    uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-c0f664a6547cbaa5793d.png',
                  }}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <AppText style={styles.title}>Welcome Back</AppText>
              <AppText style={styles.subtitle}>
                Sign in to continue to Asael
              </AppText>
            </View>

            {/* Form */}
            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <AppText style={styles.label}>Email or Phone</AppText>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Enter your email or phone"
                    placeholderTextColor="#9CA3AF"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.textInput}
                  />
                  <Mail size={16} color="#9CA3AF" style={styles.inputIcon} />
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <AppText style={styles.label}>Password</AppText>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.textInput}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    {showPassword ? (
                      <Eye size={16} color="#9CA3AF" />
                    ) : (
                      <EyeOff size={16} color="#9CA3AF" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  onPress={() => setRememberMe(!rememberMe)}
                  style={styles.checkboxRow}
                >
                  <View
                    style={[
                      styles.checkbox,
                      rememberMe && styles.checkboxChecked,
                    ]}
                  >
                    {rememberMe && (
                      <Check size={12} color={theme.colors.secondary} />
                    )}
                  </View>
                  <AppText style={styles.checkboxLabel}>Remember me</AppText>
                </TouchableOpacity>
                <TouchableOpacity>
                  <AppText style={styles.forgotPassword}>
                    Forgot Password?
                  </AppText>
                </TouchableOpacity>
              </View>

              {/* Sign In Button */}
              <AppButton
                title="Sign In"
                onPress={handleLogin}
                loading={loading}
                style={styles.signInButton}
              />

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <AppText style={styles.dividerText}>Or continue with</AppText>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Login Buttons */}
              <View style={styles.socialButtons}>
                <TouchableOpacity
                  style={[styles.socialButton, styles.googleButton]}
                >
                  <AppText style={styles.googleIcon}>G</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.socialButton, styles.facebookButton]}
                >
                  <AppText style={styles.facebookIcon}>f</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.socialButton, styles.linkedinButton]}
                >
                  <AppText style={styles.linkedinIcon}>in</AppText>
                </TouchableOpacity>
              </View>

              {/* Sign Up Link */}
              <View style={styles.signupContainer}>
                <AppText style={styles.signupText}>
                  Don't have an account?{' '}
                  <AppText
                    style={styles.signupLink}
                    onPress={() => navigation.navigate('Signup')}
                  >
                    Sign Up
                  </AppText>
                </AppText>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 32,
  },
  content: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  topButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    // No marginBottom here, handled by parent
  },
  skipButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skipButtonText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  header: {
    marginBottom: 32,
  },
  logoContainer: {
    width: 64,
    height: 64,
    backgroundColor: theme.colors.panel,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...theme.shadows.lg,
    padding: 8,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  form: {
    width: '100%',
  },
  inputWrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.panel,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.primaryDark,
    padding: 0,
  },
  inputIcon: {
    marginLeft: 8,
  },
  eyeButton: {
    padding: 4,
    marginLeft: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 4,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  checkboxLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  forgotPassword: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  signInButton: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  dividerText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.background,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  socialButton: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DADCE0',
  },
  googleIcon: {
    fontSize: 26,
    fontWeight: '700',
    color: '#4285F4',
    fontFamily: Platform.OS === 'ios' ? 'Arial' : 'sans-serif-medium',
  },
  facebookButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DADCE0',
  },
  facebookIcon: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1877F2',
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif',
  },
  linkedinButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DADCE0',
  },
  linkedinIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A66C2',
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif-medium',
  },
  signupContainer: {
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  signupLink: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
});

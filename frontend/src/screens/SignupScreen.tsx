/**
 * Sign Up Screen
 * Matches design exactly - Screen 4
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

export const SignupScreen = () => {
  const navigation = useNavigation<any>();
  const { showAlert } = useAlert();
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  // Password strength
  const [passwordStrength, setPasswordStrength] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false,
  });

  const checkPasswordStrength = (pwd: string) => {
    setPasswordStrength({
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
    });
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    checkPasswordStrength(text);
  };

  const getStrengthLevel = () => {
    const met = Object.values(passwordStrength).filter(Boolean).length;
    if (met === 0) return { text: 'Weak', width: '0%', color: '#9CA3AF' };
    if (met === 1) return { text: 'Weak', width: '25%', color: '#EF4444' };
    if (met === 2) return { text: 'Fair', width: '50%', color: '#F59E0B' };
    if (met === 3) return { text: 'Good', width: '75%', color: '#3B82F6' };
    return { text: 'Strong', width: '100%', color: '#10B981' };
  };

  const handleSignup = async () => {
    // ==================== WITHOUT AUTH (CURRENT) ====================
    // No validation - just go to home
    setLoading(true);

    // Small delay for better UX
    setTimeout(() => {
      setLoading(false);
      navigation.replace('MainTabs');
    }, 500);
    // ==================== END WITHOUT AUTH ====================

    /* ==================== WITH AUTH (COMMENTED OUT) ====================
    if (!email.trim()) {
      showAlert('Error', 'Please enter your email address', 'error');
      return;
    }

    if (!mobile.trim()) {
      showAlert('Error', 'Please enter your mobile number', 'error');
      return;
    }

    if (!password.trim()) {
      showAlert('Error', 'Please enter a password', 'error');
      return;
    }

    if (!terms) {
      showAlert('Error', 'Please accept the Terms of Service and Privacy Policy', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert('Error', 'Please enter a valid email address', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.register(email, password, email.split('@')[0]);
      
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('isNewUser', 'true');
      await AsyncStorage.setItem('userEmail', email);
      await AsyncStorage.setItem('userMobile', `${countryCode}${mobile}`);
      await AsyncStorage.setItem('userId', response.user.id);

      setLoading(false);
      navigation.navigate('OTPVerification', { email });
    } catch (error: any) {
      setLoading(false);
      const errorMessage = error.message || 'Signup failed. Please try again.';
      showAlert('Signup Failed', errorMessage, 'error');
    }
    ==================== END WITH AUTH ==================== */
  };

  const strength = getStrengthLevel();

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
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => navigation.navigate('Onboarding')}
              style={styles.backButton}
            >
              <ArrowLeft size={20} color={theme.colors.primaryDark} />
            </TouchableOpacity>

            {/* Logo and Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Image
                  source={{
                    uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-a07ff6401f300531fee2.png',
                  }}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <AppText style={styles.title}>Create Your Account</AppText>
              <AppText style={styles.subtitle}>
                Join Asael and start showcasing your talent
              </AppText>
            </View>

            {/* Google Sign Up Button */}
            <TouchableOpacity style={styles.googleButton}>
              <View style={styles.googleIconCircle}>
                <AppText style={styles.googleButtonText}>G</AppText>
              </View>
              <AppText style={styles.googleButtonLabel}>
                Continue with Google
              </AppText>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <AppText style={styles.dividerText}>Or</AppText>
              <View style={styles.dividerLine} />
            </View>

            {/* Form */}
            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <AppText style={styles.label}>Email address</AppText>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Enter your email"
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

              {/* Mobile Input */}
              <View style={styles.inputWrapper}>
                <AppText style={styles.label}>Mobile Number</AppText>
                <View style={styles.mobileRow}>
                  <View
                    style={[styles.inputContainer, styles.countryCodeContainer]}
                  >
                    <TextInput
                      value={countryCode}
                      onChangeText={setCountryCode}
                      style={styles.countryCodeInput}
                      editable={false}
                    />
                  </View>
                  <View
                    style={[styles.inputContainer, styles.mobileInputContainer]}
                  >
                    <TextInput
                      placeholder="Enter 10 digit number"
                      placeholderTextColor="#9CA3AF"
                      value={mobile}
                      onChangeText={text =>
                        setMobile(text.replace(/[^0-9]/g, '').slice(0, 10))
                      }
                      keyboardType="phone-pad"
                      maxLength={10}
                      style={styles.textInput}
                    />
                  </View>
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <AppText style={styles.label}>Password</AppText>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Create a strong password"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={handlePasswordChange}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.textInput}
                    onFocus={() => {}}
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

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <View style={styles.passwordStrength}>
                    <View style={styles.strengthHeader}>
                      <AppText style={styles.strengthLabel}>
                        Password Strength
                      </AppText>
                      <AppText
                        style={[styles.strengthText, { color: strength.color }]}
                      >
                        {strength.text}
                      </AppText>
                    </View>
                    <View style={styles.strengthBar}>
                      <View
                        style={[
                          styles.strengthBarFill,
                          {
                            width: strength.width,
                            backgroundColor: strength.color,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.requirements}>
                      <View style={styles.requirement}>
                        <View
                          style={[
                            styles.requirementDot,
                            passwordStrength.length && styles.requirementDotMet,
                          ]}
                        >
                          {passwordStrength.length && (
                            <Check size={8} color="#10B981" />
                          )}
                        </View>
                        <AppText style={styles.requirementText}>
                          Minimum 8 characters
                        </AppText>
                      </View>
                      <View style={styles.requirement}>
                        <View
                          style={[
                            styles.requirementDot,
                            passwordStrength.uppercase &&
                              styles.requirementDotMet,
                          ]}
                        >
                          {passwordStrength.uppercase && (
                            <Check size={8} color="#10B981" />
                          )}
                        </View>
                        <AppText style={styles.requirementText}>
                          At least one uppercase letter
                        </AppText>
                      </View>
                      <View style={styles.requirement}>
                        <View
                          style={[
                            styles.requirementDot,
                            passwordStrength.number && styles.requirementDotMet,
                          ]}
                        >
                          {passwordStrength.number && (
                            <Check size={8} color="#10B981" />
                          )}
                        </View>
                        <AppText style={styles.requirementText}>
                          At least one number
                        </AppText>
                      </View>
                      <View style={styles.requirement}>
                        <View
                          style={[
                            styles.requirementDot,
                            passwordStrength.special &&
                              styles.requirementDotMet,
                          ]}
                        >
                          {passwordStrength.special && (
                            <Check size={8} color="#10B981" />
                          )}
                        </View>
                        <AppText style={styles.requirementText}>
                          At least one special character
                        </AppText>
                      </View>
                    </View>
                  </View>
                )}
              </View>

              {/* Checkboxes */}
              <TouchableOpacity
                onPress={() => setNewsletter(!newsletter)}
                style={styles.checkboxRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    newsletter && styles.checkboxChecked,
                  ]}
                >
                  {newsletter && (
                    <Check size={12} color={theme.colors.secondary} />
                  )}
                </View>
                <AppText style={styles.checkboxLabel}>
                  Receive news, updates and exclusive deals from Asael
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTerms(!terms)}
                style={styles.checkboxRow}
              >
                <View
                  style={[styles.checkbox, terms && styles.checkboxChecked]}
                >
                  {terms && <Check size={12} color={theme.colors.secondary} />}
                </View>
                <AppText style={styles.checkboxLabel}>
                  I agree to the{' '}
                  <AppText style={styles.linkText}>Terms of Service</AppText>{' '}
                  and <AppText style={styles.linkText}>Privacy Policy</AppText>
                </AppText>
              </TouchableOpacity>

              {/* Create Account Button */}
              <AppButton
                title="Create Account"
                onPress={handleSignup}
                loading={loading}
                disabled={!terms}
                style={styles.createButton}
              />

              {/* Sign In Link */}
              <View style={styles.signinContainer}>
                <AppText style={styles.signinText}>
                  Already have an account?{' '}
                  <AppText
                    style={styles.signinLink}
                    onPress={() => navigation.navigate('Login')}
                  >
                    Sign In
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
  backButton: {
    marginBottom: 32,
  },
  header: {
    marginBottom: 24,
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
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DADCE0',
    borderRadius: 14,
    marginBottom: 24,
    gap: 10,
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
  googleIconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4285F4',
    fontFamily: Platform.OS === 'ios' ? 'Arial' : 'sans-serif-medium',
  },
  googleButtonLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text.primary,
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
    fontWeight: '500',
    color: theme.colors.text.secondary,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.background,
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
  mobileRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countryCodeContainer: {
    width: 96,
    paddingHorizontal: 12,
  },
  countryCodeInput: {
    fontSize: 16,
    color: theme.colors.primaryDark,
    padding: 0,
  },
  mobileInputContainer: {
    flex: 1,
  },
  passwordStrength: {
    marginTop: 12,
    padding: 12,
    backgroundColor: theme.colors.panel,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  strengthBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 12,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  requirements: {
    gap: 6,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  requirementDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requirementDotMet: {
    backgroundColor: '#10B981',
  },
  requirementText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  createButton: {
    marginTop: 8,
    marginBottom: 16,
  },
  signinContainer: {
    alignItems: 'center',
  },
  signinText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  signinLink: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
});

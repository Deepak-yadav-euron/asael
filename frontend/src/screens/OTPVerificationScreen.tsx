/**
 * OTP Verification Screen
 * Matches design exactly - Screen 5
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { useAlert } from '../context/AlertContext';
import { theme } from '../theme/theme';
import { Mail, Phone } from 'lucide-react-native';

export const OTPVerificationScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { showAlert } = useAlert();
  const identifier = route.params?.email || route.params?.identifier || '';
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [resendAttempts, setResendAttempts] = useState(3);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedOtp = value.slice(0, 6).split('');
      const newOtp = [...otp];
      pastedOtp.forEach((char, i) => {
        if (i < 6 && /^\d$/.test(char)) {
          newOtp[i] = char;
        }
      });
      setOtp(newOtp);
      const lastIndex = Math.min(pastedOtp.length - 1, 5);
      inputRefs.current[lastIndex]?.focus();
      return;
    }

    if (!/^\d$/.test(value) && value !== '') {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      showAlert('Error', 'Please enter the complete 6-digit code', 'error');
      return;
    }

    setLoading(true);

    try {
      const { authApi } = await import('../utils/api');
      if (!identifier) {
        showAlert('Error', 'Identifier not found. Please try again.', 'error');
        setLoading(false);
        return;
      }

      const response = await authApi.verifyOtp(identifier, otpString);

      setLoading(false);
      showAlert('Success', 'OTP verified successfully!', 'success');

      // Auth data is now stored in AsyncStorage
      // AppNavigator will automatically detect the login within 3 seconds
      // and switch from AuthNavigator to MainNavigator
      // No manual navigation needed - the AppNavigator handles it automatically
    } catch (error: any) {
      setLoading(false);
      showAlert('Error', error.message || 'Invalid code. Please try again.', 'error');
      // Clear OTP
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    if (resendAttempts <= 0) {
      showAlert('Error', 'Maximum attempts reached. Please contact support.', 'error');
      return;
    }

    if (!identifier) {
      showAlert('Error', 'Identifier not found. Please try again.', 'error');
      return;
    }

    try {
      const { authApi } = await import('../utils/api');
      await authApi.sendOtp(identifier);
      setResendAttempts(resendAttempts - 1);
      setCountdown(60);
      showAlert('Success', 'New code sent successfully!', 'success');
    } catch (error: any) {
      showAlert('Error', error.message || 'Failed to resend OTP. Please try again.', 'error');
    }
  };

  const isOtpComplete = otp.every((digit) => digit !== '');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Back Button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <AppText style={styles.backButtonText}>←</AppText>
        </TouchableOpacity>

        {/* Icon and Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Mail size={32} color={theme.colors.primaryDark} />
          </View>
          <AppText style={styles.title}>Verify Your Account</AppText>
          <AppText style={styles.subtitle}>
            Enter the 6-digit code sent to{'\n'}
            <AppText style={styles.emailText}>{identifier || 'your email/phone'}</AppText>
          </AppText>
        </View>

        {/* OTP Inputs */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              style={[
                styles.otpInput,
                digit && styles.otpInputFilled,
              ]}
              value={digit}
              onChangeText={(value) => handleOtpChange(index, value)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Timer/Resend */}
        <View style={styles.timerContainer}>
          {countdown > 0 ? (
            <AppText style={styles.timerText}>
              Resend code in <AppText style={styles.timerBold}>{formatTime(countdown)}</AppText>
            </AppText>
          ) : (
            <View>
              <AppText style={styles.resendText}>
                Didn't receive code?{' '}
                <AppText style={styles.resendLink} onPress={handleResend}>
                  Resend
                </AppText>
              </AppText>
              {resendAttempts > 0 && (
                <AppText style={styles.attemptsText}>
                  Attempts remaining: <AppText style={styles.attemptsBold}>{resendAttempts}</AppText>
                </AppText>
              )}
            </View>
          )}
        </View>

        {/* Verify Button */}
        <AppButton
          title="Verify"
          onPress={handleVerify}
          loading={loading}
          disabled={!isOtpComplete}
          style={[
            styles.verifyButton,
            !isOtpComplete && styles.verifyButtonDisabled,
          ]}
        />

        {/* Support Links */}
        <View style={styles.supportContainer}>
          <AppText style={styles.supportText}>Having trouble?</AppText>
          <View style={styles.supportLinks}>
            <TouchableOpacity style={styles.supportLink}>
              <Phone size={16} color={theme.colors.primary} />
              <AppText style={styles.supportLinkText}>Call Support</AppText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.supportLink}>
              <Mail size={16} color={theme.colors.primary} />
              <AppText style={styles.supportLinkText}>Email Support</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  backButton: {
    marginBottom: 32,
  },
  backButtonText: {
    fontSize: 20,
    color: theme.colors.primaryDark,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: theme.colors.panel,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    ...theme.shadows.lg,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  otpInput: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.panel,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  otpInputFilled: {
    borderColor: theme.colors.secondary,
    backgroundColor: '#EFF6FF',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  timerText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  timerBold: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  resendText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  attemptsText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  attemptsBold: {
    fontSize: 12,
    fontWeight: '600',
  },
  verifyButton: {
    marginBottom: 16,
  },
  verifyButtonDisabled: {
    opacity: 0.5,
  },
  supportContainer: {
    alignItems: 'center',
    marginTop: 'auto',
    paddingBottom: 32,
  },
  supportText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  supportLinks: {
    flexDirection: 'row',
    gap: 32,
  },
  supportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  supportLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
});


/**
 * Logout screen
 * Confirmation screen for logout action
 */

import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { theme } from '../theme/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LogoutScreen = () => {
  const navigation = useNavigation<any>();

  const handleLogout = async () => {
    try {
      // Clear all stored data
      await AsyncStorage.multiRemove([
        'isLoggedIn',
        'isNewUser',
        'userEmail',
        'userName',
        'dob',
        'categories',
        'location',
        'contact',
        'jobType',
      ]);

      // Navigate to auth stack
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <AppText variant="h2" style={styles.title}>
          Logout
        </AppText>
        <AppText
          variant="body"
          color={theme.colors.textSecondary}
          style={styles.message}
        >
          Are you sure you want to logout? You'll need to sign in again to
          access your account.
        </AppText>

        <View style={styles.buttons}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={handleCancel}
            style={styles.button}
          />
          <AppButton
            title="Logout"
            variant="secondary"
            onPress={handleLogout}
            style={[styles.button, { marginTop: theme.spacing.md }]}
          />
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
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  message: {
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  buttons: {},
  button: {
    width: '100%',
  },
});

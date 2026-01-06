/**
 * Storage utilities
 * AsyncStorage helpers for app data persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'authToken';

// Auth token functions (exported separately for apiClient)
export async function setAuthToken(token: string): Promise<void> {
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
}

export async function removeAuthToken(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}

export const storage = {
  // Auth
  async setIsLoggedIn(value: boolean): Promise<void> {
    await AsyncStorage.setItem('isLoggedIn', value.toString());
  },

  async getIsLoggedIn(): Promise<boolean> {
    const value = await AsyncStorage.getItem('isLoggedIn');
    return value === 'true';
  },

  async setIsNewUser(value: boolean): Promise<void> {
    await AsyncStorage.setItem('isNewUser', value.toString());
  },

  async getIsNewUser(): Promise<boolean> {
    const value = await AsyncStorage.getItem('isNewUser');
    return value === 'true';
  },

  // User data
  async setUserId(id: string): Promise<void> {
    await AsyncStorage.setItem('userId', id);
  },

  async getUserId(): Promise<string | null> {
    return await AsyncStorage.getItem('userId');
  },

  async setUserEmail(email: string): Promise<void> {
    await AsyncStorage.setItem('userEmail', email);
  },

  async getUserEmail(): Promise<string | null> {
    return await AsyncStorage.getItem('userEmail');
  },

  async setUserName(name: string): Promise<void> {
    await AsyncStorage.setItem('userName', name);
  },

  async getUserName(): Promise<string | null> {
    return await AsyncStorage.getItem('userName');
  },

  // Clear all
  async clearAll(): Promise<void> {
    await AsyncStorage.clear();
  },
};


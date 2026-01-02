/**
 * Root app navigator
 * Simple auth check: if logged in -> MainNavigator, else -> AuthNavigator
 */

import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNBootSplash from 'react-native-bootsplash';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { authApi } from '../utils/api';
import { authEvents } from '../utils/authEvents';

export const AppNavigator = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false); // Skip splash on logout
  const isCheckingRef = React.useRef(false); // Prevent concurrent checks

  const checkAuth = async (skipSplash = false) => {
    // Prevent concurrent auth checks
    if (isCheckingRef.current) {
      console.log('[AppNavigator] Auth check already in progress, skipping...');
      return;
    }

    isCheckingRef.current = true;

    try {
      const token = await AsyncStorage.getItem('authToken');
      const isLoggedInStorage = await AsyncStorage.getItem('isLoggedIn');

      console.log('[AppNavigator] Auth check - token:', token ? 'exists' : 'missing', 'isLoggedIn:', isLoggedInStorage);

      // If no token, user is not logged in
      if (!token || isLoggedInStorage !== 'true') {
        console.log('[AppNavigator] Not logged in, showing AuthNavigator');
        setIsLoggedIn(false);
        setIsLoading(false);
        if (skipSplash) {
          console.log('[AppNavigator] Setting showLogin to true');
          setShowLogin(true);
        }
        return;
      }

      // Verify token with backend
      try {
        console.log('[AppNavigator] Verifying token with backend...');
        await authApi.getMe();
        console.log('[AppNavigator] Token valid, showing MainNavigator');
        setIsLoggedIn(true);
        setIsLoading(false);
        setShowLogin(false);
      } catch (error) {
        // Token invalid, clear storage and logout
        console.log('[AppNavigator] Token invalid, clearing storage');
        await AsyncStorage.multiRemove([
          'isLoggedIn',
          'authToken',
          'userId',
          'userEmail',
          'userName',
          'userMobile',
          'isNewUser',
          'isVerified',
        ]);
        setIsLoggedIn(false);
        setIsLoading(false);
        if (skipSplash) {
          setShowLogin(true);
        }
      }
    } catch (error) {
      console.error('[AppNavigator] Auth check error:', error);
      setIsLoggedIn(false);
      setIsLoading(false);
    } finally {
      isCheckingRef.current = false;
      // Hide splash screen after initial check
      setTimeout(() => {
        RNBootSplash.hide({ fade: true }).catch(() => {});
      }, 100);
    }
  };

  useEffect(() => {
    // Initial auth check
    checkAuth(false);

    // Listen for auth events (login/logout)
    const unsubscribe = authEvents.on(() => {
      console.log('[AppNavigator] Auth event received, immediately updating state...');
      // Immediately set logged out state - don't wait for checkAuth
      setIsLoggedIn(false);
      setShowLogin(true);
      // Then verify with checkAuth
      checkAuth(true);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  console.log('[AppNavigator] Render - isLoggedIn:', isLoggedIn, 'showLogin:', showLogin);

  return (
    <NavigationContainer>
      {isLoggedIn ? (
        <MainNavigator key="main" />
      ) : (
        <AuthNavigator key={showLogin ? "login" : "splash"} showLogin={showLogin} />
      )}
    </NavigationContainer>
  );
};

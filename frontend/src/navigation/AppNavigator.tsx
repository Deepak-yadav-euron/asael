/**
 * Root app navigator
 * NO AUTH REQUIRED - Direct flow to app
 * Flow: Splash -> Onboarding (with skip) -> Home
 * 
 * TO RESTORE AUTH:
 * - Uncomment the code block marked "WITH AUTH"
 * - Comment out the code block marked "WITHOUT AUTH"
 * - Uncomment the MainNavigator import
 */

import React, { useRef } from 'react';
// import React, { useState, useEffect, useRef } from 'react'; // WITH AUTH: Uncomment this line
import { NavigationContainer } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage'; // WITH AUTH: Uncomment this line
import RNBootSplash from 'react-native-bootsplash';
import { AuthNavigator } from './AuthNavigator';
// import { MainNavigator } from './MainNavigator'; // WITH AUTH: Uncomment this line

export const AppNavigator = () => {
  // ==================== WITHOUT AUTH (CURRENT) ====================
  const splashHidden = useRef(false);

  const hideSplashOnce = () => {
    if (!splashHidden.current) {
      splashHidden.current = true;
      // Use requestAnimationFrame to ensure UI is ready
      requestAnimationFrame(() => {
        RNBootSplash.hide({ fade: true }).catch(() => {
          // Ignore errors - splash might already be hidden
        });
      });
    }
  };

  const handleNavigationReady = () => {
    // Hide native splash once navigation is ready
    setTimeout(() => {
      hideSplashOnce();
    }, 100);
  };

  // Show AuthNavigator which contains the full app flow
  // No authentication required - users can skip directly to home
  return (
    <NavigationContainer onReady={handleNavigationReady}>
      <AuthNavigator />
    </NavigationContainer>
  );
  // ==================== END WITHOUT AUTH ====================

  /* ==================== WITH AUTH (COMMENTED OUT) ====================
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const splashHidden = useRef(false);
  const navigationReady = useRef(false);

  const hideSplashOnce = () => {
    if (!splashHidden.current) {
      splashHidden.current = true;
      // Use requestAnimationFrame to ensure UI is ready
      requestAnimationFrame(() => {
        RNBootSplash.hide({ fade: true }).catch(() => {
          // Ignore errors - splash might already be hidden
        });
      });
    }
  };

  const checkAuthState = async (isInitialCheck = false) => {
    try {
      const loggedIn = await AsyncStorage.getItem('isLoggedIn');
      setIsLoggedIn(loggedIn === 'true');
      
      if (isInitialCheck) {
        setIsLoading(false);
        // Hide native splash after initial auth check and navigation is ready
        // The custom SplashScreen will handle its own navigation
        setTimeout(() => {
          if (navigationReady.current) {
            hideSplashOnce();
          }
        }, 100);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      if (isInitialCheck) {
        setIsLoading(false);
        setTimeout(() => {
          if (navigationReady.current) {
            hideSplashOnce();
          }
        }, 100);
      }
    }
  };

  useEffect(() => {
    // Initial auth check
    checkAuthState(true);
    
    // Re-check auth state periodically to catch login/logout changes (but don't hide splash)
    const interval = setInterval(() => {
      checkAuthState(false);
    }, 1000); // Check every second for faster response
    
    return () => clearInterval(interval);
  }, []);

  const handleNavigationReady = () => {
    navigationReady.current = true;
    // Hide native splash once navigation is ready and auth check is done
    if (!isLoading) {
      hideSplashOnce();
    }
  };

  // Always show a navigator - AuthNavigator will show SplashScreen initially
  // Don't return null, as that prevents the SplashScreen from showing
  return (
    <NavigationContainer onReady={handleNavigationReady}>
      {isLoggedIn ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
  ==================== END WITH AUTH ==================== */
};


/**
 * Real API Client
 * Connects to backend API
 * 
 * CONFIGURATION FOR PHYSICAL DEVICES:
 * ====================================
 * 1. Find your computer's IP address:
 *    - Windows: Run `ipconfig` in PowerShell/CMD, look for "IPv4 Address"
 *    - Mac/Linux: Run `ifconfig` or `ip addr`, look for your WiFi/Ethernet IP (usually 192.168.x.x)
 * 
 * 2. Update DEVICE_IP below with your computer's IP address
 * 
 * 3. Make sure:
 *    - Your phone and computer are on the SAME WiFi network
 *    - Backend server is running (npm run dev in backend folder)
 *    - Windows Firewall allows connections on port 4000
 * 
 * 4. For Android Emulator: Use 10.0.2.2 (already configured)
 *    For iOS Simulator: Use localhost (already configured)
 *    For Physical Device: Use your computer's IP (update DEVICE_IP below)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ⚠️ IMPORTANT: Update this with your computer's local network IP address
// Current IP detected: 192.168.1.36
// If your IP changes, update this value
const DEVICE_IP = '10.154.49.158';

const getApiBaseUrl = () => {
  if (__DEV__) {
    // Check if we're in an emulator/simulator or physical device
    // For physical devices, we need to use the computer's local network IP
    // For emulators/simulators, we use special addresses
    
    // You can override this by setting an environment variable or config
    // For now, we'll detect based on platform and use appropriate defaults
    
    if (Platform.OS === 'android') {
      // Check if we should use device IP (for physical device) or emulator IP
      // For physical Android device, use your computer's IP
      // For Android emulator, use 10.0.2.2
      // TODO: Add runtime detection or config option
      return `http://${DEVICE_IP}:4000/api/v1`;
    } else {
      // iOS: For simulator use localhost, for physical device use computer IP
      // TODO: Add runtime detection or config option
      return `http://${DEVICE_IP}:4000/api/v1`;
    }
  }
  // Production URL
  return 'https://your-production-api.com/api/v1';
};

const API_BASE_URL = getApiBaseUrl();

interface ApiResponse<T> {
  data: T;
  statusCode: number;
  message: string;
  success: boolean;
}

class ApiClient {
  private async getHeaders(): Promise<Record<string, string>> {
    const token = await AsyncStorage.getItem('authToken');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = await this.getHeaders();

    // Log the request URL in development for debugging
    if (__DEV__) {
      console.log(`[API] ${options.method || 'GET'} ${url}`);
    }

    try {
      // Create an AbortController for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data: ApiResponse<T> = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data.data;
    } catch (error: any) {
      // Enhanced error logging for network issues
      if (error.name === 'AbortError' || error.message?.includes('timeout')) {
        console.error(`[API] Request timeout: ${url}`);
        throw new Error('Request timeout. Please check your network connection and ensure the backend server is running.');
      } else if (error.message?.includes('Network request failed') || error.message?.includes('Failed to fetch')) {
        console.error(`[API] Network error: ${url}`);
        console.error(`[API] Make sure:`);
        console.error(`[API] 1. Backend server is running on port 4000`);
        console.error(`[API] 2. Your device and computer are on the same WiFi network`);
        console.error(`[API] 3. The IP address in apiClient.ts (${DEVICE_IP}) matches your computer's IP`);
        console.error(`[API] 4. Firewall allows connections on port 4000`);
        throw new Error(`Network request failed. Check that the backend is running and accessible at ${API_BASE_URL}`);
      } else {
        console.error('[API] Error:', error);
        throw error;
      }
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();


/**
 * Simple event emitter for auth state changes
 * Allows immediate auth checks when logout/login happens
 */

type AuthEventCallback = () => void;

class AuthEventEmitter {
  private listeners: AuthEventCallback[] = [];

  on(callback: AuthEventCallback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  emit() {
    this.listeners.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in auth event callback:', error);
      }
    });
  }
}

export const authEvents = new AuthEventEmitter();


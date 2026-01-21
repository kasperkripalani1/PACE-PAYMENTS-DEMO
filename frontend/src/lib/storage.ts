/**
 * Safe storage utility with fallback to sessionStorage and in-memory storage
 * Handles environments where localStorage is unavailable (private browsing, etc.)
 */

type StorageType = 'localStorage' | 'sessionStorage' | 'memory';

class SafeStorage {
  private storageType: StorageType = 'memory';
  private memoryStorage: Map<string, string> = new Map();

  constructor() {
    this.detectStorage();
  }

  private detectStorage(): void {
    // Try localStorage first
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      this.storageType = 'localStorage';
      return;
    } catch {
      // localStorage not available
    }

    // Try sessionStorage as fallback
    try {
      const testKey = '__storage_test__';
      sessionStorage.setItem(testKey, 'test');
      sessionStorage.removeItem(testKey);
      this.storageType = 'sessionStorage';
      return;
    } catch {
      // sessionStorage not available
    }

    // Fall back to memory storage
    this.storageType = 'memory';
    console.warn('Both localStorage and sessionStorage are unavailable. Using in-memory storage (data will be lost on page refresh).');
  }

  getItem(key: string): string | null {
    try {
      switch (this.storageType) {
        case 'localStorage':
          return localStorage.getItem(key);
        case 'sessionStorage':
          return sessionStorage.getItem(key);
        case 'memory':
          return this.memoryStorage.get(key) || null;
      }
    } catch (error) {
      console.error('Error reading from storage:', error);
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          localStorage.setItem(key, value);
          break;
        case 'sessionStorage':
          sessionStorage.setItem(key, value);
          break;
        case 'memory':
          this.memoryStorage.set(key, value);
          break;
      }
    } catch (error) {
      console.error('Error writing to storage:', error);
      // If primary storage fails, try to fall back
      if (this.storageType !== 'memory') {
        this.storageType = 'memory';
        this.memoryStorage.set(key, value);
      }
    }
  }

  removeItem(key: string): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          localStorage.removeItem(key);
          break;
        case 'sessionStorage':
          sessionStorage.removeItem(key);
          break;
        case 'memory':
          this.memoryStorage.delete(key);
          break;
      }
    } catch (error) {
      console.error('Error removing from storage:', error);
    }
  }

  clear(): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          localStorage.clear();
          break;
        case 'sessionStorage':
          sessionStorage.clear();
          break;
        case 'memory':
          this.memoryStorage.clear();
          break;
      }
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  getStorageType(): StorageType {
    return this.storageType;
  }

  isAvailable(): boolean {
    return this.storageType !== 'memory';
  }
}

// Export singleton instance
export const storage = new SafeStorage();

// Helper functions for common operations
export const getStoredToken = (): string | null => {
  return storage.getItem('auth-token');
};

export const setStoredToken = (token: string): void => {
  storage.setItem('auth-token', token);
};

export const removeStoredToken = (): void => {
  storage.removeItem('auth-token');
};

export const getStoredUser = (): string | null => {
  return storage.getItem('auth-user');
};

export const setStoredUser = (user: string): void => {
  storage.setItem('auth-user', user);
};

export const removeStoredUser = (): void => {
  storage.removeItem('auth-user');
};

export const clearAuthStorage = (): void => {
  removeStoredToken();
  removeStoredUser();
};

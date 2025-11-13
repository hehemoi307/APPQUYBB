import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService, handleApiResponse } from './apiService';

export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user' | 'guest';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  fullName?: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RegisterResponse {
  user: User;
  tokens: AuthTokens;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  fullName?: string;
}

class ApiAuthService {
  private readonly STORAGE_KEYS = {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
    EXPIRES_AT: 'expires_at',
  };

  constructor() {
    this.initializeAuth();
  }

  private async initializeAuth(): Promise<void> {
    try {
      const token = await this.getStoredToken();
      if (token) {
        apiService.setAuthToken(token);
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
    }
  }

  // Store authentication data
  private async storeAuthData(tokens: AuthTokens, user: User): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        [this.STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken],
        [this.STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken],
        [this.STORAGE_KEYS.USER_DATA, JSON.stringify(user)],
        [this.STORAGE_KEYS.EXPIRES_AT, (Date.now() + tokens.expiresIn * 1000).toString()],
      ]);
      
      // Set token for API service
      apiService.setAuthToken(tokens.accessToken);
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw new Error('Failed to store authentication data');
    }
  }

  // Get stored token
  private async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
    } catch (error) {
      console.error('Error getting stored token:', error);
      return null;
    }
  }

  // Get stored user data
  async getStoredUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(this.STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting stored user:', error);
      return null;
    }
  }

  // Check if token is expired
  private async isTokenExpired(): Promise<boolean> {
    try {
      const expiresAt = await AsyncStorage.getItem(this.STORAGE_KEYS.EXPIRES_AT);
      if (!expiresAt) return true;
      
      return Date.now() >= parseInt(expiresAt);
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  }

  // Clear stored authentication data
  private async clearAuthData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(this.STORAGE_KEYS));
      apiService.setAuthToken(null);
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<{ success: boolean; data?: LoginResponse; error?: string }> {
    try {
      const response = await apiService.post<LoginResponse>('/auth/login', credentials, { requireAuth: false });
      
      if (response.success && response.data) {
        await this.storeAuthData(response.data.tokens, response.data.user);
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error?.message || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Login failed' };
    }
  }

  // Register user
  async register(userData: RegisterData): Promise<{ success: boolean; data?: RegisterResponse; error?: string }> {
    try {
      const response = await apiService.post<RegisterResponse>('/auth/register', userData, { requireAuth: false });
      
      if (response.success && response.data) {
        await this.storeAuthData(response.data.tokens, response.data.user);
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error?.message || 'Registration failed' };
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      return { success: false, error: error.message || 'Registration failed' };
    }
  }

  // Refresh token
  async refreshToken(): Promise<{ success: boolean; data?: AuthTokens; error?: string }> {
    try {
      const refreshToken = await AsyncStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      
      if (!refreshToken) {
        return { success: false, error: 'No refresh token available' };
      }

      const response = await apiService.post<AuthTokens>(
        '/auth/refresh',
        { refreshToken },
        { requireAuth: false }
      );
      
      if (response.success && response.data) {
        const user = await this.getStoredUser();
        if (user) {
          await this.storeAuthData(response.data, user);
        }
        return { success: true, data: response.data };
      } else {
        await this.clearAuthData();
        return { success: false, error: response.error?.message || 'Token refresh failed' };
      }
    } catch (error: any) {
      console.error('Token refresh error:', error);
      await this.clearAuthData();
      return { success: false, error: error.message || 'Token refresh failed' };
    }
  }

  // Logout user
  async logout(): Promise<{ success: boolean; error?: string }> {
    try {
      const refreshToken = await AsyncStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      
      if (refreshToken) {
        // Call logout API to invalidate refresh token
        await apiService.post('/auth/logout', { refreshToken });
      }
      
      await this.clearAuthData();
      return { success: true };
    } catch (error: any) {
      console.error('Logout error:', error);
      // Clear data anyway
      await this.clearAuthData();
      return { success: false, error: error.message || 'Logout failed' };
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<{ success: boolean; data?: User; error?: string }> {
    try {
      // Check if token is expired
      if (await this.isTokenExpired()) {
        const refreshResult = await this.refreshToken();
        if (!refreshResult.success) {
          await this.clearAuthData();
          return { success: false, error: 'Session expired' };
        }
      }

      const response = await apiService.get<User>('/users/profile');
      
      if (response.success && response.data) {
        // Update stored user data
        await AsyncStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error?.message || 'Failed to get user profile' };
      }
    } catch (error: any) {
      console.error('Get current user error:', error);
      return { success: false, error: error.message || 'Failed to get user profile' };
    }
  }

  // Update user profile
  async updateUser(updates: Partial<User>): Promise<{ success: boolean; data?: User; error?: string }> {
    try {
      const response = await apiService.put<User>('/users/profile', updates);
      
      if (response.success && response.data) {
        // Update stored user data
        await AsyncStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error?.message || 'Failed to update profile' };
      }
    } catch (error: any) {
      console.error('Update user error:', error);
      return { success: false, error: error.message || 'Failed to update profile' };
    }
  }

  // Upload avatar
  async uploadAvatar(imageUri: string): Promise<{ success: boolean; data?: { avatar: string }; error?: string }> {
    try {
      // Convert image URI to blob for upload
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      const uploadResponse = await apiService.uploadFile<{ avatar: string }>('/users/upload-avatar', blob);
      
      if (uploadResponse.success && uploadResponse.data) {
        // Update user data with new avatar
        const user = await this.getStoredUser();
        if (user) {
          user.avatar = uploadResponse.data.avatar;
          await AsyncStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(user));
        }
        return { success: true, data: uploadResponse.data };
      } else {
        return { success: false, error: uploadResponse.error?.message || 'Failed to upload avatar' };
      }
    } catch (error: any) {
      console.error('Upload avatar error:', error);
      return { success: false, error: error.message || 'Failed to upload avatar' };
    }
  }

  // Check authentication status
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getStoredToken();
      if (!token) return false;
      
      // Check if token is expired
      if (await this.isTokenExpired()) {
        const refreshResult = await this.refreshToken();
        return refreshResult.success;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking authentication status:', error);
      return false;
    }
  }

  // Permission checking methods (same as before)
  isSuperAdmin(user: User | null): boolean {
    return user?.role === 'super_admin';
  }

  isAdmin(user: User | null): boolean {
    return user?.role === 'admin' || this.isSuperAdmin(user);
  }

  isManager(user: User | null): boolean {
    return user?.role === 'manager' || this.isAdmin(user);
  }

  isUser(user: User | null): boolean {
    return user?.role === 'user' || this.isManager(user);
  }

  isGuest(user: User | null): boolean {
    return user?.role === 'guest' || user === null;
  }

  canCreate(user: User | null): boolean {
    return this.isUser(user);
  }

  canEdit(user: User | null, resourceOwnerId?: string): boolean {
    if (this.isAdmin(user)) return true;
    if (this.isUser(user) && user && resourceOwnerId) {
      return user.id === resourceOwnerId;
    }
    return false;
  }

  canDelete(user: User | null, resourceOwnerId?: string): boolean {
    if (this.isAdmin(user)) return true;
    if (this.isUser(user) && user && resourceOwnerId) {
      return user.id === resourceOwnerId;
    }
    return false;
  }

  canManageUsers(user: User | null): boolean {
    return this.isAdmin(user);
  }

  canViewReports(user: User | null): boolean {
    return this.isManager(user);
  }

  canModifySettings(user: User | null): boolean {
    return this.isAdmin(user);
  }
}

// Create singleton instance
export const apiAuthService = new ApiAuthService();
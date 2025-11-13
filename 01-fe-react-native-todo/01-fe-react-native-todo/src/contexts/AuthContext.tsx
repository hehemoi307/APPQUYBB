import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthService, User, AuthState } from '../services/authService';

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: { username: string; email: string; password: string; fullName: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
  isManager: () => boolean;
  isUser: () => boolean;
  isGuest: () => boolean;
  canCreate: (resourceType?: string) => Promise<boolean>;
  canEdit: (resourceUserId?: string) => Promise<boolean>;
  canDelete: (resourceUserId?: string) => Promise<boolean>;
  canManageUsers: () => Promise<boolean>;
  canViewReports: () => Promise<boolean>;
  canModifySettings: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // Initialize authentication state
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const currentUser = await AuthService.getCurrentUser();
      setAuthState({
        isAuthenticated: !!currentUser,
        user: currentUser,
        loading: false,
      });
    } catch (error) {
      console.log('Initialize auth error:', error);
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
    }
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await AuthService.login(username, password);
      
      if (result.success && result.user) {
        setAuthState({
          isAuthenticated: true,
          user: result.user,
          loading: false,
        });
      }
      
      return result;
    } catch (error) {
      console.log('Login error:', error);
      return { success: false, error: 'Lỗi đăng nhập' };
    }
  };

  const register = async (userData: { username: string; email: string; password: string; fullName: string }): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await AuthService.register(userData);
      
      if (result.success && result.user) {
        setAuthState({
          isAuthenticated: true,
          user: result.user,
          loading: false,
        });
      }
      
      return result;
    } catch (error) {
      console.log('Register error:', error);
      return { success: false, error: 'Lỗi đăng ký' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await AuthService.logout();
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  const updateUser = async (userData: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await AuthService.updateUser(userData);
      
      if (result.success && result.user) {
        setAuthState(prev => ({
          ...prev,
          user: result.user!,
        }));
      }
      
      return result;
    } catch (error) {
      console.log('Update user error:', error);
      return { success: false, error: 'Lỗi cập nhật thông tin' };
    }
  };

  const isSuperAdmin = (): boolean => {
    return authState.user?.role === 'super_admin';
  };

  const isAdmin = (): boolean => {
    return ['admin', 'super_admin'].includes(authState.user?.role || '');
  };

  const isManager = (): boolean => {
    return ['manager', 'admin', 'super_admin'].includes(authState.user?.role || '');
  };

  const isUser = (): boolean => {
    return ['user', 'manager', 'admin', 'super_admin'].includes(authState.user?.role || '');
  };

  const isGuest = (): boolean => {
    return !authState.user || authState.user?.role === 'guest';
  };

  const canCreate = async (resourceType?: string): Promise<boolean> => {
    return await AuthService.canCreate(resourceType);
  };

  const canEdit = async (resourceUserId?: string): Promise<boolean> => {
    return await AuthService.canEdit(resourceUserId);
  };

  const canDelete = async (resourceUserId?: string): Promise<boolean> => {
    return await AuthService.canDelete(resourceUserId);
  };

  const canManageUsers = async (): Promise<boolean> => {
    return await AuthService.canManageUsers();
  };

  const canViewReports = async (): Promise<boolean> => {
    return await AuthService.canViewReports();
  };

  const canModifySettings = async (): Promise<boolean> => {
    return await AuthService.canModifySettings();
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    isSuperAdmin,
    isAdmin,
    isManager,
    isUser,
    isGuest,
    canCreate,
    canEdit,
    canDelete,
    canManageUsers,
    canViewReports,
    canModifySettings,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
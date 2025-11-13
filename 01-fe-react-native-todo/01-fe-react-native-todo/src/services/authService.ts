import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user' | 'guest';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar?: string;
  fullName?: string;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

// Mock users for demo
const DEMO_USERS: User[] = [
  {
    id: '1',
    username: 'superadmin',
    email: 'superadmin@travel.com',
    role: 'super_admin',
    fullName: 'Super Administrator',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    username: 'admin',
    email: 'admin@travel.com',
    role: 'admin',
    fullName: 'Administrator',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    username: 'manager',
    email: 'manager@travel.com',
    role: 'manager',
    fullName: 'Manager',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    username: 'user1',
    email: 'user@travel.com',
    role: 'user',
    fullName: 'Regular User',
    createdAt: new Date().toISOString(),
  },
];

const AUTH_STORAGE_KEY = 'travel_app_auth';
const USER_STORAGE_KEY = 'travel_app_user';

export class AuthService {
  
  // Đăng nhập
  static async login(username: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // Demo: Simple authentication
      let user: User | undefined;
      
      const credentials: { [key: string]: string } = {
        'superadmin': 'super123',
        'admin': 'admin123',
        'manager': 'manager123',
        'user1': 'user123'
      };

      if (credentials[username] && credentials[username] === password) {
        user = DEMO_USERS.find(u => u.username === username);
      }

      if (user) {
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        
        return { success: true, user };
      } else {
        return { success: false, error: 'Tên đăng nhập hoặc mật khẩu không đúng' };
      }
    } catch (error) {
      console.log('Login error:', error);
      return { success: false, error: 'Lỗi đăng nhập' };
    }
  }

  // Đăng ký
  static async register(userData: {
    username: string;
    email: string;
    password: string;
    fullName: string;
  }): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // Validation
      if (!this.validateUsername(userData.username)) {
        return { success: false, error: 'Tên đăng nhập không hợp lệ (tối thiểu 3 ký tự, chỉ chữ và số)' };
      }

      if (!this.validateEmail(userData.email)) {
        return { success: false, error: 'Email không hợp lệ' };
      }

      if (!this.validatePassword(userData.password)) {
        return { success: false, error: 'Mật khẩu phải có tối thiểu 6 ký tự' };
      }

      if (!userData.fullName.trim()) {
        return { success: false, error: 'Họ và tên không được để trống' };
      }

      // Kiểm tra username đã tồn tại
      const existingUser = DEMO_USERS.find(u => u.username === userData.username);
      if (existingUser) {
        return { success: false, error: 'Tên đăng nhập đã tồn tại' };
      }

      // Kiểm tra email đã tồn tại
      const existingEmail = DEMO_USERS.find(u => u.email === userData.email);
      if (existingEmail) {
        return { success: false, error: 'Email đã được sử dụng' };
      }

      // Tạo user mới với role mặc định là 'user'
      const newUser: User = {
        id: (DEMO_USERS.length + 1).toString(),
        username: userData.username,
        email: userData.email,
        fullName: userData.fullName,
        role: 'user',
        createdAt: new Date().toISOString(),
      };

      // Thêm vào danh sách users (trong thực tế sẽ lưu vào database)
      DEMO_USERS.push(newUser);

      // Tự động đăng nhập sau khi đăng ký thành công
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));

      return { success: true, user: newUser };
    } catch (error) {
      console.log('Register error:', error);
      return { success: false, error: 'Lỗi đăng ký' };
    }
  }

  // Đăng xuất
  static async logout(): Promise<void> {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.log('Logout error:', error);
    }
  }

  // Kiểm tra trạng thái đăng nhập
  static async getCurrentUser(): Promise<User | null> {
    try {
      const isAuth = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      const userStr = await AsyncStorage.getItem(USER_STORAGE_KEY);
      
      if (isAuth === 'true' && userStr) {
        return JSON.parse(userStr) as User;
      }
      
      return null;
    } catch (error) {
      console.log('Get current user error:', error);
      return null;
    }
  }

  // Cập nhật thông tin user
  static async updateUser(updatedUser: Partial<User>): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Chưa đăng nhập' };
      }

      const newUser: User = { ...currentUser, ...updatedUser };
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      
      return { success: true, user: newUser };
    } catch (error) {
      console.log('Update user error:', error);
      return { success: false, error: 'Lỗi cập nhật thông tin' };
    }
  }

  // Kiểm tra các quyền hạn
  static async isSuperAdmin(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user?.role === 'super_admin';
    } catch (error) {
      return false;
    }
  }

  static async isAdmin(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user?.role === 'admin' || user?.role === 'super_admin';
    } catch (error) {
      return false;
    }
  }

  static async isManager(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return ['manager', 'admin', 'super_admin'].includes(user?.role || '');
    } catch (error) {
      return false;
    }
  }

  static async isUser(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return ['user', 'manager', 'admin', 'super_admin'].includes(user?.role || '');
    } catch (error) {
      return false;
    }
  }

  static async isGuest(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return !user || user?.role === 'guest';
    } catch (error) {
      return true;
    }
  }

  // Kiểm tra các quyền hành động
  static async canCreate(resourceType?: string): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) return false;

      // Guest không được tạo gì
      if (currentUser.role === 'guest') return false;

      // User được tạo hầu hết
      return ['user', 'manager', 'admin', 'super_admin'].includes(currentUser.role);
    } catch (error) {
      return false;
    }
  }

  static async canEdit(resourceUserId?: string): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) return false;

      // Super Admin và Admin có thể edit tất cả
      if (['super_admin', 'admin'].includes(currentUser.role)) return true;

      // Manager có thể edit của user
      if (currentUser.role === 'manager') {
        // Có thể thêm logic kiểm tra resource thuộc về user dưới quyền
        return true;
      }

      // User chỉ có thể edit của chính mình
      if (resourceUserId && currentUser.id === resourceUserId) return true;

      return false;
    } catch (error) {
      return false;
    }
  }

  static async canDelete(resourceUserId?: string): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) return false;

      // Chỉ Super Admin và Admin mới có quyền delete
      if (['super_admin', 'admin'].includes(currentUser.role)) return true;

      return false;
    } catch (error) {
      return false;
    }
  }

  static async canManageUsers(): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      return ['super_admin', 'admin'].includes(currentUser?.role || '');
    } catch (error) {
      return false;
    }
  }

  static async canViewReports(): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      return ['super_admin', 'admin', 'manager'].includes(currentUser?.role || '');
    } catch (error) {
      return false;
    }
  }

  static async canModifySettings(): Promise<boolean> {
    try {
      const currentUser = await this.getCurrentUser();
      return ['super_admin', 'admin'].includes(currentUser?.role || '');
    } catch (error) {
      return false;
    }
  }

  // Lấy tất cả demo users (cho admin)
  static async getAllUsers(): Promise<User[]> {
    try {
      const isAdminUser = await this.isAdmin();
      if (!isAdminUser) {
        throw new Error('Không có quyền truy cập');
      }
      
      return DEMO_USERS;
    } catch (error) {
      console.log('Get all users error:', error);
      return [];
    }
  }

  // Tạo user mới (cho admin)
  static async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const isAdminUser = await this.isAdmin();
      if (!isAdminUser) {
        return { success: false, error: 'Không có quyền tạo user' };
      }

      const newUser: User = {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };

      // Trong thực tế, sẽ lưu vào database
      DEMO_USERS.push(newUser);
      
      return { success: true, user: newUser };
    } catch (error) {
      console.log('Create user error:', error);
      return { success: false, error: 'Lỗi tạo user' };
    }
  }

  // Xóa user (cho admin)
  static async deleteUser(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const isAdminUser = await this.isAdmin();
      if (!isAdminUser) {
        return { success: false, error: 'Không có quyền xóa user' };
      }

      const index = DEMO_USERS.findIndex(u => u.id === userId);
      if (index > -1) {
        DEMO_USERS.splice(index, 1);
        return { success: true };
      } else {
        return { success: false, error: 'Không tìm thấy user' };
      }
    } catch (error) {
      console.log('Delete user error:', error);
      return { success: false, error: 'Lỗi xóa user' };
    }
  }

  // Validation
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validateUsername(username: string): boolean {
    return username.length >= 3 && /^[a-zA-Z0-9_]+$/.test(username);
  }

  static validatePassword(password: string): boolean {
    return password.length >= 6;
  }

  // Helper methods
  static getRoleDisplayName(role: UserRole): string {
    const roleNames = {
      'super_admin': 'Quản trị viên tối cao',
      'admin': 'Quản trị viên',
      'manager': 'Quản lý',
      'user': 'Người dùng',
      'guest': 'Khách'
    };
    return roleNames[role] || 'Không xác định';
  }

  static getRoleColor(role: UserRole): string {
    const roleColors = {
      'super_admin': '#E91E63',
      'admin': '#F44336',
      'manager': '#FF9800',
      'user': '#2196F3',
      'guest': '#9E9E9E'
    };
    return roleColors[role] || '#9E9E9E';
  }

  static getRoleIcon(role: UserRole): string {
    const roleIcons = {
      'super_admin': 'shield',
      'admin': 'shield-checkmark',
      'manager': 'briefcase',
      'user': 'person',
      'guest': 'person-outline'
    };
    return roleIcons[role] || 'person-outline';
  }

  static getAllRoles(): { role: UserRole; name: string; color: string; icon: string }[] {
    const roles: UserRole[] = ['super_admin', 'admin', 'manager', 'user', 'guest'];
    return roles.map(role => ({
      role,
      name: this.getRoleDisplayName(role),
      color: this.getRoleColor(role),
      icon: this.getRoleIcon(role)
    }));
  }
}
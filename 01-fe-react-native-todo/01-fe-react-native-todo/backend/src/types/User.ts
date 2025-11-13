export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user' | 'guest';

export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  full_name?: string;
  avatar?: string;
  role: UserRole;
  is_active: boolean;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  full_name?: string;
  role?: UserRole;
}

export interface UpdateUserInput {
  full_name?: string;
  avatar?: string;
  role?: UserRole;
  is_active?: boolean;
  email_verified?: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  avatar?: string;
  role: UserRole;
  is_active: boolean;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenData {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  is_revoked: boolean;
  created_at: Date;
}
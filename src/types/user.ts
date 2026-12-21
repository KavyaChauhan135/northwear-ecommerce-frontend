import type { MongoDocument } from './common';
import type { PageQuery } from './api';

export type UserRole = 'user' | 'admin';

export interface User extends MongoDocument {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface UserQuery extends PageQuery {
  search?: string;
  role?: UserRole;
}

export interface UserUpdate {
  role?: UserRole;
  isActive?: boolean;
}

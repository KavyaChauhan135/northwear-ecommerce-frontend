import type { ApiResponse, AuthResponse, LoginCredentials, RegisterPayload, User } from '@/types';
import type { MockUserRecord } from '@/data/users';
import { getStoredToken } from '@/api/axiosInstance';
import { db, delay, fail, nowIso, objectId, ok, persistDb } from './mockDb';

/** Removes the password, mirroring what an Express controller would send. */
export const toPublicUser = ({ password: _password, ...user }: MockUserRecord): User => user;

const createToken = (userId: string) => `mock.${userId}.${Date.now()}`;

/** Resolves the user from the stored mock token (stands in for JWT verification). */
export const getUserFromToken = (): MockUserRecord => {
  const token = getStoredToken();
  const userId = token?.startsWith('mock.') ? token.split('.')[1] : undefined;
  const user = db.users.find((u) => u._id === userId);
  if (!user) return fail('Not authorised, please log in', 401);
  return user;
};

export const authMock = {
  async login({ email, password }: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    await delay(500);
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) fail('Invalid email or password', 401);
    if (!user!.isActive) fail('This account has been deactivated', 403);
    return ok({ user: toPublicUser(user!), token: createToken(user!._id) }, 'Logged in successfully');
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<AuthResponse>> {
    await delay(500);
    const email = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) fail('An account with this email already exists', 409);
    const timestamp = nowIso();
    const user: MockUserRecord = {
      _id: objectId(),
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email,
      password: payload.password,
      role: 'user',
      isActive: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.users.push(user);
    persistDb();
    return ok({ user: toPublicUser(user), token: createToken(user._id) }, 'Account created successfully');
  },

  async me(): Promise<ApiResponse<User>> {
    await delay(150);
    return ok(toPublicUser(getUserFromToken()));
  },

  async logout(): Promise<ApiResponse<null>> {
    return ok(null, 'Logged out');
  },
};

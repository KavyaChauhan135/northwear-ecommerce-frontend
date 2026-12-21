import type { ApiResponse, User, UserRole } from '@/types';
import { db, delay, fail, nowIso, ok, persistDb } from './mockDb';
import { getUserFromToken, toPublicUser } from './authMock';

const requireAdmin = () => {
  if (getUserFromToken().role !== 'admin') fail('Admin access required', 403);
};

export const userMock = {
  async getAll(): Promise<ApiResponse<User[]>> {
    await delay();
    requireAdmin();
    return ok(db.users.map(toPublicUser));
  },

  async update(id: string, changes: { role?: UserRole; isActive?: boolean }): Promise<ApiResponse<User>> {
    await delay();
    requireAdmin();
    const index = db.users.findIndex((u) => u._id === id);
    if (index === -1) fail('User not found', 404);
    if (id === getUserFromToken()._id) fail('You cannot change your own account here', 400);
    db.users[index] = { ...db.users[index], ...changes, updatedAt: nowIso() };
    persistDb();
    return ok(toPublicUser(db.users[index]), 'User updated');
  },

  async remove(id: string): Promise<ApiResponse<{ _id: string }>> {
    await delay();
    requireAdmin();
    if (id === getUserFromToken()._id) fail('You cannot delete your own account', 400);
    if (!db.users.some((u) => u._id === id)) fail('User not found', 404);
    db.users = db.users.filter((u) => u._id !== id);
    persistDb();
    return ok({ _id: id }, 'User deleted');
  },
};

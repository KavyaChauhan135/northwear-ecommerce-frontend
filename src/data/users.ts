import type { User } from '@/types';

/**
 * Mock user records. `password` exists ONLY for the mock auth service —
 * a real API never returns it (it is hashed in MongoDB and stripped from responses).
 */
export interface MockUserRecord extends User {
  password: string;
}

export const users: MockUserRecord[] = [
  {
    _id: '665f3c4d5e6f7a8b9c0d1e01', firstName: 'Admin', lastName: 'User', email: 'admin@northwear.com',
    password: 'admin123', role: 'admin', phone: '9876500001', isActive: true,
    createdAt: '2025-01-01T08:00:00.000Z', updatedAt: '2025-01-01T08:00:00.000Z',
  },
  {
    _id: '665f3c4d5e6f7a8b9c0d1e02', firstName: 'Rahul', lastName: 'Sharma', email: 'rahul@example.com',
    password: 'user123', role: 'user', phone: '9876500002', isActive: true,
    createdAt: '2025-03-12T08:00:00.000Z', updatedAt: '2025-03-12T08:00:00.000Z',
  },
  {
    _id: '665f3c4d5e6f7a8b9c0d1e03', firstName: 'Arjun', lastName: 'Mehta', email: 'arjun@example.com',
    password: 'user123', role: 'user', phone: '9876500003', isActive: true,
    createdAt: '2025-05-04T08:00:00.000Z', updatedAt: '2025-05-04T08:00:00.000Z',
  },
  {
    _id: '665f3c4d5e6f7a8b9c0d1e04', firstName: 'Vikram', lastName: 'Singh', email: 'vikram@example.com',
    password: 'user123', role: 'user', isActive: false,
    createdAt: '2025-08-19T08:00:00.000Z', updatedAt: '2025-08-19T08:00:00.000Z',
  },
];

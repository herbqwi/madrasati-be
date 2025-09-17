import { z } from 'zod';

export const createPersonSchema = z.object({
  governmentId: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  fullName: z.string().min(1),
  dob: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().min(6),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  avatarUrl: z.string().url().optional(),
  homeroomClassId: z.string().uuid().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).default('active'),
});

export const updatePersonSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  fullName: z.string().min(1).optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  avatarUrl: z.string().url().optional(),
  homeroomClassId: z.string().uuid().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

export const assignRoleSchema = z.object({
  personId: z.string().uuid(),
  roleId: z.string().uuid(),
  departmentId: z.string().uuid().optional(),
});

export const linkGuardianSchema = z.object({
  studentId: z.string().uuid(),
  guardianId: z.string().uuid(),
  relation: z.string().min(1),
  isPrimary: z.boolean().default(false),
});

export const searchPersonSchema = z.object({
  query: z.string().min(1),
  role: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

export const getPersonByIdSchema = z.object({
  id: z.string().uuid(),
});

export const getPersonByGovernmentIdSchema = z.object({
  governmentId: z.string().min(1),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  fullName: z.string().min(1).optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  avatarUrl: z.string().url().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export const getMeResponseSchema = z.object({
  id: z.string().uuid(),
  governmentId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  fullName: z.string(),
  dob: z.string().nullable(),
  gender: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  isActive: z.boolean(),
  lastLoginAt: z.string().nullable(),
  address: z.any().nullable(),
  avatarUrl: z.string().nullable(),
  rolesCached: z.array(z.string()),
  homeroomClassId: z.string().uuid().nullable(),
  status: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const personListResponseSchema = z.object({
  id: z.string().uuid(),
  governmentId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  fullName: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  status: z.string(),
  rolesCached: z.array(z.string()),
  createdAt: z.string(),
});

export const paginatedPersonListSchema = z.object({
  items: z.array(personListResponseSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});
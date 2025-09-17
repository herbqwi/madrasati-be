import { z } from 'zod';

export const createClassSchema = z.object({
  name: z.string().min(1),
  label: z.string().optional(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  homeroomTeacherId: z.string().uuid().optional(),
});

export const updateClassSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).optional(),
  label: z.string().optional(),
  startDate: z.string().min(1).optional(),
  endDate: z.string().min(1).optional(),
  homeroomTeacherId: z.string().uuid().optional(),
});

export const getClassByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listClassesSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const moveStudentsSchema = z.object({
  classId: z.string().uuid(),
  studentIds: z.array(z.string().uuid()),
  newClassId: z.string().uuid(),
});

export const addStudentToClassSchema = z.object({
  classId: z.string().uuid(),
  studentId: z.string().uuid(),
});

export const removeStudentFromClassSchema = z.object({
  classId: z.string().uuid(),
  studentId: z.string().uuid(),
});

export const getClassMembersSchema = z.object({
  classId: z.string().uuid(),
  role: z.enum(['student', 'teacher', 'all']).default('all'),
});

export const classResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  label: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  homeroomTeacherId: z.string().uuid().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const classWithMembersSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  label: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  homeroomTeacherId: z.string().uuid().nullable(),
  members: z.array(z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    rolesCached: z.array(z.string()),
  })),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedClassListSchema = z.object({
  items: z.array(classResponseSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});
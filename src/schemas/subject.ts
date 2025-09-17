import { z } from 'zod';

export const createSubjectSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  departmentId: z.string().uuid(),
  credits: z.number().optional(),
});

export const updateSubjectSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  departmentId: z.string().uuid().optional(),
  credits: z.number().optional(),
});

export const getSubjectByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listSubjectsSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  search: z.string().optional(),
  departmentId: z.string().uuid().optional(),
});

export const subjectResponseSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  departmentId: z.string().uuid(),
  credits: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const subjectWithDepartmentSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  departmentId: z.string().uuid(),
  credits: z.string().nullable(),
  department: z.object({
    id: z.string().uuid(),
    name: z.string(),
    code: z.string(),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedSubjectListSchema = z.object({
  items: z.array(subjectWithDepartmentSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});
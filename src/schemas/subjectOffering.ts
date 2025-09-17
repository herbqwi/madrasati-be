import { z } from 'zod';

export const createSubjectOfferingSchema = z.object({
  subjectId: z.string().uuid(),
  classId: z.string().uuid(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  termLabel: z.string().optional(),
  syllabus: z.any().optional(),
});

export const updateSubjectOfferingSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
  startDate: z.string().min(1).optional(),
  endDate: z.string().min(1).optional(),
  termLabel: z.string().optional(),
  syllabus: z.any().optional(),
});

export const getSubjectOfferingByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listSubjectOfferingsSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  classId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
  search: z.string().optional(),
});

export const listByClassSchema = z.object({
  classId: z.string().uuid(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

export const subjectOfferingResponseSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid(),
  classId: z.string().uuid(),
  startDate: z.string(),
  endDate: z.string(),
  termLabel: z.string().nullable(),
  syllabus: z.any().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const subjectOfferingWithDetailsSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid(),
  classId: z.string().uuid(),
  startDate: z.string(),
  endDate: z.string(),
  termLabel: z.string().nullable(),
  syllabus: z.any().nullable(),
  subject: z.object({
    id: z.string().uuid(),
    code: z.string(),
    name: z.string(),
    credits: z.string().nullable(),
    department: z.object({
      id: z.string().uuid(),
      name: z.string(),
      code: z.string(),
    }),
  }),
  class: z.object({
    id: z.string().uuid(),
    name: z.string(),
    label: z.string().nullable(),
  }),
  teachers: z.array(z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
    role: z.string(),
  })),
  studentCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedSubjectOfferingListSchema = z.object({
  items: z.array(subjectOfferingWithDetailsSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});
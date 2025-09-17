import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { SubjectService } from './subject.service';
import {
  createSubjectSchema,
  updateSubjectSchema,
  getSubjectByIdSchema,
  listSubjectsSchema,
  subjectResponseSchema,
  subjectWithDepartmentSchema,
  paginatedSubjectListSchema,
} from '@/schemas/subject';
import { z } from 'zod';

const subjectService = new SubjectService();

export const subjectRouter = router({
  // Create subject (admin only)
  create: adminProcedure
    .input(createSubjectSchema)
    .output(subjectResponseSchema)
    .mutation(async ({ input, ctx }) => {
      return await subjectService.createSubject({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Update subject (admin only)
  update: adminProcedure
    .input(updateSubjectSchema)
    .output(subjectResponseSchema)
    .mutation(async ({ input }) => {
      return await subjectService.updateSubject(input);
    }),

  // Delete subject (admin only)
  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      return await subjectService.deleteSubject(input.id);
    }),

  // Get subject by ID
  getById: protectedProcedure
    .input(getSubjectByIdSchema)
    .output(subjectWithDepartmentSchema)
    .query(async ({ input }) => {
      const subject = await subjectService.getSubjectWithDepartment(input);
      if (!subject) {
        throw new Error('Subject not found');
      }
      return subject;
    }),

  // List subjects
  list: protectedProcedure
    .input(listSubjectsSchema)
    .output(paginatedSubjectListSchema)
    .query(async ({ input, ctx }) => {
      return await subjectService.listSubjects({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Get subjects by department
  getByDepartment: protectedProcedure
    .input(z.object({ departmentId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await subjectService.getSubjectsByDepartment(input.departmentId);
    }),
});
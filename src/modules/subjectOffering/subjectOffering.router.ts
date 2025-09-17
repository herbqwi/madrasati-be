import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { SubjectOfferingService } from './subjectOffering.service';
import {
  createSubjectOfferingSchema,
  updateSubjectOfferingSchema,
  getSubjectOfferingByIdSchema,
  listSubjectOfferingsSchema,
  listByClassSchema,
  subjectOfferingResponseSchema,
  subjectOfferingWithDetailsSchema,
  paginatedSubjectOfferingListSchema,
} from '@/schemas/subjectOffering';
import { z } from 'zod';

const subjectOfferingService = new SubjectOfferingService();

export const subjectOfferingRouter = router({
  // Create subject offering (admin only)
  create: adminProcedure
    .input(createSubjectOfferingSchema)
    .output(subjectOfferingResponseSchema)
    .mutation(async ({ input, ctx }) => {
      return await subjectOfferingService.createSubjectOffering({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Update subject offering (admin only)
  update: adminProcedure
    .input(updateSubjectOfferingSchema)
    .output(subjectOfferingResponseSchema)
    .mutation(async ({ input }) => {
      return await subjectOfferingService.updateSubjectOffering(input);
    }),

  // Delete subject offering (admin only)
  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      return await subjectOfferingService.deleteSubjectOffering(input.id);
    }),

  // Get subject offering by ID
  getById: protectedProcedure
    .input(getSubjectOfferingByIdSchema)
    .output(subjectOfferingWithDetailsSchema)
    .query(async ({ input }) => {
      const offering = await subjectOfferingService.getSubjectOfferingWithDetails(input);
      if (!offering) {
        throw new Error('Subject offering not found');
      }
      return offering;
    }),

  // List subject offerings
  list: protectedProcedure
    .input(listSubjectOfferingsSchema)
    .output(paginatedSubjectOfferingListSchema)
    .query(async ({ input, ctx }) => {
      return await subjectOfferingService.listSubjectOfferings({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // List subject offerings by class
  listByClass: protectedProcedure
    .input(listByClassSchema)
    .query(async ({ input, ctx }) => {
      return await subjectOfferingService.listByClass({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Get my subject offerings (current user)
  getMyOfferings: protectedProcedure
    .query(async ({ ctx }) => {
      // Check if user is a teacher
      const isTeacher = ctx.session.role === 'teacher' || ctx.session.role === 'admin';
      
      if (isTeacher) {
        return await subjectOfferingService.getSubjectOfferingsByTeacher(ctx.session.personId);
      } else {
        return await subjectOfferingService.getSubjectOfferingsByStudent(ctx.session.personId);
      }
    }),
});
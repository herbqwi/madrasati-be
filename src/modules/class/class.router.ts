import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { ClassService } from './class.service';
import {
  createClassSchema,
  updateClassSchema,
  getClassByIdSchema,
  listClassesSchema,
  moveStudentsSchema,
  addStudentToClassSchema,
  removeStudentFromClassSchema,
  getClassMembersSchema,
  classResponseSchema,
  classWithMembersSchema,
  paginatedClassListSchema,
} from '@/schemas/class';
import { z } from 'zod';

const classService = new ClassService();

export const classRouter = router({
  // Create class (admin only)
  create: adminProcedure
    .input(createClassSchema)
    .output(classResponseSchema)
    .mutation(async ({ input, ctx }) => {
      return await classService.createClass({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Update class (admin only)
  update: adminProcedure
    .input(updateClassSchema)
    .output(classResponseSchema)
    .mutation(async ({ input }) => {
      return await classService.updateClass(input);
    }),

  // Delete class (admin only)
  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      return await classService.deleteClass(input.id);
    }),

  // Get class by ID
  getById: protectedProcedure
    .input(getClassByIdSchema)
    .output(classResponseSchema)
    .query(async ({ input }) => {
      const classRecord = await classService.getClassById(input);
      if (!classRecord) {
        throw new Error('Class not found');
      }
      return classRecord;
    }),

  // Get class with members
  getWithMembers: protectedProcedure
    .input(getClassByIdSchema)
    .output(classWithMembersSchema)
    .query(async ({ input }) => {
      return await classService.getClassWithMembers(input);
    }),

  // List classes
  list: protectedProcedure
    .input(listClassesSchema)
    .output(paginatedClassListSchema)
    .query(async ({ input, ctx }) => {
      return await classService.listClasses({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Get class members
  members: protectedProcedure
    .input(getClassMembersSchema)
    .query(async ({ input }) => {
      return await classService.getClassMembers(input);
    }),

  // Add student to class
  addStudent: protectedProcedure
    .input(addStudentToClassSchema)
    .mutation(async ({ input }) => {
      return await classService.addStudentToClass(input);
    }),

  // Remove student from class
  removeStudent: protectedProcedure
    .input(removeStudentFromClassSchema)
    .mutation(async ({ input }) => {
      return await classService.removeStudentFromClass(input);
    }),

  // Move students between classes
  moveStudents: protectedProcedure
    .input(moveStudentsSchema)
    .mutation(async ({ input }) => {
      return await classService.moveStudents(input);
    }),

  // Get classes by teacher
  getByTeacher: protectedProcedure
    .input(z.object({ teacherId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await classService.getClassesByTeacher(input.teacherId);
    }),

  // Get classes by student
  getByStudent: protectedProcedure
    .input(z.object({ studentId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await classService.getClassesByStudent(input.studentId);
    }),

  // Get my classes (current user)
  getMyClasses: protectedProcedure
    .query(async ({ ctx }) => {
      // Check if user is a teacher
      const isTeacher = ctx.session.role === 'teacher' || ctx.session.role === 'admin';
      
      if (isTeacher) {
        return await classService.getClassesByTeacher(ctx.session.personId);
      } else {
        return await classService.getClassesByStudent(ctx.session.personId);
      }
    }),
});
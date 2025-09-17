import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { PersonService } from './person.service';
import {
  createPersonSchema,
  updatePersonSchema,
  assignRoleSchema,
  linkGuardianSchema,
  searchPersonSchema,
  getPersonByIdSchema,
  getPersonByGovernmentIdSchema,
  updateProfileSchema,
  changePasswordSchema,
  getMeResponseSchema,
  paginatedPersonListSchema,
} from '@/schemas/person';
import { z } from 'zod';

const personService = new PersonService();

export const personRouter = router({
  // Get current user profile
  getMe: protectedProcedure
    .output(getMeResponseSchema)
    .query(async ({ ctx }) => {
      const person = await personService.getMe(ctx.session.personId);
      if (!person) {
        throw new Error('Person not found');
      }
      return person;
    }),

  // Update current user profile
  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ input, ctx }) => {
      return await personService.updateProfile({
        ...input,
        personId: ctx.session.personId,
      });
    }),

  // Change password
  changePassword: protectedProcedure
    .input(changePasswordSchema)
    .mutation(async ({ input, ctx }) => {
      return await personService.changePassword({
        ...input,
        personId: ctx.session.personId,
      });
    }),

  // Create person (admin only)
  create: adminProcedure
    .input(createPersonSchema)
    .mutation(async ({ input, ctx }) => {
      return await personService.createPerson({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Update person (admin only)
  update: adminProcedure
    .input(updatePersonSchema)
    .mutation(async ({ input }) => {
      return await personService.updatePerson(input);
    }),

  // Get person by ID
  getById: protectedProcedure
    .input(getPersonByIdSchema)
    .query(async ({ input }) => {
      const person = await personService.getPersonById(input);
      if (!person) {
        throw new Error('Person not found');
      }
      return person;
    }),

  // Get person by government ID
  getByGovernmentId: protectedProcedure
    .input(getPersonByGovernmentIdSchema)
    .query(async ({ input }) => {
      const person = await personService.getPersonByGovernmentId(input);
      if (!person) {
        throw new Error('Person not found');
      }
      return person;
    }),

  // Search persons
  search: protectedProcedure
    .input(searchPersonSchema)
    .output(paginatedPersonListSchema)
    .query(async ({ input, ctx }) => {
      return await personService.searchPersons({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Assign role to person (admin only)
  assignRole: adminProcedure
    .input(assignRoleSchema)
    .mutation(async ({ input, ctx }) => {
      return await personService.assignRole({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Remove role from person (admin only)
  removeRole: adminProcedure
    .input(z.object({
      personId: z.string().uuid(),
      roleId: z.string().uuid(),
    }))
    .mutation(async ({ input, ctx }) => {
      return await personService.removeRole({
        ...input,
        schoolId: ctx.session.schoolId,
      });
    }),

  // Link guardian to student
  linkGuardian: protectedProcedure
    .input(linkGuardianSchema)
    .mutation(async ({ input }) => {
      return await personService.linkGuardian(input);
    }),

  // Remove guardian link
  removeGuardianLink: protectedProcedure
    .input(z.object({
      studentId: z.string().uuid(),
      guardianId: z.string().uuid(),
    }))
    .mutation(async ({ input }) => {
      return await personService.removeGuardianLink(input);
    }),

  // Get guardians for a student
  getGuardians: protectedProcedure
    .input(z.object({ studentId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await personService.getGuardians(input.studentId);
    }),

  // Get students for a guardian
  getStudents: protectedProcedure
    .input(z.object({ guardianId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await personService.getStudents(input.guardianId);
    }),

  // Get persons by role
  getByRole: protectedProcedure
    .input(z.object({
      roleCode: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      return await personService.getPersonsByRole(input.roleCode, ctx.session.schoolId);
    }),

  // Get all students
  getStudents: protectedProcedure
    .query(async ({ ctx }) => {
      return await personService.getPersonsByRole('student', ctx.session.schoolId);
    }),

  // Get all teachers
  getTeachers: protectedProcedure
    .query(async ({ ctx }) => {
      return await personService.getPersonsByRole('teacher', ctx.session.schoolId);
    }),

  // Get all parents
  getParents: protectedProcedure
    .query(async ({ ctx }) => {
      return await personService.getPersonsByRole('parent', ctx.session.schoolId);
    }),
});
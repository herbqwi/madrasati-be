import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { AttendanceService } from './attendance.service';
import {
  createAttendanceSessionSchema,
  markAttendanceSchema,
  bulkMarkAttendanceSchema,
  getAttendanceBySessionSchema,
  getAttendanceSummaryByStudentSchema,
  attendanceCodeSchema,
  attendanceSessionResponseSchema,
  attendanceSessionWithRecordsSchema,
  attendanceSummarySchema,
} from '@/schemas/attendance';
import { z } from 'zod';

const attendanceService = new AttendanceService();

export const attendanceRouter = router({
  // Start attendance session
  startSession: protectedProcedure
    .input(createAttendanceSessionSchema)
    .output(attendanceSessionResponseSchema)
    .mutation(async ({ input, ctx }) => {
      return await attendanceService.createAttendanceSession({
        ...input,
        schoolId: ctx.session.schoolId,
        startedBy: ctx.session.personId,
      });
    }),

  // Mark attendance for a single student
  mark: protectedProcedure
    .input(markAttendanceSchema)
    .mutation(async ({ input }) => {
      return await attendanceService.markAttendance(input);
    }),

  // Bulk mark attendance for multiple students
  bulkMark: protectedProcedure
    .input(bulkMarkAttendanceSchema)
    .mutation(async ({ input }) => {
      return await attendanceService.bulkMarkAttendance(input);
    }),

  // Get attendance by session
  getBySession: protectedProcedure
    .input(getAttendanceBySessionSchema)
    .output(attendanceSessionWithRecordsSchema)
    .query(async ({ input }) => {
      return await attendanceService.getAttendanceBySession(input);
    }),

  // Get attendance summary by student
  getSummaryByStudent: protectedProcedure
    .input(getAttendanceSummaryByStudentSchema)
    .output(attendanceSummarySchema)
    .query(async ({ input }) => {
      return await attendanceService.getAttendanceSummaryByStudent(input);
    }),

  // Get attendance codes
  getCodes: protectedProcedure
    .query(async () => {
      return await attendanceService.getAttendanceCodes();
    }),

  // Create attendance code (admin only)
  createCode: adminProcedure
    .input(attendanceCodeSchema)
    .mutation(async ({ input }) => {
      return await attendanceService.createAttendanceCode(input);
    }),

  // Update attendance code (admin only)
  updateCode: adminProcedure
    .input(z.object({
      code: z.string(),
      description: z.string().optional(),
      isAbsence: z.boolean().optional(),
      countsToward: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      return await attendanceService.updateAttendanceCode(input);
    }),

  // Delete attendance code (admin only)
  deleteCode: adminProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ input }) => {
      return await attendanceService.deleteAttendanceCode(input.code);
    }),

  // Get attendance sessions by offering
  getSessionsByOffering: protectedProcedure
    .input(z.object({ subjectOfferingId: z.string().uuid() }))
    .query(async ({ input }) => {
      return await attendanceService.getAttendanceSessionsByOffering(input.subjectOfferingId);
    }),

  // Get attendance sessions by student
  getSessionsByStudent: protectedProcedure
    .input(z.object({
      studentId: z.string().uuid(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .query(async ({ input }) => {
      return await attendanceService.getAttendanceSessionsByStudent(
        input.studentId,
        input.startDate,
        input.endDate
      );
    }),

  // Get my attendance (current user)
  getMyAttendance: protectedProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      return await attendanceService.getAttendanceSessionsByStudent(
        ctx.session.personId,
        input.startDate,
        input.endDate
      );
    }),
});
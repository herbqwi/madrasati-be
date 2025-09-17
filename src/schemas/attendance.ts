import { z } from 'zod';

export const createAttendanceSessionSchema = z.object({
  subjectOfferingId: z.string().uuid(),
  timetableEntryId: z.string().uuid().optional(),
  sessionDate: z.string().min(1),
});

export const markAttendanceSchema = z.object({
  attendanceSessionId: z.string().uuid(),
  studentId: z.string().uuid(),
  code: z.string().min(1),
  notes: z.string().optional(),
});

export const bulkMarkAttendanceSchema = z.object({
  attendanceSessionId: z.string().uuid(),
  records: z.array(z.object({
    studentId: z.string().uuid(),
    code: z.string().min(1),
    notes: z.string().optional(),
  })),
});

export const getAttendanceBySessionSchema = z.object({
  attendanceSessionId: z.string().uuid(),
});

export const getAttendanceSummaryByStudentSchema = z.object({
  studentId: z.string().uuid(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const attendanceCodeSchema = z.object({
  code: z.string(),
  description: z.string(),
  isAbsence: z.boolean(),
  countsToward: z.boolean(),
});

export const attendanceSessionResponseSchema = z.object({
  id: z.string().uuid(),
  subjectOfferingId: z.string().uuid(),
  timetableEntryId: z.string().uuid().nullable(),
  sessionDate: z.string(),
  startedBy: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const attendanceRecordResponseSchema = z.object({
  id: z.string().uuid(),
  attendanceSessionId: z.string().uuid(),
  studentId: z.string().uuid(),
  code: z.string(),
  markedAt: z.string(),
  notes: z.string().nullable(),
  student: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
  }),
  attendanceCode: z.object({
    code: z.string(),
    description: z.string(),
    isAbsence: z.boolean(),
    countsToward: z.boolean(),
  }),
});

export const attendanceSummarySchema = z.object({
  studentId: z.string().uuid(),
  student: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
  }),
  totalSessions: z.number(),
  present: z.number(),
  absent: z.number(),
  late: z.number(),
  excused: z.number(),
  attendanceRate: z.number(),
  records: z.array(attendanceRecordResponseSchema),
});

export const attendanceSessionWithRecordsSchema = z.object({
  id: z.string().uuid(),
  subjectOfferingId: z.string().uuid(),
  timetableEntryId: z.string().uuid().nullable(),
  sessionDate: z.string(),
  startedBy: z.string().uuid(),
  subjectOffering: z.object({
    id: z.string().uuid(),
    subject: z.object({
      name: z.string(),
      code: z.string(),
    }),
    class: z.object({
      name: z.string(),
      label: z.string().nullable(),
    }),
  }),
  records: z.array(attendanceRecordResponseSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
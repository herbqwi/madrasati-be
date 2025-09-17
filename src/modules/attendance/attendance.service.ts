import { db } from '@/db/client';
import { 
  attendanceSession, 
  attendanceRecord, 
  attendanceCode, 
  subjectOffering, 
  subject, 
  class_, 
  person 
} from '@/db/schema';
import { eq, and, gte, lte, desc, count, sql } from 'drizzle-orm';
import type { 
  CreateAttendanceSessionSchema, 
  MarkAttendanceSchema, 
  BulkMarkAttendanceSchema,
  GetAttendanceBySessionSchema,
  GetAttendanceSummaryByStudentSchema
} from '@/schemas/attendance';

export class AttendanceService {
  async createAttendanceSession(data: CreateAttendanceSessionSchema & { schoolId: string; startedBy: string }) {
    const [newSession] = await db
      .insert(attendanceSession)
      .values({
        schoolId: data.schoolId,
        subjectOfferingId: data.subjectOfferingId,
        timetableEntryId: data.timetableEntryId,
        sessionDate: data.sessionDate,
        startedBy: data.startedBy,
      })
      .returning();

    return newSession;
  }

  async markAttendance(data: MarkAttendanceSchema) {
    // Check if session exists
    const [session] = await db
      .select()
      .from(attendanceSession)
      .where(eq(attendanceSession.id, data.attendanceSessionId))
      .limit(1);

    if (!session) {
      throw new Error('Attendance session not found');
    }

    // Check if attendance code exists
    const [codeRecord] = await db
      .select()
      .from(attendanceCode)
      .where(eq(attendanceCode.code, data.code))
      .limit(1);

    if (!codeRecord) {
      throw new Error('Attendance code not found');
    }

    // Insert or update attendance record
    const [record] = await db
      .insert(attendanceRecord)
      .values({
        attendanceSessionId: data.attendanceSessionId,
        studentId: data.studentId,
        code: data.code,
        notes: data.notes,
      })
      .onConflictDoUpdate({
        target: [attendanceRecord.attendanceSessionId, attendanceRecord.studentId],
        set: {
          code: data.code,
          notes: data.notes,
          markedAt: new Date(),
          updatedAt: new Date(),
        }
      })
      .returning();

    return record;
  }

  async bulkMarkAttendance(data: BulkMarkAttendanceSchema) {
    // Check if session exists
    const [session] = await db
      .select()
      .from(attendanceSession)
      .where(eq(attendanceSession.id, data.attendanceSessionId))
      .limit(1);

    if (!session) {
      throw new Error('Attendance session not found');
    }

    // Validate all attendance codes
    const codes = data.records.map(record => record.code);
    const codeRecords = await db
      .select()
      .from(attendanceCode)
      .where(sql`${attendanceCode.code} = ANY(${codes})`);

    if (codeRecords.length !== codes.length) {
      throw new Error('One or more attendance codes not found');
    }

    // Insert or update attendance records
    const records = data.records.map(record => ({
      attendanceSessionId: data.attendanceSessionId,
      studentId: record.studentId,
      code: record.code,
      notes: record.notes,
    }));

    const insertedRecords = await db
      .insert(attendanceRecord)
      .values(records)
      .onConflictDoUpdate({
        target: [attendanceRecord.attendanceSessionId, attendanceRecord.studentId],
        set: {
          code: sql`EXCLUDED.code`,
          notes: sql`EXCLUDED.notes`,
          markedAt: new Date(),
          updatedAt: new Date(),
        }
      })
      .returning();

    return insertedRecords;
  }

  async getAttendanceBySession(data: GetAttendanceBySessionSchema) {
    const [session] = await db
      .select({
        id: attendanceSession.id,
        subjectOfferingId: attendanceSession.subjectOfferingId,
        timetableEntryId: attendanceSession.timetableEntryId,
        sessionDate: attendanceSession.sessionDate,
        startedBy: attendanceSession.startedBy,
        createdAt: attendanceSession.createdAt,
        updatedAt: attendanceSession.updatedAt,
        subjectOffering: {
          id: subjectOffering.id,
          subject: {
            name: subject.name,
            code: subject.code,
          },
          class: {
            name: class_.name,
            label: class_.label,
          }
        }
      })
      .from(attendanceSession)
      .innerJoin(subjectOffering, eq(attendanceSession.subjectOfferingId, subjectOffering.id))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(eq(attendanceSession.id, data.attendanceSessionId))
      .limit(1);

    if (!session) {
      throw new Error('Attendance session not found');
    }

    // Get attendance records
    const records = await db
      .select({
        id: attendanceRecord.id,
        attendanceSessionId: attendanceRecord.attendanceSessionId,
        studentId: attendanceRecord.studentId,
        code: attendanceRecord.code,
        markedAt: attendanceRecord.markedAt,
        notes: attendanceRecord.notes,
        student: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
        },
        attendanceCode: {
          code: attendanceCode.code,
          description: attendanceCode.description,
          isAbsence: attendanceCode.isAbsence,
          countsToward: attendanceCode.countsToward,
        }
      })
      .from(attendanceRecord)
      .innerJoin(person, eq(attendanceRecord.studentId, person.id))
      .innerJoin(attendanceCode, eq(attendanceRecord.code, attendanceCode.code))
      .where(eq(attendanceRecord.attendanceSessionId, data.attendanceSessionId))
      .orderBy(person.firstName);

    return {
      ...session,
      records
    };
  }

  async getAttendanceSummaryByStudent(data: GetAttendanceSummaryByStudentSchema) {
    // Get student info
    const [student] = await db
      .select({
        id: person.id,
        firstName: person.firstName,
        lastName: person.lastName,
        fullName: person.fullName,
      })
      .from(person)
      .where(eq(person.id, data.studentId))
      .limit(1);

    if (!student) {
      throw new Error('Student not found');
    }

    // Build date filter
    const dateFilter = [];
    if (data.startDate) {
      dateFilter.push(gte(attendanceSession.sessionDate, data.startDate));
    }
    if (data.endDate) {
      dateFilter.push(lte(attendanceSession.sessionDate, data.endDate));
    }

    // Get attendance records
    const records = await db
      .select({
        id: attendanceRecord.id,
        attendanceSessionId: attendanceRecord.attendanceSessionId,
        studentId: attendanceRecord.studentId,
        code: attendanceRecord.code,
        markedAt: attendanceRecord.markedAt,
        notes: attendanceRecord.notes,
        sessionDate: attendanceSession.sessionDate,
        attendanceCode: {
          code: attendanceCode.code,
          description: attendanceCode.description,
          isAbsence: attendanceCode.isAbsence,
          countsToward: attendanceCode.countsToward,
        }
      })
      .from(attendanceRecord)
      .innerJoin(attendanceSession, eq(attendanceRecord.attendanceSessionId, attendanceSession.id))
      .innerJoin(attendanceCode, eq(attendanceRecord.code, attendanceCode.code))
      .where(
        and(
          eq(attendanceRecord.studentId, data.studentId),
          ...dateFilter
        )
      )
      .orderBy(desc(attendanceSession.sessionDate));

    // Calculate summary
    const totalSessions = records.length;
    const present = records.filter(r => r.code === 'P').length;
    const absent = records.filter(r => r.attendanceCode.isAbsence).length;
    const late = records.filter(r => r.code === 'L').length;
    const excused = records.filter(r => r.code === 'E').length;
    const attendanceRate = totalSessions > 0 ? (present / totalSessions) * 100 : 0;

    return {
      studentId: data.studentId,
      student,
      totalSessions,
      present,
      absent,
      late,
      excused,
      attendanceRate,
      records: records.map(record => ({
        ...record,
        student
      }))
    };
  }

  async getAttendanceCodes() {
    const codes = await db
      .select()
      .from(attendanceCode)
      .orderBy(attendanceCode.code);

    return codes;
  }

  async createAttendanceCode(data: {
    code: string;
    description: string;
    isAbsence: boolean;
    countsToward: boolean;
  }) {
    const [newCode] = await db
      .insert(attendanceCode)
      .values(data)
      .returning();

    return newCode;
  }

  async updateAttendanceCode(data: {
    code: string;
    description?: string;
    isAbsence?: boolean;
    countsToward?: boolean;
  }) {
    const updateData: any = {};
    if (data.description !== undefined) updateData.description = data.description;
    if (data.isAbsence !== undefined) updateData.isAbsence = data.isAbsence;
    if (data.countsToward !== undefined) updateData.countsToward = data.countsToward;
    updateData.updatedAt = new Date();

    const [updatedCode] = await db
      .update(attendanceCode)
      .set(updateData)
      .where(eq(attendanceCode.code, data.code))
      .returning();

    return updatedCode;
  }

  async deleteAttendanceCode(code: string) {
    await db
      .delete(attendanceCode)
      .where(eq(attendanceCode.code, code));

    return { success: true };
  }

  async getAttendanceSessionsByOffering(subjectOfferingId: string) {
    const sessions = await db
      .select({
        id: attendanceSession.id,
        subjectOfferingId: attendanceSession.subjectOfferingId,
        timetableEntryId: attendanceSession.timetableEntryId,
        sessionDate: attendanceSession.sessionDate,
        startedBy: attendanceSession.startedBy,
        createdAt: attendanceSession.createdAt,
        updatedAt: attendanceSession.updatedAt,
      })
      .from(attendanceSession)
      .where(eq(attendanceSession.subjectOfferingId, subjectOfferingId))
      .orderBy(desc(attendanceSession.sessionDate));

    return sessions;
  }

  async getAttendanceSessionsByStudent(studentId: string, startDate?: string, endDate?: string) {
    const dateFilter = [];
    if (startDate) {
      dateFilter.push(gte(attendanceSession.sessionDate, startDate));
    }
    if (endDate) {
      dateFilter.push(lte(attendanceSession.sessionDate, endDate));
    }

    const sessions = await db
      .select({
        id: attendanceSession.id,
        subjectOfferingId: attendanceSession.subjectOfferingId,
        timetableEntryId: attendanceSession.timetableEntryId,
        sessionDate: attendanceSession.sessionDate,
        startedBy: attendanceSession.startedBy,
        createdAt: attendanceSession.createdAt,
        updatedAt: attendanceSession.updatedAt,
        subjectOffering: {
          id: subjectOffering.id,
          subject: {
            name: subject.name,
            code: subject.code,
          },
          class: {
            name: class_.name,
            label: class_.label,
          }
        }
      })
      .from(attendanceSession)
      .innerJoin(subjectOffering, eq(attendanceSession.subjectOfferingId, subjectOffering.id))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .innerJoin(attendanceRecord, eq(attendanceSession.id, attendanceRecord.attendanceSessionId))
      .where(
        and(
          eq(attendanceRecord.studentId, studentId),
          ...dateFilter
        )
      )
      .orderBy(desc(attendanceSession.sessionDate));

    return sessions;
  }
}
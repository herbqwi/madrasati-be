import { db } from '@/db/client';
import { 
  subjectOffering, 
  subject, 
  class_, 
  department, 
  teacherAssignment, 
  studentEnrollment, 
  person 
} from '@/db/schema';
import { eq, and, or, like, desc, count, sql } from 'drizzle-orm';
import type { 
  CreateSubjectOfferingSchema, 
  UpdateSubjectOfferingSchema, 
  GetSubjectOfferingByIdSchema,
  ListSubjectOfferingsSchema,
  ListByClassSchema
} from '@/schemas/subjectOffering';

export class SubjectOfferingService {
  async createSubjectOffering(data: CreateSubjectOfferingSchema & { schoolId: string }) {
    const [newOffering] = await db
      .insert(subjectOffering)
      .values({
        schoolId: data.schoolId,
        subjectId: data.subjectId,
        classId: data.classId,
        startDate: data.startDate,
        endDate: data.endDate,
        termLabel: data.termLabel,
        syllabus: data.syllabus,
      })
      .returning();

    return newOffering;
  }

  async updateSubjectOffering(data: UpdateSubjectOfferingSchema) {
    const updateData: any = {};
    
    if (data.subjectId) updateData.subjectId = data.subjectId;
    if (data.classId) updateData.classId = data.classId;
    if (data.startDate) updateData.startDate = data.startDate;
    if (data.endDate) updateData.endDate = data.endDate;
    if (data.termLabel !== undefined) updateData.termLabel = data.termLabel;
    if (data.syllabus !== undefined) updateData.syllabus = data.syllabus;
    
    updateData.updatedAt = new Date();

    const [updatedOffering] = await db
      .update(subjectOffering)
      .set(updateData)
      .where(eq(subjectOffering.id, data.id))
      .returning();

    return updatedOffering;
  }

  async getSubjectOfferingById(data: GetSubjectOfferingByIdSchema) {
    const [offering] = await db
      .select()
      .from(subjectOffering)
      .where(eq(subjectOffering.id, data.id))
      .limit(1);

    return offering;
  }

  async getSubjectOfferingWithDetails(data: GetSubjectOfferingByIdSchema) {
    const [offering] = await db
      .select({
        id: subjectOffering.id,
        subjectId: subjectOffering.subjectId,
        classId: subjectOffering.classId,
        startDate: subjectOffering.startDate,
        endDate: subjectOffering.endDate,
        termLabel: subjectOffering.termLabel,
        syllabus: subjectOffering.syllabus,
        createdAt: subjectOffering.createdAt,
        updatedAt: subjectOffering.updatedAt,
        subject: {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
          department: {
            id: department.id,
            name: department.name,
            code: department.code,
          }
        },
        class: {
          id: class_.id,
          name: class_.name,
          label: class_.label,
        }
      })
      .from(subjectOffering)
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(department, eq(subject.departmentId, department.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(eq(subjectOffering.id, data.id))
      .limit(1);

    if (!offering) {
      return null;
    }

    // Get teachers
    const teachers = await db
      .select({
        id: person.id,
        firstName: person.firstName,
        lastName: person.lastName,
        fullName: person.fullName,
        role: teacherAssignment.role,
      })
      .from(teacherAssignment)
      .innerJoin(person, eq(teacherAssignment.teacherId, person.id))
      .where(eq(teacherAssignment.subjectOfferingId, data.id));

    // Get student count
    const [studentCountResult] = await db
      .select({ count: count() })
      .from(studentEnrollment)
      .where(
        and(
          eq(studentEnrollment.subjectOfferingId, data.id),
          eq(studentEnrollment.status, 'active')
        )
      );

    return {
      ...offering,
      teachers,
      studentCount: studentCountResult.count,
    };
  }

  async listSubjectOfferings(data: ListSubjectOfferingsSchema & { schoolId: string }) {
    const whereConditions = [eq(subjectOffering.schoolId, data.schoolId)];
    
    if (data.classId) {
      whereConditions.push(eq(subjectOffering.classId, data.classId));
    }

    if (data.subjectId) {
      whereConditions.push(eq(subjectOffering.subjectId, data.subjectId));
    }

    if (data.search) {
      whereConditions.push(
        or(
          like(subject.name, `%${data.search}%`),
          like(subject.code, `%${data.search}%`),
          like(class_.name, `%${data.search}%`)
        )!
      );
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(subjectOffering)
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(and(...whereConditions));

    const offerings = await db
      .select({
        id: subjectOffering.id,
        subjectId: subjectOffering.subjectId,
        classId: subjectOffering.classId,
        startDate: subjectOffering.startDate,
        endDate: subjectOffering.endDate,
        termLabel: subjectOffering.termLabel,
        syllabus: subjectOffering.syllabus,
        createdAt: subjectOffering.createdAt,
        updatedAt: subjectOffering.updatedAt,
        subject: {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
          department: {
            id: department.id,
            name: department.name,
            code: department.code,
          }
        },
        class: {
          id: class_.id,
          name: class_.name,
          label: class_.label,
        }
      })
      .from(subjectOffering)
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(department, eq(subject.departmentId, department.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(and(...whereConditions))
      .orderBy(desc(subjectOffering.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    // Get teachers and student counts for each offering
    const offeringsWithDetails = await Promise.all(
      offerings.map(async (offering) => {
        const teachers = await db
          .select({
            id: person.id,
            firstName: person.firstName,
            lastName: person.lastName,
            fullName: person.fullName,
            role: teacherAssignment.role,
          })
          .from(teacherAssignment)
          .innerJoin(person, eq(teacherAssignment.teacherId, person.id))
          .where(eq(teacherAssignment.subjectOfferingId, offering.id));

        const [studentCountResult] = await db
          .select({ count: count() })
          .from(studentEnrollment)
          .where(
            and(
              eq(studentEnrollment.subjectOfferingId, offering.id),
              eq(studentEnrollment.status, 'active')
            )
          );

        return {
          ...offering,
          teachers,
          studentCount: studentCountResult.count,
        };
      })
    );

    return {
      items: offeringsWithDetails,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async listByClass(data: ListByClassSchema & { schoolId: string }) {
    const offerings = await db
      .select({
        id: subjectOffering.id,
        subjectId: subjectOffering.subjectId,
        classId: subjectOffering.classId,
        startDate: subjectOffering.startDate,
        endDate: subjectOffering.endDate,
        termLabel: subjectOffering.termLabel,
        syllabus: subjectOffering.syllabus,
        createdAt: subjectOffering.createdAt,
        updatedAt: subjectOffering.updatedAt,
        subject: {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
          department: {
            id: department.id,
            name: department.name,
            code: department.code,
          }
        },
        class: {
          id: class_.id,
          name: class_.name,
          label: class_.label,
        }
      })
      .from(subjectOffering)
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(department, eq(subject.departmentId, department.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(
        and(
          eq(subjectOffering.schoolId, data.schoolId),
          eq(subjectOffering.classId, data.classId)
        )
      )
      .orderBy(desc(subjectOffering.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    // Get teachers and student counts for each offering
    const offeringsWithDetails = await Promise.all(
      offerings.map(async (offering) => {
        const teachers = await db
          .select({
            id: person.id,
            firstName: person.firstName,
            lastName: person.lastName,
            fullName: person.fullName,
            role: teacherAssignment.role,
          })
          .from(teacherAssignment)
          .innerJoin(person, eq(teacherAssignment.teacherId, person.id))
          .where(eq(teacherAssignment.subjectOfferingId, offering.id));

        const [studentCountResult] = await db
          .select({ count: count() })
          .from(studentEnrollment)
          .where(
            and(
              eq(studentEnrollment.subjectOfferingId, offering.id),
              eq(studentEnrollment.status, 'active')
            )
          );

        return {
          ...offering,
          teachers,
          studentCount: studentCountResult.count,
        };
      })
    );

    return offeringsWithDetails;
  }

  async deleteSubjectOffering(offeringId: string) {
    await db
      .delete(subjectOffering)
      .where(eq(subjectOffering.id, offeringId));

    return { success: true };
  }

  async getSubjectOfferingsByTeacher(teacherId: string) {
    const offerings = await db
      .select({
        id: subjectOffering.id,
        subjectId: subjectOffering.subjectId,
        classId: subjectOffering.classId,
        startDate: subjectOffering.startDate,
        endDate: subjectOffering.endDate,
        termLabel: subjectOffering.termLabel,
        syllabus: subjectOffering.syllabus,
        createdAt: subjectOffering.createdAt,
        updatedAt: subjectOffering.updatedAt,
        subject: {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
          department: {
            id: department.id,
            name: department.name,
            code: department.code,
          }
        },
        class: {
          id: class_.id,
          name: class_.name,
          label: class_.label,
        }
      })
      .from(subjectOffering)
      .innerJoin(teacherAssignment, eq(subjectOffering.id, teacherAssignment.subjectOfferingId))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(department, eq(subject.departmentId, department.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(eq(teacherAssignment.teacherId, teacherId))
      .orderBy(desc(subjectOffering.createdAt));

    return offerings;
  }

  async getSubjectOfferingsByStudent(studentId: string) {
    const offerings = await db
      .select({
        id: subjectOffering.id,
        subjectId: subjectOffering.subjectId,
        classId: subjectOffering.classId,
        startDate: subjectOffering.startDate,
        endDate: subjectOffering.endDate,
        termLabel: subjectOffering.termLabel,
        syllabus: subjectOffering.syllabus,
        createdAt: subjectOffering.createdAt,
        updatedAt: subjectOffering.updatedAt,
        subject: {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
          department: {
            id: department.id,
            name: department.name,
            code: department.code,
          }
        },
        class: {
          id: class_.id,
          name: class_.name,
          label: class_.label,
        }
      })
      .from(subjectOffering)
      .innerJoin(studentEnrollment, eq(subjectOffering.id, studentEnrollment.subjectOfferingId))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(department, eq(subject.departmentId, department.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(
        and(
          eq(studentEnrollment.studentId, studentId),
          eq(studentEnrollment.status, 'active')
        )
      )
      .orderBy(desc(subjectOffering.createdAt));

    return offerings;
  }
}
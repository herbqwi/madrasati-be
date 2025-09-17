import { db } from '@/db/client';
import { class_, person, studentEnrollment, subjectOffering } from '@/db/schema';
import { eq, and, or, like, desc, count, sql } from 'drizzle-orm';
import type { 
  CreateClassSchema, 
  UpdateClassSchema, 
  GetClassByIdSchema,
  ListClassesSchema,
  MoveStudentsSchema,
  AddStudentToClassSchema,
  RemoveStudentFromClassSchema,
  GetClassMembersSchema
} from '@/schemas/class';

export class ClassService {
  async createClass(data: CreateClassSchema & { schoolId: string }) {
    const [newClass] = await db
      .insert(class_)
      .values({
        schoolId: data.schoolId,
        name: data.name,
        label: data.label,
        startDate: data.startDate,
        endDate: data.endDate,
        homeroomTeacherId: data.homeroomTeacherId,
      })
      .returning();

    return newClass;
  }

  async updateClass(data: UpdateClassSchema) {
    const updateData: any = {};
    
    if (data.name) updateData.name = data.name;
    if (data.label !== undefined) updateData.label = data.label;
    if (data.startDate) updateData.startDate = data.startDate;
    if (data.endDate) updateData.endDate = data.endDate;
    if (data.homeroomTeacherId !== undefined) updateData.homeroomTeacherId = data.homeroomTeacherId;
    
    updateData.updatedAt = new Date();

    const [updatedClass] = await db
      .update(class_)
      .set(updateData)
      .where(eq(class_.id, data.id))
      .returning();

    return updatedClass;
  }

  async getClassById(data: GetClassByIdSchema) {
    const [classRecord] = await db
      .select()
      .from(class_)
      .where(eq(class_.id, data.id))
      .limit(1);

    return classRecord;
  }

  async listClasses(data: ListClassesSchema & { schoolId: string }) {
    const whereConditions = [eq(class_.schoolId, data.schoolId)];
    
    if (data.search) {
      whereConditions.push(
        or(
          like(class_.name, `%${data.search}%`),
          like(class_.label, `%${data.search}%`)
        )!
      );
    }

    if (data.status) {
      const now = new Date().toISOString().split('T')[0];
      if (data.status === 'active') {
        whereConditions.push(
          and(
            sql`${class_.startDate} <= ${now}`,
            sql`${class_.endDate} >= ${now}`
          )!
        );
      } else {
        whereConditions.push(
          or(
            sql`${class_.startDate} > ${now}`,
            sql`${class_.endDate} < ${now}`
          )!
        );
      }
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(class_)
      .where(and(...whereConditions));

    const classes = await db
      .select()
      .from(class_)
      .where(and(...whereConditions))
      .orderBy(desc(class_.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    return {
      items: classes,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async getClassMembers(data: GetClassMembersSchema) {
    let members: any[] = [];

    if (data.role === 'student' || data.role === 'all') {
      const students = await db
        .select({
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          email: person.email,
          phone: person.phone,
          rolesCached: person.rolesCached,
        })
        .from(studentEnrollment)
        .innerJoin(subjectOffering, eq(studentEnrollment.subjectOfferingId, subjectOffering.id))
        .innerJoin(person, eq(studentEnrollment.studentId, person.id))
        .where(
          and(
            eq(subjectOffering.classId, data.classId),
            eq(studentEnrollment.status, 'active')
          )
        )
        .groupBy(person.id);

      members = [...members, ...students];
    }

    if (data.role === 'teacher' || data.role === 'all') {
      const teachers = await db
        .select({
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          email: person.email,
          phone: person.phone,
          rolesCached: person.rolesCached,
        })
        .from(person)
        .where(
          and(
            eq(person.homeroomClassId, data.classId),
            sql`${person.rolesCached} @> ${JSON.stringify(['teacher'])}`
          )
        );

      members = [...members, ...teachers];
    }

    // Remove duplicates
    const uniqueMembers = members.filter((member, index, self) => 
      index === self.findIndex(m => m.id === member.id)
    );

    return uniqueMembers;
  }

  async getClassWithMembers(data: GetClassByIdSchema) {
    const classRecord = await this.getClassById(data);
    if (!classRecord) {
      throw new Error('Class not found');
    }

    const members = await this.getClassMembers({
      classId: data.id,
      role: 'all'
    });

    return {
      ...classRecord,
      members
    };
  }

  async addStudentToClass(data: AddStudentToClassSchema) {
    // Get all subject offerings for this class
    const subjectOfferings = await db
      .select({ id: subjectOffering.id })
      .from(subjectOffering)
      .where(eq(subjectOffering.classId, data.classId));

    // Enroll student in all subject offerings
    const enrollments = subjectOfferings.map(offering => ({
      subjectOfferingId: offering.id,
      studentId: data.studentId,
      enrolledAt: new Date().toISOString().split('T')[0],
      status: 'active' as const,
    }));

    if (enrollments.length > 0) {
      await db.insert(studentEnrollment).values(enrollments);
    }

    return { success: true };
  }

  async removeStudentFromClass(data: RemoveStudentFromClassSchema) {
    // Get all subject offerings for this class
    const subjectOfferings = await db
      .select({ id: subjectOffering.id })
      .from(subjectOffering)
      .where(eq(subjectOffering.classId, data.classId));

    const offeringIds = subjectOfferings.map(offering => offering.id);

    if (offeringIds.length > 0) {
      // Remove student from all subject offerings
      await db
        .delete(studentEnrollment)
        .where(
          and(
            eq(studentEnrollment.studentId, data.studentId),
            sql`${studentEnrollment.subjectOfferingId} = ANY(${offeringIds})`
          )
        );
    }

    return { success: true };
  }

  async moveStudents(data: MoveStudentsSchema) {
    // Remove students from current class
    await this.removeStudentFromClass({
      classId: data.classId,
      studentId: data.studentIds[0], // This will be called for each student
    });

    // Add students to new class
    for (const studentId of data.studentIds) {
      await this.addStudentToClass({
        classId: data.newClassId,
        studentId,
      });
    }

    return { success: true };
  }

  async deleteClass(classId: string) {
    // First, remove all students from the class
    const subjectOfferings = await db
      .select({ id: subjectOffering.id })
      .from(subjectOffering)
      .where(eq(subjectOffering.classId, classId));

    const offeringIds = subjectOfferings.map(offering => offering.id);

    if (offeringIds.length > 0) {
      await db
        .delete(studentEnrollment)
        .where(sql`${studentEnrollment.subjectOfferingId} = ANY(${offeringIds})`);
    }

    // Delete the class
    await db
      .delete(class_)
      .where(eq(class_.id, classId));

    return { success: true };
  }

  async getClassesByTeacher(teacherId: string) {
    const classes = await db
      .select({
        id: class_.id,
        name: class_.name,
        label: class_.label,
        startDate: class_.startDate,
        endDate: class_.endDate,
        homeroomTeacherId: class_.homeroomTeacherId,
        createdAt: class_.createdAt,
        updatedAt: class_.updatedAt,
      })
      .from(class_)
      .where(eq(class_.homeroomTeacherId, teacherId))
      .orderBy(desc(class_.createdAt));

    return classes;
  }

  async getClassesByStudent(studentId: string) {
    const classes = await db
      .select({
        id: class_.id,
        name: class_.name,
        label: class_.label,
        startDate: class_.startDate,
        endDate: class_.endDate,
        homeroomTeacherId: class_.homeroomTeacherId,
        createdAt: class_.createdAt,
        updatedAt: class_.updatedAt,
      })
      .from(class_)
      .innerJoin(subjectOffering, eq(class_.id, subjectOffering.classId))
      .innerJoin(studentEnrollment, eq(subjectOffering.id, studentEnrollment.subjectOfferingId))
      .where(
        and(
          eq(studentEnrollment.studentId, studentId),
          eq(studentEnrollment.status, 'active')
        )
      )
      .groupBy(class_.id)
      .orderBy(desc(class_.createdAt));

    return classes;
  }
}
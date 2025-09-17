import { db } from '@/db/client';
import { subject, department } from '@/db/schema';
import { eq, and, or, like, desc, count } from 'drizzle-orm';
import type { 
  CreateSubjectSchema, 
  UpdateSubjectSchema, 
  GetSubjectByIdSchema,
  ListSubjectsSchema
} from '@/schemas/subject';

export class SubjectService {
  async createSubject(data: CreateSubjectSchema & { schoolId: string }) {
    const [newSubject] = await db
      .insert(subject)
      .values({
        schoolId: data.schoolId,
        code: data.code,
        name: data.name,
        departmentId: data.departmentId,
        credits: data.credits,
      })
      .returning();

    return newSubject;
  }

  async updateSubject(data: UpdateSubjectSchema) {
    const updateData: any = {};
    
    if (data.code) updateData.code = data.code;
    if (data.name) updateData.name = data.name;
    if (data.departmentId) updateData.departmentId = data.departmentId;
    if (data.credits !== undefined) updateData.credits = data.credits;
    
    updateData.updatedAt = new Date();

    const [updatedSubject] = await db
      .update(subject)
      .set(updateData)
      .where(eq(subject.id, data.id))
      .returning();

    return updatedSubject;
  }

  async getSubjectById(data: GetSubjectByIdSchema) {
    const [subjectRecord] = await db
      .select()
      .from(subject)
      .where(eq(subject.id, data.id))
      .limit(1);

    return subjectRecord;
  }

  async getSubjectWithDepartment(data: GetSubjectByIdSchema) {
    const [subjectRecord] = await db
      .select({
        id: subject.id,
        code: subject.code,
        name: subject.name,
        departmentId: subject.departmentId,
        credits: subject.credits,
        createdAt: subject.createdAt,
        updatedAt: subject.updatedAt,
        department: {
          id: department.id,
          name: department.name,
          code: department.code,
        }
      })
      .from(subject)
      .innerJoin(department, eq(subject.departmentId, department.id))
      .where(eq(subject.id, data.id))
      .limit(1);

    return subjectRecord;
  }

  async listSubjects(data: ListSubjectsSchema & { schoolId: string }) {
    const whereConditions = [eq(subject.schoolId, data.schoolId)];
    
    if (data.search) {
      whereConditions.push(
        or(
          like(subject.name, `%${data.search}%`),
          like(subject.code, `%${data.search}%`)
        )!
      );
    }

    if (data.departmentId) {
      whereConditions.push(eq(subject.departmentId, data.departmentId));
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(subject)
      .where(and(...whereConditions));

    const subjects = await db
      .select({
        id: subject.id,
        code: subject.code,
        name: subject.name,
        departmentId: subject.departmentId,
        credits: subject.credits,
        createdAt: subject.createdAt,
        updatedAt: subject.updatedAt,
        department: {
          id: department.id,
          name: department.name,
          code: department.code,
        }
      })
      .from(subject)
      .innerJoin(department, eq(subject.departmentId, department.id))
      .where(and(...whereConditions))
      .orderBy(desc(subject.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    return {
      items: subjects,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async deleteSubject(subjectId: string) {
    await db
      .delete(subject)
      .where(eq(subject.id, subjectId));

    return { success: true };
  }

  async getSubjectsByDepartment(departmentId: string) {
    const subjects = await db
      .select()
      .from(subject)
      .where(eq(subject.departmentId, departmentId))
      .orderBy(subject.name);

    return subjects;
  }
}
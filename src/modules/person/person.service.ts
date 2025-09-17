import { db } from '@/db/client';
import { person, personRole, role, guardianLink, school } from '@/db/schema';
import { eq, and, or, like, desc, asc, count, sql } from 'drizzle-orm';
import { hash, compare } from 'bcryptjs';
import type { 
  CreatePersonSchema, 
  UpdatePersonSchema, 
  AssignRoleSchema, 
  LinkGuardianSchema, 
  SearchPersonSchema,
  GetPersonByIdSchema,
  GetPersonByGovernmentIdSchema,
  UpdateProfileSchema,
  ChangePasswordSchema
} from '@/schemas/person';

export class PersonService {
  async createPerson(data: CreatePersonSchema & { schoolId: string }) {
    const passwordHash = await hash(data.password, 10);
    
    const [newPerson] = await db
      .insert(person)
      .values({
        schoolId: data.schoolId,
        governmentId: data.governmentId,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName: data.fullName,
        dob: data.dob,
        gender: data.gender,
        phone: data.phone,
        email: data.email,
        passwordHash,
        address: data.address,
        avatarUrl: data.avatarUrl,
        homeroomClassId: data.homeroomClassId,
        status: data.status,
      })
      .returning();

    return newPerson;
  }

  async updatePerson(data: UpdatePersonSchema) {
    const updateData: any = {};
    
    if (data.firstName) updateData.firstName = data.firstName;
    if (data.lastName) updateData.lastName = data.lastName;
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.dob) updateData.dob = data.dob;
    if (data.gender) updateData.gender = data.gender;
    if (data.phone) updateData.phone = data.phone;
    if (data.email) updateData.email = data.email;
    if (data.address) updateData.address = data.address;
    if (data.avatarUrl) updateData.avatarUrl = data.avatarUrl;
    if (data.homeroomClassId) updateData.homeroomClassId = data.homeroomClassId;
    if (data.status) updateData.status = data.status;
    
    updateData.updatedAt = new Date();

    const [updatedPerson] = await db
      .update(person)
      .set(updateData)
      .where(eq(person.id, data.id))
      .returning();

    return updatedPerson;
  }

  async getPersonById(data: GetPersonByIdSchema) {
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.id))
      .limit(1);

    return personRecord;
  }

  async getPersonByGovernmentId(data: GetPersonByGovernmentIdSchema) {
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.governmentId, data.governmentId))
      .limit(1);

    return personRecord;
  }

  async getMe(personId: string) {
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, personId))
      .limit(1);

    return personRecord;
  }

  async updateProfile(data: UpdateProfileSchema & { personId: string }) {
    const updateData: any = {};
    
    if (data.firstName) updateData.firstName = data.firstName;
    if (data.lastName) updateData.lastName = data.lastName;
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.dob) updateData.dob = data.dob;
    if (data.gender) updateData.gender = data.gender;
    if (data.phone) updateData.phone = data.phone;
    if (data.email) updateData.email = data.email;
    if (data.address) updateData.address = data.address;
    if (data.avatarUrl) updateData.avatarUrl = data.avatarUrl;
    
    updateData.updatedAt = new Date();

    const [updatedPerson] = await db
      .update(person)
      .set(updateData)
      .where(eq(person.id, data.personId))
      .returning();

    return updatedPerson;
  }

  async changePassword(data: ChangePasswordSchema & { personId: string }) {
    // Get current person
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.personId))
      .limit(1);

    if (!personRecord) {
      throw new Error('Person not found');
    }

    // Verify current password
    const isValid = await compare(data.currentPassword, personRecord.passwordHash);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await hash(data.newPassword, 10);

    // Update password
    await db
      .update(person)
      .set({ 
        passwordHash: newPasswordHash,
        updatedAt: new Date()
      })
      .where(eq(person.id, data.personId));

    return { success: true };
  }

  async searchPersons(data: SearchPersonSchema & { schoolId: string }) {
    const whereConditions = [eq(person.schoolId, data.schoolId)];
    
    if (data.query) {
      whereConditions.push(
        or(
          like(person.firstName, `%${data.query}%`),
          like(person.lastName, `%${data.query}%`),
          like(person.fullName, `%${data.query}%`),
          like(person.governmentId, `%${data.query}%`),
          like(person.email, `%${data.query}%`)
        )!
      );
    }

    if (data.status) {
      whereConditions.push(eq(person.status, data.status));
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(person)
      .where(and(...whereConditions));

    const persons = await db
      .select({
        id: person.id,
        governmentId: person.governmentId,
        firstName: person.firstName,
        lastName: person.lastName,
        fullName: person.fullName,
        email: person.email,
        phone: person.phone,
        status: person.status,
        rolesCached: person.rolesCached,
        createdAt: person.createdAt,
      })
      .from(person)
      .where(and(...whereConditions))
      .orderBy(desc(person.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    return {
      items: persons,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async assignRole(data: AssignRoleSchema & { schoolId: string }) {
    // Check if role exists
    const [roleRecord] = await db
      .select()
      .from(role)
      .where(eq(role.id, data.roleId))
      .limit(1);

    if (!roleRecord) {
      throw new Error('Role not found');
    }

    // Check if person exists
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.personId))
      .limit(1);

    if (!personRecord) {
      throw new Error('Person not found');
    }

    // Assign role
    const [newPersonRole] = await db
      .insert(personRole)
      .values({
        personId: data.personId,
        roleId: data.roleId,
        schoolId: data.schoolId,
        departmentId: data.departmentId,
      })
      .returning();

    // Update person's cached roles
    const currentRoles = personRecord.rolesCached || [];
    if (!currentRoles.includes(roleRecord.code)) {
      const updatedRoles = [...currentRoles, roleRecord.code];
      await db
        .update(person)
        .set({ 
          rolesCached: updatedRoles,
          updatedAt: new Date()
        })
        .where(eq(person.id, data.personId));
    }

    return newPersonRole;
  }

  async removeRole(data: { personId: string; roleId: string; schoolId: string }) {
    // Remove role assignment
    await db
      .delete(personRole)
      .where(
        and(
          eq(personRole.personId, data.personId),
          eq(personRole.roleId, data.roleId),
          eq(personRole.schoolId, data.schoolId)
        )
      );

    // Update person's cached roles
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.personId))
      .limit(1);

    if (personRecord) {
      const [roleRecord] = await db
        .select()
        .from(role)
        .where(eq(role.id, data.roleId))
        .limit(1);

      if (roleRecord) {
        const currentRoles = personRecord.rolesCached || [];
        const updatedRoles = currentRoles.filter(role => role !== roleRecord.code);
        
        await db
          .update(person)
          .set({ 
            rolesCached: updatedRoles,
            updatedAt: new Date()
          })
          .where(eq(person.id, data.personId));
      }
    }

    return { success: true };
  }

  async linkGuardian(data: LinkGuardianSchema) {
    // Check if student exists
    const [student] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.studentId))
      .limit(1);

    if (!student) {
      throw new Error('Student not found');
    }

    // Check if guardian exists
    const [guardian] = await db
      .select()
      .from(person)
      .where(eq(person.id, data.guardianId))
      .limit(1);

    if (!guardian) {
      throw new Error('Guardian not found');
    }

    // Create guardian link
    const [newGuardianLink] = await db
      .insert(guardianLink)
      .values({
        studentId: data.studentId,
        guardianId: data.guardianId,
        relation: data.relation,
        isPrimary: data.isPrimary,
      })
      .returning();

    return newGuardianLink;
  }

  async removeGuardianLink(data: { studentId: string; guardianId: string }) {
    await db
      .delete(guardianLink)
      .where(
        and(
          eq(guardianLink.studentId, data.studentId),
          eq(guardianLink.guardianId, data.guardianId)
        )
      );

    return { success: true };
  }

  async getGuardians(studentId: string) {
    const guardians = await db
      .select({
        id: guardianLink.id,
        guardianId: guardianLink.guardianId,
        relation: guardianLink.relation,
        isPrimary: guardianLink.isPrimary,
        guardian: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          email: person.email,
          phone: person.phone,
        }
      })
      .from(guardianLink)
      .innerJoin(person, eq(guardianLink.guardianId, person.id))
      .where(eq(guardianLink.studentId, studentId));

    return guardians;
  }

  async getStudents(guardianId: string) {
    const students = await db
      .select({
        id: guardianLink.id,
        studentId: guardianLink.studentId,
        relation: guardianLink.relation,
        isPrimary: guardianLink.isPrimary,
        student: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          email: person.email,
          phone: person.phone,
        }
      })
      .from(guardianLink)
      .innerJoin(person, eq(guardianLink.studentId, person.id))
      .where(eq(guardianLink.guardianId, guardianId));

    return students;
  }

  async getPersonsByRole(roleCode: string, schoolId: string) {
    const persons = await db
      .select({
        id: person.id,
        governmentId: person.governmentId,
        firstName: person.firstName,
        lastName: person.lastName,
        fullName: person.fullName,
        email: person.email,
        phone: person.phone,
        status: person.status,
        rolesCached: person.rolesCached,
        createdAt: person.createdAt,
      })
      .from(person)
      .where(
        and(
          eq(person.schoolId, schoolId),
          sql`${person.rolesCached} @> ${JSON.stringify([roleCode])}`
        )
      )
      .orderBy(asc(person.firstName));

    return persons;
  }

  async updateLastLogin(personId: string) {
    await db
      .update(person)
      .set({ 
        lastLoginAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(person.id, personId));
  }
}
import { db } from './client';
import { 
  school, 
  department, 
  person, 
  role, 
  personRole, 
  rbacPermission, 
  rolePermission, 
  attendanceCode,
  gradeScale
} from './schema';
import { hash } from 'bcryptjs';

export async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Create a school
    const [newSchool] = await db
      .insert(school)
      .values({
        name: 'Madrasati School',
        code: 'MAD001',
        locale: 'ar',
        timezone: 'Asia/Gaza',
        contactInfo: {
          address: 'Gaza City, Palestine',
          phone: '+970-8-1234567',
          email: 'info@madrasati.edu.ps',
          website: 'https://madrasati.edu.ps'
        }
      })
      .returning();

    console.log('✅ School created:', newSchool.name);

    // Create departments
    const departments = [
      { name: 'Mathematics', code: 'MATH' },
      { name: 'Science', code: 'SCI' },
      { name: 'Arabic Language', code: 'ARAB' },
      { name: 'English Language', code: 'ENG' },
      { name: 'Islamic Studies', code: 'ISLAM' },
      { name: 'Social Studies', code: 'SOC' },
      { name: 'Physical Education', code: 'PE' },
      { name: 'Art', code: 'ART' },
      { name: 'Computer Science', code: 'CS' }
    ];

    const createdDepartments = [];
    for (const dept of departments) {
      const [newDept] = await db
        .insert(department)
        .values({
          schoolId: newSchool.id,
          name: dept.name,
          code: dept.code
        })
        .returning();
      createdDepartments.push(newDept);
    }

    console.log('✅ Departments created:', createdDepartments.length);

    // Create roles
    const roles = [
      { code: 'admin', name: 'Administrator' },
      { code: 'manager', name: 'Manager' },
      { code: 'teacher', name: 'Teacher' },
      { code: 'student', name: 'Student' },
      { code: 'parent', name: 'Parent' },
      { code: 'guardian', name: 'Guardian' }
    ];

    const createdRoles = [];
    for (const roleData of roles) {
      const [newRole] = await db
        .insert(role)
        .values(roleData)
        .returning();
      createdRoles.push(newRole);
    }

    console.log('✅ Roles created:', createdRoles.length);

    // Create permissions
    const permissions = [
      { code: 'user.create', description: 'Create users' },
      { code: 'user.read', description: 'Read users' },
      { code: 'user.update', description: 'Update users' },
      { code: 'user.delete', description: 'Delete users' },
      { code: 'class.create', description: 'Create classes' },
      { code: 'class.read', description: 'Read classes' },
      { code: 'class.update', description: 'Update classes' },
      { code: 'class.delete', description: 'Delete classes' },
      { code: 'subject.create', description: 'Create subjects' },
      { code: 'subject.read', description: 'Read subjects' },
      { code: 'subject.update', description: 'Update subjects' },
      { code: 'subject.delete', description: 'Delete subjects' },
      { code: 'attendance.mark', description: 'Mark attendance' },
      { code: 'attendance.read', description: 'Read attendance' },
      { code: 'post.create', description: 'Create posts' },
      { code: 'post.read', description: 'Read posts' },
      { code: 'post.update', description: 'Update posts' },
      { code: 'post.delete', description: 'Delete posts' },
      { code: 'assessment.create', description: 'Create assessments' },
      { code: 'assessment.read', description: 'Read assessments' },
      { code: 'assessment.update', description: 'Update assessments' },
      { code: 'assessment.delete', description: 'Delete assessments' },
      { code: 'grade.create', description: 'Create grades' },
      { code: 'grade.read', description: 'Read grades' },
      { code: 'grade.update', description: 'Update grades' },
      { code: 'grade.delete', description: 'Delete grades' }
    ];

    const createdPermissions = [];
    for (const perm of permissions) {
      const [newPerm] = await db
        .insert(rbacPermission)
        .values(perm)
        .returning();
      createdPermissions.push(newPerm);
    }

    console.log('✅ Permissions created:', createdPermissions.length);

    // Assign permissions to roles
    const rolePermissionMappings = [
      // Admin gets all permissions
      { roleCode: 'admin', permissions: permissions.map(p => p.code) },
      // Manager gets most permissions except user management
      { 
        roleCode: 'manager', 
        permissions: permissions
          .filter(p => !p.code.startsWith('user.'))
          .map(p => p.code)
      },
      // Teacher gets teaching-related permissions
      { 
        roleCode: 'teacher', 
        permissions: [
          'class.read', 'subject.read', 'attendance.mark', 'attendance.read',
          'post.create', 'post.read', 'post.update', 'post.delete',
          'assessment.create', 'assessment.read', 'assessment.update', 'assessment.delete',
          'grade.create', 'grade.read', 'grade.update', 'grade.delete'
        ]
      },
      // Student gets read permissions
      { 
        roleCode: 'student', 
        permissions: [
          'class.read', 'subject.read', 'attendance.read',
          'post.read', 'assessment.read', 'grade.read'
        ]
      },
      // Parent gets read permissions for their children
      { 
        roleCode: 'parent', 
        permissions: [
          'class.read', 'subject.read', 'attendance.read',
          'post.read', 'assessment.read', 'grade.read'
        ]
      }
    ];

    for (const mapping of rolePermissionMappings) {
      const roleRecord = createdRoles.find(r => r.code === mapping.roleCode);
      if (!roleRecord) continue;

      for (const permissionCode of mapping.permissions) {
        const permissionRecord = createdPermissions.find(p => p.code === permissionCode);
        if (!permissionRecord) continue;

        await db.insert(rolePermission).values({
          roleId: roleRecord.id,
          permissionId: permissionRecord.id
        });
      }
    }

    console.log('✅ Role permissions assigned');

    // Create admin user
    const adminPassword = await hash('admin123', 10);
    const [adminUser] = await db
      .insert(person)
      .values({
        schoolId: newSchool.id,
        governmentId: '123456789',
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        email: 'admin@madrasati.edu.ps',
        passwordHash: adminPassword,
        rolesCached: ['admin']
      })
      .returning();

    // Assign admin role
    const adminRole = createdRoles.find(r => r.code === 'admin');
    if (adminRole) {
      await db.insert(personRole).values({
        personId: adminUser.id,
        roleId: adminRole.id,
        schoolId: newSchool.id
      });
    }

    console.log('✅ Admin user created');

    // Create attendance codes
    const attendanceCodes = [
      { code: 'P', description: 'Present', isAbsence: false, countsToward: true },
      { code: 'A', description: 'Absent', isAbsence: true, countsToward: true },
      { code: 'L', description: 'Late', isAbsence: false, countsToward: true },
      { code: 'E', description: 'Excused', isAbsence: true, countsToward: false },
      { code: 'S', description: 'Sick', isAbsence: true, countsToward: false },
      { code: 'T', description: 'Tardy', isAbsence: false, countsToward: true }
    ];

    for (const code of attendanceCodes) {
      await db.insert(attendanceCode).values(code);
    }

    console.log('✅ Attendance codes created');

    // Create grade scale
    const [gradeScale] = await db
      .insert(gradeScale)
      .values({
        schoolId: newSchool.id,
        name: 'Standard Grade Scale',
        bands: [
          { min: 90, max: 100, grade: 'A+', description: 'Excellent' },
          { min: 85, max: 89, grade: 'A', description: 'Very Good' },
          { min: 80, max: 84, grade: 'B+', description: 'Good' },
          { min: 75, max: 79, grade: 'B', description: 'Above Average' },
          { min: 70, max: 74, grade: 'C+', description: 'Average' },
          { min: 65, max: 69, grade: 'C', description: 'Below Average' },
          { min: 60, max: 64, grade: 'D+', description: 'Poor' },
          { min: 50, max: 59, grade: 'D', description: 'Very Poor' },
          { min: 0, max: 49, grade: 'F', description: 'Fail' }
        ]
      })
      .returning();

    console.log('✅ Grade scale created');

    console.log('🎉 Database seeded successfully!');
    console.log('📧 Admin login: admin@madrasati.edu.ps');
    console.log('🔑 Admin password: admin123');
    console.log('🆔 Admin government ID: 123456789');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seed if this file is executed directly
if (import.meta.main) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seed completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seed failed:', error);
      process.exit(1);
    });
}
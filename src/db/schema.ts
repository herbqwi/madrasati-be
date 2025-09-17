import { 
  pgTable, 
  text, 
  timestamp, 
  uuid, 
  varchar, 
  boolean, 
  integer, 
  numeric, 
  date, 
  time, 
  jsonb, 
  smallint,
  bigint,
  unique
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Core / Org Tables
export const school = pgTable('school', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  locale: text('locale').notNull().default('ar'),
  timezone: text('timezone').notNull().default('Asia/Gaza'),
  contactInfo: jsonb('contact_info'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  codeIdx: unique('school_code_unique').on(table.code)
}));

export const department = pgTable('department', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  code: text('code').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  schoolCodeIdx: unique('department_school_code_unique').on(table.schoolId, table.code)
}));

export const person = pgTable('person', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  governmentId: text('government_id').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  fullName: text('full_name').notNull(),
  dob: date('dob'),
  gender: text('gender'),
  phone: text('phone'),
  email: text('email'),
  passwordHash: text('password_hash').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  authProvider: text('auth_provider').notNull().default('local'),
  authMetadata: jsonb('auth_metadata'),
  mfaEnabled: boolean('mfa_enabled').notNull().default(false),
  address: jsonb('address'),
  avatarUrl: text('avatar_url'),
  rolesCached: jsonb('roles_cached'),
  homeroomClassId: uuid('homeroom_class_id'),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  governmentIdIdx: unique('person_government_id_unique').on(table.governmentId),
  schoolGovernmentIdIdx: unique('person_school_government_id_unique').on(table.schoolId, table.governmentId)
}));

export const role = pgTable('role', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const personRole = pgTable('person_role', {
  id: uuid('id').defaultRandom().primaryKey(),
  personId: uuid('person_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  roleId: uuid('role_id').notNull().references(() => role.id, { onDelete: 'cascade' }),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  departmentId: uuid('department_id').references(() => department.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  personRoleIdx: unique('person_role_unique').on(table.personId, table.roleId, table.schoolId)
}));

export const guardianLink = pgTable('guardian_link', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  guardianId: uuid('guardian_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  relation: text('relation').notNull(),
  isPrimary: boolean('is_primary').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  studentGuardianIdx: unique('guardian_link_unique').on(table.studentId, table.guardianId)
}));

export const rbacPermission = pgTable('rbac_permission', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const rolePermission = pgTable('role_permission', {
  id: uuid('id').defaultRandom().primaryKey(),
  roleId: uuid('role_id').notNull().references(() => role.id, { onDelete: 'cascade' }),
  permissionId: uuid('permission_id').notNull().references(() => rbacPermission.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  rolePermissionIdx: unique('role_permission_unique').on(table.roleId, table.permissionId)
}));

// Classes & Subjects
export const class_ = pgTable('class', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  label: text('label'),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  homeroomTeacherId: uuid('homeroom_teacher_id').references(() => person.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const subject = pgTable('subject', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  code: text('code').notNull(),
  name: text('name').notNull(),
  departmentId: uuid('department_id').notNull().references(() => department.id, { onDelete: 'cascade' }),
  credits: numeric('credits'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  schoolCodeIdx: unique('subject_school_code_unique').on(table.schoolId, table.code)
}));

export const subjectOffering = pgTable('subject_offering', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  subjectId: uuid('subject_id').notNull().references(() => subject.id, { onDelete: 'cascade' }),
  classId: uuid('class_id').notNull().references(() => class_.id, { onDelete: 'cascade' }),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  termLabel: text('term_label'),
  syllabus: jsonb('syllabus'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const teacherAssignment = pgTable('teacher_assignment', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  teacherId: uuid('teacher_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('teacher'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  offeringTeacherIdx: unique('teacher_assignment_unique').on(table.subjectOfferingId, table.teacherId)
}));

export const studentEnrollment = pgTable('student_enrollment', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  enrolledAt: date('enrolled_at').notNull().defaultNow(),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  offeringStudentIdx: unique('student_enrollment_unique').on(table.subjectOfferingId, table.studentId)
}));

// Type exports
export type School = typeof school.$inferSelect;
export type NewSchool = typeof school.$inferInsert;

export type Department = typeof department.$inferSelect;
export type NewDepartment = typeof department.$inferInsert;

export type Person = typeof person.$inferSelect;
export type NewPerson = typeof person.$inferInsert;

export type Role = typeof role.$inferSelect;
export type NewRole = typeof role.$inferInsert;

export type PersonRole = typeof personRole.$inferSelect;
export type NewPersonRole = typeof personRole.$inferInsert;

export type GuardianLink = typeof guardianLink.$inferSelect;
export type NewGuardianLink = typeof guardianLink.$inferInsert;

export type RbacPermission = typeof rbacPermission.$inferSelect;
export type NewRbacPermission = typeof rbacPermission.$inferInsert;

export type RolePermission = typeof rolePermission.$inferSelect;
export type NewRolePermission = typeof rolePermission.$inferInsert;

export type Class = typeof class_.$inferSelect;
export type NewClass = typeof class_.$inferInsert;

export type Subject = typeof subject.$inferSelect;
export type NewSubject = typeof subject.$inferInsert;

export type SubjectOffering = typeof subjectOffering.$inferSelect;
export type NewSubjectOffering = typeof subjectOffering.$inferInsert;

export type TeacherAssignment = typeof teacherAssignment.$inferSelect;
export type NewTeacherAssignment = typeof teacherAssignment.$inferInsert;

export type StudentEnrollment = typeof studentEnrollment.$inferSelect;
export type NewStudentEnrollment = typeof studentEnrollment.$inferInsert;

// Timetable & Rooms
export const room = pgTable('room', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  capacity: integer('capacity').notNull(),
  resources: jsonb('resources'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const period = pgTable('period', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const timetableEntry = pgTable('timetable_entry', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  teacherId: uuid('teacher_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  roomId: uuid('room_id').notNull().references(() => room.id, { onDelete: 'cascade' }),
  weekday: smallint('weekday').notNull(),
  periodId: uuid('period_id').notNull().references(() => period.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

// Attendance
export const attendanceCode = pgTable('attendance_code', {
  code: text('code').primaryKey(),
  description: text('description').notNull(),
  isAbsence: boolean('is_absence').notNull().default(false),
  countsToward: boolean('counts_toward').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const attendanceSession = pgTable('attendance_session', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  timetableEntryId: uuid('timetable_entry_id').references(() => timetableEntry.id),
  sessionDate: date('session_date').notNull(),
  startedBy: uuid('started_by').notNull().references(() => person.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const attendanceRecord = pgTable('attendance_record', {
  id: uuid('id').defaultRandom().primaryKey(),
  attendanceSessionId: uuid('attendance_session_id').notNull().references(() => attendanceSession.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  code: text('code').notNull().references(() => attendanceCode.code),
  markedAt: timestamp('marked_at', { withTimezone: true }).defaultNow().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  sessionStudentIdx: unique('attendance_record_unique').on(table.attendanceSessionId, table.studentId)
}));

// LMS: Lessons, Files, Social
export const lesson = pgTable('lesson', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: jsonb('content').notNull(),
  position: integer('position').notNull(),
  resources: jsonb('resources'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const fileAsset = pgTable('file_asset', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  ownerId: uuid('owner_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  mime: text('mime').notNull(),
  size: bigint('size', { mode: 'number' }).notNull(),
  meta: jsonb('meta'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const attachment = pgTable('attachment', {
  id: uuid('id').defaultRandom().primaryKey(),
  fileAssetId: uuid('file_asset_id').notNull().references(() => fileAsset.id, { onDelete: 'cascade' }),
  parentType: text('parent_type').notNull(),
  parentId: uuid('parent_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const post = pgTable('post', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  type: text('type').notNull().default('post'),
  title: text('title').notNull(),
  body: text('body').notNull(),
  pinned: boolean('pinned').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const comment = pgTable('comment', {
  id: uuid('id').defaultRandom().primaryKey(),
  postId: uuid('post_id').notNull().references(() => post.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  parentCommentId: uuid('parent_comment_id').references(() => comment.id),
  depth: smallint('depth').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const reaction = pgTable('reaction', {
  id: uuid('id').defaultRandom().primaryKey(),
  parentType: text('parent_type').notNull(),
  parentId: uuid('parent_id').notNull(),
  personId: uuid('person_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  parentPersonIdx: unique('reaction_unique').on(table.parentType, table.parentId, table.personId)
}));

// Additional type exports
export type Room = typeof room.$inferSelect;
export type NewRoom = typeof room.$inferInsert;

export type Period = typeof period.$inferSelect;
export type NewPeriod = typeof period.$inferInsert;

export type TimetableEntry = typeof timetableEntry.$inferSelect;
export type NewTimetableEntry = typeof timetableEntry.$inferInsert;

export type AttendanceCode = typeof attendanceCode.$inferSelect;
export type NewAttendanceCode = typeof attendanceCode.$inferInsert;

export type AttendanceSession = typeof attendanceSession.$inferSelect;
export type NewAttendanceSession = typeof attendanceSession.$inferInsert;

export type AttendanceRecord = typeof attendanceRecord.$inferSelect;
export type NewAttendanceRecord = typeof attendanceRecord.$inferInsert;

export type Lesson = typeof lesson.$inferSelect;
export type NewLesson = typeof lesson.$inferInsert;

export type FileAsset = typeof fileAsset.$inferSelect;
export type NewFileAsset = typeof fileAsset.$inferInsert;

export type Attachment = typeof attachment.$inferSelect;
export type NewAttachment = typeof attachment.$inferInsert;

export type Post = typeof post.$inferSelect;
export type NewPost = typeof post.$inferInsert;

export type Comment = typeof comment.$inferSelect;
export type NewComment = typeof comment.$inferInsert;

export type Reaction = typeof reaction.$inferSelect;
export type NewReaction = typeof reaction.$inferInsert;

// Assessments & Gradebook
export const questionBank = pgTable('question_bank', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  ownerId: uuid('owner_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const question = pgTable('question', {
  id: uuid('id').defaultRandom().primaryKey(),
  questionBankId: uuid('question_bank_id').notNull().references(() => questionBank.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  stem: text('stem').notNull(),
  choices: jsonb('choices'),
  answerKey: jsonb('answer_key').notNull(),
  points: numeric('points').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const assessment = pgTable('assessment', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  creatorId: uuid('creator_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  type: text('type').notNull(),
  dueAt: timestamp('due_at', { withTimezone: true }),
  settings: jsonb('settings'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const assessmentItem = pgTable('assessment_item', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').references(() => question.id, { onDelete: 'cascade' }),
  maxPoints: numeric('max_points').notNull(),
  position: integer('position').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const gradingRubric = pgTable('grading_rubric', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  schema: jsonb('schema').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const submission = pgTable('submission', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
  content: jsonb('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  assessmentStudentIdx: unique('submission_unique').on(table.assessmentId, table.studentId)
}));

export const attempt = pgTable('attempt', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  attemptNo: integer('attempt_no').notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  responses: jsonb('responses').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const gradebookCategory = pgTable('gradebook_category', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectOfferingId: uuid('subject_offering_id').notNull().references(() => subjectOffering.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  weightPct: numeric('weight_pct').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const grade = pgTable('grade', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  graderId: uuid('grader_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  points: numeric('points').notNull(),
  gradeJson: jsonb('grade_json'),
  gradedAt: timestamp('graded_at', { withTimezone: true }).defaultNow().notNull(),
  isFinal: boolean('is_final').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const gradeScale = pgTable('grade_scale', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  bands: jsonb('bands').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const assessmentAnalytics = pgTable('assessment_analytics', {
  id: uuid('id').defaultRandom().primaryKey(),
  assessmentId: uuid('assessment_id').notNull().references(() => assessment.id, { onDelete: 'cascade' }),
  stats: jsonb('stats').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const studentProgressSnapshot = pgTable('student_progress_snapshot', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('student_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  classId: uuid('class_id').notNull().references(() => class_.id, { onDelete: 'cascade' }),
  periodStart: date('period_start').notNull(),
  periodEnd: date('period_end').notNull(),
  metrics: jsonb('metrics').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

// Notifications and Automation
export const notificationPreference = pgTable('notification_preference', {
  id: uuid('id').defaultRandom().primaryKey(),
  personId: uuid('person_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  channel: text('channel').notNull(),
  enabled: boolean('enabled').notNull().default(true),
  settings: jsonb('settings'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  personTypeChannelIdx: unique('notification_preference_unique').on(table.personId, table.type, table.channel)
}));

export const notification = pgTable('notification', {
  id: uuid('id').defaultRandom().primaryKey(),
  personId: uuid('person_id').notNull().references(() => person.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  data: jsonb('data'),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const automationJob = pgTable('automation_job', {
  id: uuid('id').defaultRandom().primaryKey(),
  schoolId: uuid('school_id').notNull().references(() => school.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  status: text('status').notNull().default('pending'),
  payload: jsonb('payload').notNull(),
  result: jsonb('result'),
  error: text('error'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

// Assessment and Gradebook type exports
export type QuestionBank = typeof questionBank.$inferSelect;
export type NewQuestionBank = typeof questionBank.$inferInsert;

export type Question = typeof question.$inferSelect;
export type NewQuestion = typeof question.$inferInsert;

export type Assessment = typeof assessment.$inferSelect;
export type NewAssessment = typeof assessment.$inferInsert;

export type AssessmentItem = typeof assessmentItem.$inferSelect;
export type NewAssessmentItem = typeof assessmentItem.$inferInsert;

export type GradingRubric = typeof gradingRubric.$inferSelect;
export type NewGradingRubric = typeof gradingRubric.$inferInsert;

export type Submission = typeof submission.$inferSelect;
export type NewSubmission = typeof submission.$inferInsert;

export type Attempt = typeof attempt.$inferSelect;
export type NewAttempt = typeof attempt.$inferInsert;

export type GradebookCategory = typeof gradebookCategory.$inferSelect;
export type NewGradebookCategory = typeof gradebookCategory.$inferInsert;

export type Grade = typeof grade.$inferSelect;
export type NewGrade = typeof grade.$inferInsert;

export type GradeScale = typeof gradeScale.$inferSelect;
export type NewGradeScale = typeof gradeScale.$inferInsert;

export type AssessmentAnalytics = typeof assessmentAnalytics.$inferSelect;
export type NewAssessmentAnalytics = typeof assessmentAnalytics.$inferInsert;

export type StudentProgressSnapshot = typeof studentProgressSnapshot.$inferSelect;
export type NewStudentProgressSnapshot = typeof studentProgressSnapshot.$inferInsert;

export type NotificationPreference = typeof notificationPreference.$inferSelect;
export type NewNotificationPreference = typeof notificationPreference.$inferInsert;

export type Notification = typeof notification.$inferSelect;
export type NewNotification = typeof notification.$inferInsert;

export type AutomationJob = typeof automationJob.$inferSelect;
export type NewAutomationJob = typeof automationJob.$inferInsert;


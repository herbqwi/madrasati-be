# Madrasati School Management System Backend

A comprehensive school management system backend built with TypeScript, tRPC, Drizzle ORM, and PostgreSQL.

## 🚀 Features

- **User Management**: Complete person management with roles and permissions
- **Class Management**: Create and manage classes with student enrollment
- **Subject Management**: Organize subjects by departments
- **Subject Offerings**: Link subjects to classes with teachers and students
- **Attendance Tracking**: Mark and track student attendance
- **Learning Management System**: Posts, comments, reactions, and lessons
- **Assessment System**: Create and manage assessments with grading
- **Gradebook**: Comprehensive grade management
- **Notifications**: User notification preferences and delivery
- **Multi-tenant**: School-scoped data with proper isolation

## 🛠️ Tech Stack

- **Runtime**: Bun
- **Framework**: Hono
- **API**: tRPC v10
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT with government ID
- **Validation**: Zod schemas
- **Logging**: Pino

## 📋 Prerequisites

- Node.js 18+ or Bun
- PostgreSQL 13+
- Git

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd madrasati-be
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=4000
PUBLIC_URL=http://localhost:4000

POSTGRES_URL=postgres://postgres:postgres@localhost:5432/madrasati

JWT_ISS=madrasati
JWT_AUD=madrasati-fe
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
JWT_EXPIRES_IN=15m
JWT_REMEMBER_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

### 3. Database Setup

```bash
# Run migrations
npm run migrate:run

# Seed the database
npm run seed
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:4000`

## 📚 API Documentation

### Authentication

#### Login
```typescript
// POST /trpc/auth.signIn
{
  "citizenshipId": "123456789",
  "password": "password123",
  "rememberMe": false
}
```

#### Register (Development Only)
```typescript
// POST /trpc/auth.signUp
{
  "citizenshipId": "123456789",
  "password": "password123",
  "role": "student"
}
```

### Person Management

#### Get Current User
```typescript
// GET /trpc/person.getMe
// Returns: Current user profile with roles
```

#### Update Profile
```typescript
// POST /trpc/person.updateProfile
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

#### Search Persons
```typescript
// GET /trpc/person.search
{
  "query": "john",
  "role": "student",
  "limit": 20,
  "offset": 0
}
```

#### Assign Role (Admin Only)
```typescript
// POST /trpc/person.assignRole
{
  "personId": "uuid",
  "roleId": "uuid",
  "departmentId": "uuid" // optional
}
```

#### Link Guardian
```typescript
// POST /trpc/person.linkGuardian
{
  "studentId": "uuid",
  "guardianId": "uuid",
  "relation": "father",
  "isPrimary": true
}
```

### Class Management

#### Create Class (Admin Only)
```typescript
// POST /trpc/class.create
{
  "name": "Grade 10A",
  "label": "Advanced",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "homeroomTeacherId": "uuid" // optional
}
```

#### List Classes
```typescript
// GET /trpc/class.list
{
  "limit": 20,
  "offset": 0,
  "search": "grade 10",
  "status": "active"
}
```

#### Add Student to Class
```typescript
// POST /trpc/class.addStudent
{
  "classId": "uuid",
  "studentId": "uuid"
}
```

#### Move Students Between Classes
```typescript
// POST /trpc/class.moveStudents
{
  "classId": "uuid",
  "studentIds": ["uuid1", "uuid2"],
  "newClassId": "uuid"
}
```

### Subject Management

#### Create Subject (Admin Only)
```typescript
// POST /trpc/subject.create
{
  "code": "MATH101",
  "name": "Mathematics",
  "departmentId": "uuid",
  "credits": 3
}
```

#### List Subjects
```typescript
// GET /trpc/subject.list
{
  "limit": 20,
  "offset": 0,
  "search": "math",
  "departmentId": "uuid"
}
```

### Subject Offerings

#### Create Subject Offering (Admin Only)
```typescript
// POST /trpc/subjectOffering.create
{
  "subjectId": "uuid",
  "classId": "uuid",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "termLabel": "Fall 2024",
  "syllabus": { "topics": ["Algebra", "Geometry"] }
}
```

#### List Subject Offerings
```typescript
// GET /trpc/subjectOffering.list
{
  "limit": 20,
  "offset": 0,
  "classId": "uuid",
  "subjectId": "uuid",
  "search": "math"
}
```

### Attendance Management

#### Start Attendance Session
```typescript
// POST /trpc/attendance.startSession
{
  "subjectOfferingId": "uuid",
  "timetableEntryId": "uuid", // optional
  "sessionDate": "2024-01-15"
}
```

#### Mark Attendance
```typescript
// POST /trpc/attendance.mark
{
  "attendanceSessionId": "uuid",
  "studentId": "uuid",
  "code": "P", // P=Present, A=Absent, L=Late, E=Excused
  "notes": "Optional notes"
}
```

#### Bulk Mark Attendance
```typescript
// POST /trpc/attendance.bulkMark
{
  "attendanceSessionId": "uuid",
  "records": [
    { "studentId": "uuid1", "code": "P" },
    { "studentId": "uuid2", "code": "A", "notes": "Sick" }
  ]
}
```

#### Get Attendance Summary
```typescript
// GET /trpc/attendance.getSummaryByStudent
{
  "studentId": "uuid",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31"
}
```

### Learning Management System (LMS)

#### Create Post
```typescript
// POST /trpc/lms.post.create
{
  "subjectOfferingId": "uuid",
  "type": "announcement", // post, announcement, assignment, lesson
  "title": "Important Announcement",
  "body": "Content of the post",
  "pinned": false
}
```

#### List Posts
```typescript
// GET /trpc/lms.post.list
{
  "subjectOfferingId": "uuid",
  "limit": 20,
  "offset": 0,
  "type": "announcement",
  "pinned": false
}
```

#### Create Comment
```typescript
// POST /trpc/lms.comment.create
{
  "postId": "uuid",
  "body": "This is a comment",
  "parentCommentId": "uuid" // optional for replies
}
```

#### Add Reaction
```typescript
// POST /trpc/lms.reaction.create
{
  "parentType": "post", // post or comment
  "parentId": "uuid",
  "kind": "like" // like, love, laugh, etc.
}
```

#### Create Lesson
```typescript
// POST /trpc/lms.lesson.create
{
  "subjectOfferingId": "uuid",
  "title": "Introduction to Algebra",
  "content": { "sections": [...] },
  "position": 1,
  "resources": { "files": [...] }
}
```

## 🔐 Authentication & Authorization

### JWT Token Structure
```typescript
{
  "sub": "person-uuid",
  "role": "admin|manager|teacher|student|parent",
  "iss": "madrasati",
  "aud": "madrasati-fe",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Role-Based Access Control

- **Admin**: Full system access
- **Manager**: School management (no user management)
- **Teacher**: Teaching-related functions
- **Student**: Read-only access to their data
- **Parent**: Read-only access to their children's data

### Protected Procedures

- `protectedProcedure`: Requires authentication
- `adminProcedure`: Requires admin or manager role

## 🗄️ Database Schema

### Core Tables

- `school`: School information
- `department`: Academic departments
- `person`: Users (students, teachers, parents, admins)
- `role`: System roles
- `person_role`: User role assignments
- `guardian_link`: Parent-child relationships

### Academic Tables

- `class`: Classes/grades
- `subject`: Academic subjects
- `subject_offering`: Subject offerings for specific classes
- `teacher_assignment`: Teacher assignments to offerings
- `student_enrollment`: Student enrollments in offerings

### Attendance Tables

- `attendance_code`: Attendance codes (P, A, L, E, etc.)
- `attendance_session`: Attendance sessions
- `attendance_record`: Individual attendance records

### LMS Tables

- `post`: Posts and announcements
- `comment`: Comments on posts
- `reaction`: Reactions to posts/comments
- `lesson`: Lesson content
- `file_asset`: File attachments
- `attachment`: File attachments to various entities

### Assessment Tables

- `question_bank`: Question banks
- `question`: Individual questions
- `assessment`: Assessments/exams
- `assessment_item`: Items in assessments
- `submission`: Student submissions
- `grade`: Grades and scores
- `gradebook_category`: Grade categories

## 🚀 Deployment

### Production Environment Variables

```env
NODE_ENV=production
PORT=4000
PUBLIC_URL=https://api.madrasati.edu.ps

POSTGRES_URL=postgres://user:password@host:5432/madrasati

JWT_ISS=madrasati
JWT_AUD=madrasati-fe
JWT_SECRET=your-production-secret-key
JWT_EXPIRES_IN=15m
JWT_REMEMBER_EXPIRES_IN=7d

CORS_ORIGIN=https://madrasati.edu.ps
```

### Docker Deployment

```dockerfile
FROM oven/bun:1 as base
WORKDIR /app

# Install dependencies
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Build and start
RUN bun run build
EXPOSE 4000
CMD ["bun", "run", "start"]
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📝 API Examples

### Frontend Integration

```typescript
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './trpc/router';

const client = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:4000/trpc',
      headers: {
        authorization: `Bearer ${token}`,
      },
    }),
  ],
});

// Get current user
const user = await client.person.getMe.query();

// Create a class
const newClass = await client.class.create.mutate({
  name: 'Grade 10A',
  startDate: '2024-01-01',
  endDate: '2024-12-31'
});

// Mark attendance
await client.attendance.mark.mutate({
  attendanceSessionId: 'uuid',
  studentId: 'uuid',
  code: 'P'
});
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: support@madrasati.edu.ps
- Documentation: [docs.madrasati.edu.ps](https://docs.madrasati.edu.ps)

---

**Madrasati School Management System** - Empowering education through technology 🎓
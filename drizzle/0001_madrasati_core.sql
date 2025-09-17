-- Create school table
CREATE TABLE "school" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"locale" text DEFAULT 'ar' NOT NULL,
	"timezone" text DEFAULT 'Asia/Gaza' NOT NULL,
	"contact_info" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "school_code_unique" UNIQUE("code")
);

-- Create department table
CREATE TABLE "department" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "department_school_code_unique" UNIQUE("school_id","code")
);

-- Create person table (replacing users)
CREATE TABLE "person" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"government_id" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"full_name" text NOT NULL,
	"dob" date,
	"gender" text,
	"phone" text,
	"email" text,
	"password_hash" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp with time zone,
	"auth_provider" text DEFAULT 'local' NOT NULL,
	"auth_metadata" jsonb,
	"mfa_enabled" boolean DEFAULT false NOT NULL,
	"address" jsonb,
	"avatar_url" text,
	"roles_cached" jsonb,
	"homeroom_class_id" uuid,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "person_government_id_unique" UNIQUE("government_id"),
	CONSTRAINT "person_school_government_id_unique" UNIQUE("school_id","government_id")
);

-- Create role table
CREATE TABLE "role" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "role_code_unique" UNIQUE("code")
);

-- Create person_role table
CREATE TABLE "person_role" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"person_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"school_id" uuid NOT NULL,
	"department_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "person_role_unique" UNIQUE("person_id","role_id","school_id")
);

-- Create guardian_link table
CREATE TABLE "guardian_link" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"guardian_id" uuid NOT NULL,
	"relation" text NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guardian_link_unique" UNIQUE("student_id","guardian_id")
);

-- Create rbac_permission table
CREATE TABLE "rbac_permission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rbac_permission_code_unique" UNIQUE("code")
);

-- Create role_permission table
CREATE TABLE "role_permission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "role_permission_unique" UNIQUE("role_id","permission_id")
);

-- Create class table
CREATE TABLE "class" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"label" text,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"homeroom_teacher_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create subject table
CREATE TABLE "subject" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"department_id" uuid NOT NULL,
	"credits" numeric,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subject_school_code_unique" UNIQUE("school_id","code")
);

-- Create subject_offering table
CREATE TABLE "subject_offering" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"term_label" text,
	"syllabus" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create teacher_assignment table
CREATE TABLE "teacher_assignment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"teacher_id" uuid NOT NULL,
	"role" text DEFAULT 'teacher' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "teacher_assignment_unique" UNIQUE("subject_offering_id","teacher_id")
);

-- Create student_enrollment table
CREATE TABLE "student_enrollment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"enrolled_at" date DEFAULT now() NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_enrollment_unique" UNIQUE("subject_offering_id","student_id")
);

-- Create room table
CREATE TABLE "room" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"capacity" integer NOT NULL,
	"resources" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create period table
CREATE TABLE "period" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create timetable_entry table
CREATE TABLE "timetable_entry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"teacher_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"weekday" smallint NOT NULL,
	"period_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create attendance_code table
CREATE TABLE "attendance_code" (
	"code" text PRIMARY KEY NOT NULL,
	"description" text NOT NULL,
	"is_absence" boolean DEFAULT false NOT NULL,
	"counts_toward" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create attendance_session table
CREATE TABLE "attendance_session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"timetable_entry_id" uuid,
	"session_date" date NOT NULL,
	"started_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create attendance_record table
CREATE TABLE "attendance_record" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attendance_session_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"code" text NOT NULL,
	"marked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attendance_record_unique" UNIQUE("attendance_session_id","student_id")
);

-- Create lesson table
CREATE TABLE "lesson" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"title" text NOT NULL,
	"content" jsonb NOT NULL,
	"position" integer NOT NULL,
	"resources" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create file_asset table
CREATE TABLE "file_asset" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"owner_id" uuid NOT NULL,
	"url" text NOT NULL,
	"mime" text NOT NULL,
	"size" bigint NOT NULL,
	"meta" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create attachment table
CREATE TABLE "attachment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"file_asset_id" uuid NOT NULL,
	"parent_type" text NOT NULL,
	"parent_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create post table
CREATE TABLE "post" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"type" text DEFAULT 'post' NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"pinned" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create comment table
CREATE TABLE "comment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"parent_comment_id" uuid,
	"depth" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create reaction table
CREATE TABLE "reaction" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_type" text NOT NULL,
	"parent_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reaction_unique" UNIQUE("parent_type","parent_id","person_id")
);

-- Create question_bank table
CREATE TABLE "question_bank" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"owner_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create question table
CREATE TABLE "question" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_bank_id" uuid NOT NULL,
	"type" text NOT NULL,
	"stem" text NOT NULL,
	"choices" jsonb,
	"answer_key" jsonb NOT NULL,
	"points" numeric NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create assessment table
CREATE TABLE "assessment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"creator_id" uuid NOT NULL,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"due_at" timestamp with time zone,
	"settings" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create assessment_item table
CREATE TABLE "assessment_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"question_id" uuid,
	"max_points" numeric NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create grading_rubric table
CREATE TABLE "grading_rubric" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"schema" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create submission table
CREATE TABLE "submission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"content" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "submission_unique" UNIQUE("assessment_id","student_id")
);

-- Create attempt table
CREATE TABLE "attempt" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"attempt_no" integer NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone,
	"responses" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create gradebook_category table
CREATE TABLE "gradebook_category" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_offering_id" uuid NOT NULL,
	"name" text NOT NULL,
	"weight_pct" numeric NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create grade table
CREATE TABLE "grade" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"grader_id" uuid NOT NULL,
	"points" numeric NOT NULL,
	"grade_json" jsonb,
	"graded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_final" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create grade_scale table
CREATE TABLE "grade_scale" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"name" text NOT NULL,
	"bands" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create assessment_analytics table
CREATE TABLE "assessment_analytics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"stats" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create student_progress_snapshot table
CREATE TABLE "student_progress_snapshot" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"metrics" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create notification_preference table
CREATE TABLE "notification_preference" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"person_id" uuid NOT NULL,
	"type" text NOT NULL,
	"channel" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"settings" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_preference_unique" UNIQUE("person_id","type","channel")
);

-- Create notification table
CREATE TABLE "notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"person_id" uuid NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"data" jsonb,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Create automation_job table
CREATE TABLE "automation_job" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"payload" jsonb NOT NULL,
	"result" jsonb,
	"error" text,
	"scheduled_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Add foreign key constraints
ALTER TABLE "department" ADD CONSTRAINT "department_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "person" ADD CONSTRAINT "person_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "person_role" ADD CONSTRAINT "person_role_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "person_role" ADD CONSTRAINT "person_role_role_id_role_id_fk" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE cascade;
ALTER TABLE "person_role" ADD CONSTRAINT "person_role_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "person_role" ADD CONSTRAINT "person_role_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "department"("id") ON DELETE cascade;
ALTER TABLE "guardian_link" ADD CONSTRAINT "guardian_link_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "guardian_link" ADD CONSTRAINT "guardian_link_guardian_id_person_id_fk" FOREIGN KEY ("guardian_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_role_id_role_id_fk" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE cascade;
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_permission_id_rbac_permission_id_fk" FOREIGN KEY ("permission_id") REFERENCES "rbac_permission"("id") ON DELETE cascade;
ALTER TABLE "class" ADD CONSTRAINT "class_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "class" ADD CONSTRAINT "class_homeroom_teacher_id_person_id_fk" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "person"("id");
ALTER TABLE "subject" ADD CONSTRAINT "subject_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "subject" ADD CONSTRAINT "subject_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "department"("id") ON DELETE cascade;
ALTER TABLE "subject_offering" ADD CONSTRAINT "subject_offering_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "subject_offering" ADD CONSTRAINT "subject_offering_subject_id_subject_id_fk" FOREIGN KEY ("subject_id") REFERENCES "subject"("id") ON DELETE cascade;
ALTER TABLE "subject_offering" ADD CONSTRAINT "subject_offering_class_id_class_id_fk" FOREIGN KEY ("class_id") REFERENCES "class"("id") ON DELETE cascade;
ALTER TABLE "teacher_assignment" ADD CONSTRAINT "teacher_assignment_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "teacher_assignment" ADD CONSTRAINT "teacher_assignment_teacher_id_person_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "student_enrollment" ADD CONSTRAINT "student_enrollment_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "student_enrollment" ADD CONSTRAINT "student_enrollment_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "room" ADD CONSTRAINT "room_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "period" ADD CONSTRAINT "period_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "timetable_entry" ADD CONSTRAINT "timetable_entry_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "timetable_entry" ADD CONSTRAINT "timetable_entry_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "timetable_entry" ADD CONSTRAINT "timetable_entry_teacher_id_person_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "timetable_entry" ADD CONSTRAINT "timetable_entry_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "room"("id") ON DELETE cascade;
ALTER TABLE "timetable_entry" ADD CONSTRAINT "timetable_entry_period_id_period_id_fk" FOREIGN KEY ("period_id") REFERENCES "period"("id") ON DELETE cascade;
ALTER TABLE "attendance_session" ADD CONSTRAINT "attendance_session_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "attendance_session" ADD CONSTRAINT "attendance_session_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "attendance_session" ADD CONSTRAINT "attendance_session_timetable_entry_id_timetable_entry_id_fk" FOREIGN KEY ("timetable_entry_id") REFERENCES "timetable_entry"("id");
ALTER TABLE "attendance_session" ADD CONSTRAINT "attendance_session_started_by_person_id_fk" FOREIGN KEY ("started_by") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "attendance_record" ADD CONSTRAINT "attendance_record_attendance_session_id_attendance_session_id_fk" FOREIGN KEY ("attendance_session_id") REFERENCES "attendance_session"("id") ON DELETE cascade;
ALTER TABLE "attendance_record" ADD CONSTRAINT "attendance_record_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "attendance_record" ADD CONSTRAINT "attendance_record_code_attendance_code_code_fk" FOREIGN KEY ("code") REFERENCES "attendance_code"("code");
ALTER TABLE "lesson" ADD CONSTRAINT "lesson_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "file_asset" ADD CONSTRAINT "file_asset_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "file_asset" ADD CONSTRAINT "file_asset_owner_id_person_id_fk" FOREIGN KEY ("owner_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_file_asset_id_file_asset_id_fk" FOREIGN KEY ("file_asset_id") REFERENCES "file_asset"("id") ON DELETE cascade;
ALTER TABLE "post" ADD CONSTRAINT "post_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "post" ADD CONSTRAINT "post_author_id_person_id_fk" FOREIGN KEY ("author_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "comment" ADD CONSTRAINT "comment_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE cascade;
ALTER TABLE "comment" ADD CONSTRAINT "comment_author_id_person_id_fk" FOREIGN KEY ("author_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "comment" ADD CONSTRAINT "comment_parent_comment_id_comment_id_fk" FOREIGN KEY ("parent_comment_id") REFERENCES "comment"("id");
ALTER TABLE "reaction" ADD CONSTRAINT "reaction_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "question_bank" ADD CONSTRAINT "question_bank_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "question_bank" ADD CONSTRAINT "question_bank_owner_id_person_id_fk" FOREIGN KEY ("owner_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "question" ADD CONSTRAINT "question_question_bank_id_question_bank_id_fk" FOREIGN KEY ("question_bank_id") REFERENCES "question_bank"("id") ON DELETE cascade;
ALTER TABLE "assessment" ADD CONSTRAINT "assessment_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "assessment" ADD CONSTRAINT "assessment_creator_id_person_id_fk" FOREIGN KEY ("creator_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "assessment_item" ADD CONSTRAINT "assessment_item_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "assessment_item" ADD CONSTRAINT "assessment_item_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "question"("id") ON DELETE cascade;
ALTER TABLE "grading_rubric" ADD CONSTRAINT "grading_rubric_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "submission" ADD CONSTRAINT "submission_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "submission" ADD CONSTRAINT "submission_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "attempt" ADD CONSTRAINT "attempt_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "attempt" ADD CONSTRAINT "attempt_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "gradebook_category" ADD CONSTRAINT "gradebook_category_subject_offering_id_subject_offering_id_fk" FOREIGN KEY ("subject_offering_id") REFERENCES "subject_offering"("id") ON DELETE cascade;
ALTER TABLE "grade" ADD CONSTRAINT "grade_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "grade" ADD CONSTRAINT "grade_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "grade" ADD CONSTRAINT "grade_grader_id_person_id_fk" FOREIGN KEY ("grader_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "grade_scale" ADD CONSTRAINT "grade_scale_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;
ALTER TABLE "assessment_analytics" ADD CONSTRAINT "assessment_analytics_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "assessment"("id") ON DELETE cascade;
ALTER TABLE "student_progress_snapshot" ADD CONSTRAINT "student_progress_snapshot_student_id_person_id_fk" FOREIGN KEY ("student_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "student_progress_snapshot" ADD CONSTRAINT "student_progress_snapshot_class_id_class_id_fk" FOREIGN KEY ("class_id") REFERENCES "class"("id") ON DELETE cascade;
ALTER TABLE "notification_preference" ADD CONSTRAINT "notification_preference_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "notification" ADD CONSTRAINT "notification_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE cascade;
ALTER TABLE "automation_job" ADD CONSTRAINT "automation_job_school_id_school_id_fk" FOREIGN KEY ("school_id") REFERENCES "school"("id") ON DELETE cascade;

-- Drop old users table
DROP TABLE "users";
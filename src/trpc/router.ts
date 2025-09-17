import { router } from "./trpc.js";
import { authRouter } from "./routers/auth.js";
import { personRouter } from "../modules/person/person.router.js";
import { classRouter } from "../modules/class/class.router.js";
import { subjectRouter } from "../modules/subject/subject.router.js";
import { subjectOfferingRouter } from "../modules/subjectOffering/subjectOffering.router.js";
import { attendanceRouter } from "../modules/attendance/attendance.router.js";
import { lmsRouter } from "../modules/lms/lms.router.js";

export const appRouter = router({
  auth: authRouter,
  person: personRouter,
  class: classRouter,
  subject: subjectRouter,
  subjectOffering: subjectOfferingRouter,
  attendance: attendanceRouter,
  lms: lmsRouter,
});

export type AppRouter = typeof appRouter;

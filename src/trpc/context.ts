import { jwtVerify } from 'jose';
import { env } from '@/config/env';
import { db } from '@/db/client';
import { person } from '@/db/schema';
import { eq } from 'drizzle-orm';

export interface Context {
  session?: {
    personId: string;
    schoolId: string;
    role: string;
  };
}

export async function createContext({ req }: { req: Request }): Promise<Context> {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return {};
    }

    const token = authHeader.substring(7);
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(env.JWT_SECRET),
      {
        issuer: env.JWT_ISS,
        audience: env.JWT_AUD,
      }
    );

    const personId = payload.sub;
    if (!personId || typeof personId !== 'string') {
      return {};
    }

    // Get person details from database
    const [personRecord] = await db
      .select()
      .from(person)
      .where(eq(person.id, personId))
      .limit(1);

    if (!personRecord) {
      return {};
    }

    return {
      session: {
        personId: personRecord.id,
        schoolId: personRecord.schoolId,
        role: personRecord.rolesCached?.[0] || 'student', // Default to first role or student
      },
    };
  } catch (error) {
    return {};
  }
}
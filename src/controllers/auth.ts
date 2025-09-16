import { db, pg } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { compare, hash } from "bcryptjs";
import { env } from "@/config/env";
import { SignJWT } from "jose";
import type { Context } from "hono";
import type { SignInBody, SignUpBody } from "src/@types/auth";

export async function signInService(body: SignInBody) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.citizenshipId, body.citizenshipId));
  if (!user) throw new Error("Invalid credentials");

  const ok = await compare(body.password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  const expiresIn = body.rememberMe
    ? env.JWT_REMEMBER_EXPIRES_IN
    : env.JWT_EXPIRES_IN;
  const jwt = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer(env.JWT_ISS)
    .setAudience(env.JWT_AUD)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(new TextEncoder().encode(env.JWT_SECRET));

  return { accessToken: jwt } as const;
}

export async function devSignUpService(body: SignUpBody) {
  const { citizenshipId, password, role } = body;
  const pwd = await hash(password, 10);
  try {
    await db.insert(users).values({ citizenshipId, passwordHash: pwd, role });
  } catch {
    throw new Error("Conflict");
  }
  return { message: "created" } as const;
}

export async function signInController(c: Context, body: SignInBody) {
  try {
    const result = await signInService(body);
    return c.json(result);
  } catch {
    return c.json({ message: "Invalid credentials" }, 401);
  }
}

export async function signUpController(c: Context, body: SignUpBody) {
  try {
    const result = await devSignUpService(body);
    return c.json(result, 201);
  } catch (e) {
    return c.json({ message: "Conflict" }, 409);
  }
}

export async function clearDatabaseController(c: Context) {
  if (env.NODE_ENV === "production") {
    return c.json({ message: "Forbidden" }, 403);
  }
  try {
    const rows = await pg`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;
    const tableNames = (rows as Array<{ tablename: string }>)
      .map((r) => r.tablename)
      .filter((n) => n && n !== "__drizzle_migrations");
    if (tableNames.length === 0) {
      return c.json({ message: "nothing to clear" });
    }
    const identifiers = tableNames.map((n) => `"public"."${n}"`).join(", ");
    await pg.unsafe(`TRUNCATE TABLE ${identifiers} RESTART IDENTITY CASCADE;`);
    return c.json({ message: "cleared" });
  } catch (e) {
    return c.json({ message: "failed" }, 500);
  }
}

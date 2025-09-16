import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { signUpBodySchema, signInBodySchema } from "@/schemas/auth";
import { signUpController, signInController, clearDatabaseController } from "@/controllers/auth";

export const auth = new Hono();
const endpointPrefix = "/auth";

auth.post(
  `${endpointPrefix}/sign-in`,
  zValidator("json", signInBodySchema),
  async (c) => {
    const body = c.req.valid("json");
    return signInController(c, body);
  }
);

auth.post(
  `${endpointPrefix}/dev-sign-up`,
  zValidator("json", signUpBodySchema),
  async (c) => {
    const body = c.req.valid("json");
    return signUpController(c, body);
  }
);

auth.post(`${endpointPrefix}/dev-clear`, async (c) => clearDatabaseController(c));

import { publicProcedure, router } from "../trpc.js";
import { signInBodySchema, signUpBodySchema } from "@/schemas/auth";
import { devSignUpService, signInService } from "@/controllers/auth";

export const authRouter = router({
  signIn: publicProcedure
    .input(signInBodySchema)
    .mutation(async ({ input }) => {
      return await signInService(input);
    }),
  signUp: publicProcedure
    .input(signUpBodySchema)
    .mutation(async ({ input }) => {
      return await devSignUpService(input);
    }),
});

export type AuthRouter = typeof authRouter;

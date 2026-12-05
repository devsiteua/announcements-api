import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  getMe,
} from "../controllers/auth.controller.ts";
import authenticate from "../middleware/authenticate.ts";
import authLimiter from "../middleware/rateLimiter.ts";
import { validateBody } from "../middleware/validate.ts";
import { RegisterSchema, LoginSchema } from "../validators/auth.validator.ts";

const router = Router();

router.use(authLimiter);

router.post("/register", validateBody(RegisterSchema), register);
router.post("/login", validateBody(LoginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;

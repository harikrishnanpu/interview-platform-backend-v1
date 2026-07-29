import { Router } from "express";
import { ROUTES } from "../config/routes.js";
import { authController } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/requireRole.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
	createInterviewerSchema,
	forgotPasswordSchema,
	loginSchema,
	resetPasswordSchema,
	signupSchema,
} from "../validations/auth.validation.js";

const router = Router();

router.post(ROUTES.auth.signup, validate(signupSchema), authController.signup);
router.post(ROUTES.auth.login, validate(loginSchema), authController.login);
router.post(
	ROUTES.auth.forgotPassword,
	validate(forgotPasswordSchema),
	authController.forgotPassword,
);
router.post(
	ROUTES.auth.resetPassword,
	validate(resetPasswordSchema),
	authController.resetPassword,
);
router.get(ROUTES.auth.me, authMiddleware, authController.me);
router.post(ROUTES.auth.logout, authController.logout);

router.get(
	ROUTES.auth.admin.users,
	authMiddleware,
	requireRole("admin"),
	authController.listUsers,
);
router.get(
	ROUTES.auth.admin.interviewers,
	authMiddleware,
	requireRole("admin"),
	authController.listInterviewers,
);
router.post(
	ROUTES.auth.admin.interviewers,
	authMiddleware,
	requireRole("admin"),
	validate(createInterviewerSchema),
	authController.createInterviewer,
);

export default router;

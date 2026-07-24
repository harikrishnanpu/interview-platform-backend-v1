import { Router } from "express";
import { ROUTES } from "../config/routes.js";
import { interviewController } from "../controllers/interview.controller.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { scheduleInterviewSchema } from "../validations/interview.validation.js";

const router = Router();

// Specific paths first
router.get(
	ROUTES.interviews.today,
	authMiddleware,
	requireRole("admin", "interviewer"),
	interviewController.listToday,
);

router.get(
	ROUTES.interviews.mine,
	authMiddleware,
	requireRole("user"),
	interviewController.listMine,
);

router.post(
	ROUTES.interviews.schedule,
	authMiddleware,
	requireRole("admin"),
	validate(scheduleInterviewSchema),
	interviewController.schedule,
);

router.get(
	ROUTES.interviews.list,
	authMiddleware,
	requireRole("admin"),
	interviewController.listAll,
);

export default router;

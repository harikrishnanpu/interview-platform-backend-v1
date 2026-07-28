import asyncHandler from "express-async-handler";
import { handleEndInterview } from "../commands/endInterview.command.js";
import { handleScheduleInterview } from "../commands/scheduleInterview.command.js";
import { MESSAGES } from "../config/messages.js";
import type { AuthRequest } from "../middlewares/auth.middleware.js";
import { handleGetFeedback } from "../queries/getFeedback.query.js";
import { handleListAllInterviews } from "../queries/listAllInterviews.query.js";
import { handleListMyInterviews } from "../queries/listMyInterviews.query.js";
import { handleListTodayInterviews } from "../queries/listTodayInterviews.query.js";
import { interviewRepository } from "../repositories/interview.repository.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/response.js";

export const interviewController = {
	schedule: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const data = await handleScheduleInterview({
			...req.body,
			createdByAdminId: req.user.id,
		});
		sendSuccess(res, MESSAGES.interviewScheduled, data, 201);
	}),

	listAll: asyncHandler(async (_req, res) => {
		const data = await handleListAllInterviews();
		sendSuccess(res, MESSAGES.ok, data);
	}),

	listToday: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const role = req.user.role;
		if (role !== "admin" && role !== "interviewer") {
			throw new AppError(MESSAGES.forbidden, 403);
		}
		const date =
			typeof req.query.date === "string" ? req.query.date : undefined;
		const data = await handleListTodayInterviews({
			role,
			userId: req.user.id,
			date,
		});
		sendSuccess(res, MESSAGES.ok, data);
	}),

	listMine: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const data = await handleListMyInterviews(req.user.id);
		sendSuccess(res, MESSAGES.ok, data);
	}),

	end: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const data = await handleEndInterview({
			interviewId: req.params.id as string,
			interviewerId: req.user.id,
			rating: req.body.rating,
			comment: req.body.comment,
		});
		sendSuccess(res, MESSAGES.interviewEnded, data);
	}),

	feedback: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const data = await handleGetFeedback({
			interviewId: req.params.id as string,
			userId: req.user.id,
			role: req.user.role,
		});
		sendSuccess(res, MESSAGES.ok, data);
	}),

	roomAccess: asyncHandler(async (req: AuthRequest, res) => {
		if (!req.user) throw new AppError(MESSAGES.unauthorized, 401);
		const interview = await interviewRepository.findById(
			req.params.id as string,
		);
		if (!interview) throw new AppError("interview not found", 404);

		const allowed =
			interview.candidateId === req.user.id ||
			interview.interviewerId === req.user.id ||
			req.user.role === "admin";

		if (!allowed) throw new AppError(MESSAGES.forbidden, 403);
		sendSuccess(res, MESSAGES.ok, { allowed: true });
	}),
};

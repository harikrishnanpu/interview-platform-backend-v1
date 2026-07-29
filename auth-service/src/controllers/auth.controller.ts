import asyncHandler from "express-async-handler";
import { COOKIE_NAME, cookieOptions } from "../config/cookie.js";
import { MESSAGES } from "../config/messages.js";
import type { AuthRequest } from "../middlewares/auth.middleware.js";
import { authService } from "../services/auth.service.js";
import { sendSuccess } from "../utils/response.js";

export const authController = {
	signup: asyncHandler(async (req, res) => {
		const { user, token } = await authService.signup(req.body);
		res.cookie(COOKIE_NAME, token, cookieOptions);
		sendSuccess(res, MESSAGES.signupSuccess, { user }, 201);
	}),

	login: asyncHandler(async (req, res) => {
		const { user, token } = await authService.login(req.body);
		res.cookie(COOKIE_NAME, token, cookieOptions);
		sendSuccess(res, MESSAGES.loginSuccess, { user });
	}),

	forgotPassword: asyncHandler(async (req, res) => {
		const data = await authService.forgotPassword(req.body.email);
		sendSuccess(res, MESSAGES.forgotPasswordSent, data);
	}),

	resetPassword: asyncHandler(async (req, res) => {
		await authService.resetPassword(req.body);
		sendSuccess(res, MESSAGES.resetPasswordSuccess);
	}),

	me: asyncHandler(async (req: AuthRequest, res) => {
		sendSuccess(res, MESSAGES.ok, { user: req.user });
	}),

	logout: asyncHandler(async (_req, res) => {
		res.clearCookie(COOKIE_NAME, { path: cookieOptions.path });
		sendSuccess(res, MESSAGES.logoutSuccess);
	}),

	createInterviewer: asyncHandler(async (req, res) => {
		const data = await authService.createInterviewer(req.body);
		sendSuccess(res, MESSAGES.interviewerCreated, data, 201);
	}),

	listUsers: asyncHandler(async (_req, res) => {
		const data = await authService.listUsers();
		sendSuccess(res, MESSAGES.ok, data);
	}),

	listInterviewers: asyncHandler(async (_req, res) => {
		const data = await authService.listInterviewers();
		sendSuccess(res, MESSAGES.ok, data);
	}),
};

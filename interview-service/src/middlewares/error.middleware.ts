import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { MESSAGES } from "../config/messages.js";
import { AppError } from "../utils/AppError.js";
import { sendError } from "../utils/response.js";

export function errorHandler(
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
) {
	if (err instanceof AppError) {
		return sendError(res, err.message, err.status);
	}

	if (err instanceof ZodError) {
		const message = err.errors[0]?.message || MESSAGES.validationFailed;
		return sendError(res, message, 400);
	}

	console.error(err);
	return sendError(res, MESSAGES.somethingWentWrong, 500);
}

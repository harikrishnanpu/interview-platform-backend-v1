import type { NextFunction, Request, Response } from "express";
import { COOKIE_NAME } from "../config/cookie.js";
import { MESSAGES } from "../config/messages.js";
import { handleGetCurrentUser } from "../queries/getCurrentUser.query.js";
import type { Role } from "../types/user.js";
import { AppError } from "../utils/AppError.js";

export type AuthRequest = Request & {
	user?: {
		id: string;
		name: string;
		email: string;
		role: Role;
	};
};

export async function authMiddleware(
	req: AuthRequest,
	_res: Response,
	next: NextFunction,
) {
	try {
		const token = req.cookies?.[COOKIE_NAME];
		if (!token) {
			throw new AppError(MESSAGES.unauthorized, 401);
		}

		req.user = await handleGetCurrentUser(token);
		next();
	} catch (err) {
		next(err);
	}
}

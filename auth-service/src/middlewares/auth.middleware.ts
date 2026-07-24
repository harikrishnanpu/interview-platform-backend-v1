import type { NextFunction, Request, Response } from "express";
import { COOKIE_NAME } from "../config/cookie.js";
import { MESSAGES } from "../config/messages.js";
import type { Role } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

export type AuthRequest = Request & {
	user?: {
		id: string;
		name: string;
		email: string;
		role: Role;
	};
};

export function authMiddleware(
	req: AuthRequest,
	_res: Response,
	next: NextFunction,
) {
	const token = req.cookies?.[COOKIE_NAME];
	if (!token) {
		return next(new AppError(MESSAGES.unauthorized, 401));
	}

	req.user = verifyToken(token);
	next();
}

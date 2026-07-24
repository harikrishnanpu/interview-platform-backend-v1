import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { MESSAGES } from "../config/messages.js";
import type { AuthUser, Role } from "../types/interview.js";
import { AppError } from "../utils/AppError.js";

const secret = process.env.JWT_SECRET || "interview_platform_dev_secret";
const cookieName = process.env.COOKIE_NAME || "token";

export type AuthRequest = Request & {
	user?: AuthUser;
};

export function authMiddleware(
	req: AuthRequest,
	_res: Response,
	next: NextFunction,
) {
	const token = req.cookies?.[cookieName];
	if (!token) {
		return next(new AppError(MESSAGES.unauthorized, 401));
	}

	try {
		const payload = jwt.verify(token, secret) as AuthUser;
		req.user = {
			id: payload.id,
			name: payload.name,
			email: payload.email,
			role: payload.role,
		};
		next();
	} catch {
		next(new AppError(MESSAGES.invalidToken, 401));
	}
}

export function requireRole(...roles: Role[]) {
	return (req: AuthRequest, _res: Response, next: NextFunction) => {
		if (!req.user) {
			return next(new AppError(MESSAGES.unauthorized, 401));
		}
		if (!roles.includes(req.user.role)) {
			return next(new AppError(MESSAGES.forbidden, 403));
		}
		next();
	};
}

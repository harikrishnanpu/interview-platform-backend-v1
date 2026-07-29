import type { NextFunction, Request, Response } from "express";
import { MESSAGES } from "../config/messages.js";
import { handleGetCurrentUser } from "../queries/getCurrentUser.query.js";
import type { AuthUser, Role } from "../types/interview.js";
import { AppError } from "../utils/AppError.js";

const cookieName = process.env.COOKIE_NAME || "token";

export type AuthRequest = Request & {
	user?: AuthUser;
};

export async function authMiddleware(
	req: AuthRequest,
	_res: Response,
	next: NextFunction,
) {
	try {
		const token = req.cookies?.[cookieName];
		if (!token) {
			throw new AppError(MESSAGES.unauthorized, 401);
		}

		req.user = await handleGetCurrentUser(token);
		next();
	} catch (err) {
		next(err);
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

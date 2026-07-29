import type { NextFunction, Response } from "express";
import { MESSAGES } from "../config/messages.js";
import type { Role } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import type { AuthRequest } from "./auth.middleware.js";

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

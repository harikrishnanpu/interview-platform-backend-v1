import jwt from "jsonwebtoken";
import { MESSAGES } from "../config/messages.js";
import { authUserService } from "../services/authUser.service.js";
import type { AuthUser } from "../types/interview.js";
import { AppError } from "../utils/AppError.js";

const secret = process.env.JWT_SECRET || "interview_platform_dev_secret";

export async function handleGetCurrentUser(token: string): Promise<AuthUser> {
	let userId: string;

	try {
		const payload = jwt.verify(token, secret) as { id?: string };
		if (!payload?.id) {
			throw new AppError(MESSAGES.invalidToken, 401);
		}
		userId = payload.id;
	} catch {
		throw new AppError(MESSAGES.invalidToken, 401);
	}

	const user = await authUserService.getUserById(userId);
	if (!user) {
		throw new AppError(MESSAGES.unauthorized, 401);
	}

	return user;
}

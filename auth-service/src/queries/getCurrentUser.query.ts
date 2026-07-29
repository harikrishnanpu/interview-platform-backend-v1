import { MESSAGES } from "../config/messages.js";
import { userRepository } from "../repositories/user.repository.js";
import type { SafeUser } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

export async function handleGetCurrentUser(token: string): Promise<SafeUser> {
	const payload = verifyToken(token);
	const user = await userRepository.findById(payload.id);

	if (!user) {
		throw new AppError(MESSAGES.unauthorized, 401);
	}

	return {
		id: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
	};
}

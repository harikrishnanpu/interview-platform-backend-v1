import jwt from "jsonwebtoken";
import { MESSAGES } from "../config/messages.js";
import type { Role, SafeUser } from "../types/user.js";
import { AppError } from "../utils/AppError.js";

const secret = process.env.JWT_SECRET || "interview_platform_dev_secret";
const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

export type TokenPayload = {
	id: string;
	name: string;
	email: string;
	role: Role;
};

export function signToken(user: SafeUser) {
	return jwt.sign(
		{
			id: user.id,
			name: user.name,
			email: user.email,
			role: user.role,
		},
		secret,
		{ expiresIn } as jwt.SignOptions,
	);
}

export function verifyToken(token: string): TokenPayload {
	try {
		return jwt.verify(token, secret) as TokenPayload;
	} catch {
		throw new AppError(MESSAGES.invalidToken, 401);
	}
}

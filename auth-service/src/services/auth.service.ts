import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { MESSAGES } from "../config/messages.js";
import { userRepository } from "../repositories/user.repository.js";
import type { Role, SafeUser } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { signToken } from "../utils/token.js";

function toSafeUser(user: {
	id: string;
	name: string;
	email: string;
	role: Role;
}): SafeUser {
	return {
		id: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
	};
}

export const authService = {
	async signup(input: { name: string; email: string; password: string }) {
		const exists = await userRepository.findByEmail(input.email);
		if (exists) {
			throw new AppError(MESSAGES.emailAlreadyRegistered);
		}

		const hashed = await bcrypt.hash(input.password, 10);
		const user = toSafeUser(
			await userRepository.create({
				name: input.name,
				email: input.email,
				password: hashed,
				role: "user",
			}),
		);

		return {
			user,
			token: signToken(user),
		};
	},

	async login(input: { email: string; password: string; expectedRole: Role }) {
		const found = await userRepository.findByEmail(input.email);
		if (!found) {
			throw new AppError(MESSAGES.invalidCredentials, 401);
		}

		const ok = await bcrypt.compare(input.password, found.password);
		if (!ok) {
			throw new AppError(MESSAGES.invalidCredentials, 401);
		}

		if (found.role !== input.expectedRole) {
			throw new AppError(MESSAGES.wrongPortal, 403);
		}

		const user = toSafeUser(found);
		return {
			user,
			token: signToken(user),
		};
	},

	async createInterviewer(input: {
		name: string;
		email: string;
		password: string;
	}) {
		const exists = await userRepository.findByEmail(input.email);
		if (exists) {
			throw new AppError(MESSAGES.emailAlreadyRegistered);
		}

		const hashed = await bcrypt.hash(input.password, 10);
		const user = toSafeUser(
			await userRepository.create({
				name: input.name,
				email: input.email,
				password: hashed,
				role: "interviewer",
			}),
		);

		return { user };
	},

	async listUsers() {
		const users = await userRepository.findByRole("user");
		return { users: users.map(toSafeUser) };
	},

	async listInterviewers() {
		const interviewers = await userRepository.findByRole("interviewer");
		return { interviewers: interviewers.map(toSafeUser) };
	},

	async forgotPassword(email: string) {
		const user = await userRepository.findByEmail(email);
		if (!user) {
			throw new AppError(MESSAGES.invalidCredentials, 404);
		}

		const token = crypto.randomBytes(20).toString("hex");
		await userRepository.saveResetToken(email, token);
		return { resetToken: token };
	},

	async resetPassword(input: { token: string; password: string }) {
		const user = await userRepository.findByResetToken(input.token);
		if (!user) {
			throw new AppError(MESSAGES.invalidResetToken, 400);
		}

		const hashed = await bcrypt.hash(input.password, 10);
		await userRepository.updatePassword(user.email, hashed);
	},
};

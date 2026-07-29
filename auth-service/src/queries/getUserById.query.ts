import { userRepository } from "../repositories/user.repository.js";
import type { SafeUser } from "../types/user.js";

export async function handleGetUserById(id: string): Promise<SafeUser | null> {
	const user = await userRepository.findById(id);
	if (!user) return null;

	return {
		id: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
	};
}

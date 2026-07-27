import bcrypt from "bcryptjs";
import { userRepository } from "../repositories/user.repository.js";

/** Creates a default admin if one does not already exist. */
export async function seedAdmin() {
	const email = process.env.ADMIN_EMAIL || "admin@new.com";
	const password = process.env.ADMIN_PASSWORD || "admin@123";
	const name = process.env.ADMIN_NAME || "Admin";

	const existing = await userRepository.findByEmail(email);
	if (existing) return;

	const hashed = await bcrypt.hash(password, 10);
	await userRepository.create({
		name,
		email,
		password: hashed,
		role: "admin",
	});
	console.log(`seeded admin: ${email}`);
}

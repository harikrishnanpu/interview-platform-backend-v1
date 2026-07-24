import { UserModel } from "../models/User.js";
import type { Role, User } from "../types/user.js";

function toUser(doc: InstanceType<typeof UserModel>): User {
	return {
		id: String(doc._id),
		name: doc.name,
		email: doc.email,
		password: doc.password,
		role: (doc.role as Role) || "user",
		resetToken: doc.resetToken ?? null,
	};
}

export const userRepository = {
	async findByEmail(email: string) {
		const doc = await UserModel.findOne({ email });
		return doc ? toUser(doc) : null;
	},

	async findById(id: string) {
		try {
			const doc = await UserModel.findById(id);
			return doc ? toUser(doc) : null;
		} catch {
			return null;
		}
	},

	async create(data: {
		name: string;
		email: string;
		password: string;
		role: Role;
	}) {
		const doc = await UserModel.create(data);
		return toUser(doc);
	},

	async findByRole(role: Role) {
		const docs = await UserModel.find({ role }).sort({ createdAt: -1 });
		return docs.map(toUser);
	},

	async saveResetToken(email: string, resetToken: string) {
		await UserModel.updateOne({ email }, { resetToken });
	},

	async findByResetToken(resetToken: string) {
		const doc = await UserModel.findOne({ resetToken });
		return doc ? toUser(doc) : null;
	},

	async updatePassword(email: string, password: string) {
		await UserModel.updateOne({ email }, { password, resetToken: null });
	},
};

import mongoose from "mongoose";
import type { Role } from "../types/user.js";

const userSchema = new mongoose.Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, unique: true, lowercase: true },
		password: { type: String, required: true },
		role: {
			type: String,
			enum: ["user", "admin", "interviewer"],
			default: "user",
		},
		resetToken: { type: String, default: null },
	},
	{ timestamps: true },
);

export const UserModel = mongoose.model("User", userSchema);

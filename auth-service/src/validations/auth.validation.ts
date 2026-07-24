import { z } from "zod";

const roleSchema = z.enum(["user", "admin", "interviewer"]);

// Public signup is only for normal users. Admin is seeded. Interviewers are created by admin.
export const signupSchema = z.object({
	name: z.string().min(1, "name is required"),
	email: z.string().email("valid email is required"),
	password: z.string().min(6, "password must be at least 6 characters"),
});

export const loginSchema = z.object({
	email: z.string().email("valid email is required"),
	password: z.string().min(1, "password is required"),
	expectedRole: roleSchema,
});

export const forgotPasswordSchema = z.object({
	email: z.string().email("valid email is required"),
});

export const resetPasswordSchema = z.object({
	token: z.string().min(1, "token is required"),
	password: z.string().min(6, "password must be at least 6 characters"),
});

export const createInterviewerSchema = z.object({
	name: z.string().min(1, "name is required"),
	email: z.string().email("valid email is required"),
	password: z.string().min(6, "password must be at least 6 characters"),
});

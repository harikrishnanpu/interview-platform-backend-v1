export type Role = "user" | "admin" | "interviewer";

export type User = {
	id: string;
	name: string;
	email: string;
	password: string;
	role: Role;
	resetToken: string | null;
};

export type SafeUser = {
	id: string;
	name: string;
	email: string;
	role: Role;
};

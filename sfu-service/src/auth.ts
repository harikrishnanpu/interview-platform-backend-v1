import jwt from "jsonwebtoken";

export type SocketUser = {
	id: string;
	name: string;
	email: string;
	role: string;
};

export function readUserFromCookie(cookieHeader?: string): SocketUser | null {
	if (!cookieHeader) return null;
	const name = process.env.COOKIE_NAME || "token";
	const part = cookieHeader
		.split(";")
		.map((c) => c.trim())
		.find((c) => c.startsWith(`${name}=`));
	if (!part) return null;

	const token = part.slice(name.length + 1);
	try {
		const secret = process.env.JWT_SECRET || "interview_platform_dev_secret";
		return jwt.verify(token, secret) as SocketUser;
	} catch {
		return null;
	}
}

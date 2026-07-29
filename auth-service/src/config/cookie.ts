import type { CookieOptions } from "express";

export const COOKIE_NAME = process.env.COOKIE_NAME || "token";

export const cookieOptions: CookieOptions = {
	httpOnly: process.env.COOKIE_HTTP_ONLY !== "false",
	secure: process.env.COOKIE_SECURE === "true",
	sameSite: "lax",
	path: process.env.COOKIE_PATH || "/",
	maxAge: Number(process.env.COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
};

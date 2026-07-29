import type { Response } from "express";

export function sendSuccess(
	res: Response,
	message: string,
	data: Record<string, unknown> = {},
	status = 200,
) {
	return res.status(status).json({
		success: true,
		message,
		data,
	});
}

export function sendError(res: Response, message: string, status = 400) {
	return res.status(status).json({
		success: false,
		message,
	});
}

import { interviewRepository } from "../repositories/interview.repository.js";
import { AppError } from "../utils/AppError.js";

export async function handleGetFeedback(input: {
	interviewId: string;
	userId: string;
	role: string;
}) {
	const interview = await interviewRepository.findById(input.interviewId);
	if (!interview) {
		throw new AppError("interview not found", 404);
	}

	const allowed =
		input.role === "admin" ||
		interview.candidateId === input.userId ||
		interview.interviewerId === input.userId;

	if (!allowed) {
		throw new AppError("forbidden", 403);
	}

	const feedback = await interviewRepository.findFeedbackByInterviewId(
		input.interviewId,
	);

	return { feedback };
}

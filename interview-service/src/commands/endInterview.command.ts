import { interviewRepository } from "../repositories/interview.repository.js";
import { AppError } from "../utils/AppError.js";

export type EndInterviewCommand = {
	interviewId: string;
	interviewerId: string;
	rating: number;
	comment?: string;
};

export async function handleEndInterview(command: EndInterviewCommand) {
	const interview = await interviewRepository.findById(command.interviewId);
	if (!interview) {
		throw new AppError("interview not found", 404);
	}

	if (interview.interviewerId !== command.interviewerId) {
		throw new AppError("only the interviewer can end this interview", 403);
	}

	if (interview.status === "completed") {
		throw new AppError("interview already completed", 400);
	}

	const existing = await interviewRepository.findFeedbackByInterviewId(
		command.interviewId,
	);
	if (existing) {
		throw new AppError("feedback already submitted", 400);
	}

	await interviewRepository.markCompleted(command.interviewId);

	const feedback = await interviewRepository.createFeedback({
		interviewId: command.interviewId,
		interviewerId: command.interviewerId,
		candidateId: interview.candidateId,
		rating: command.rating,
		comment: command.comment,
	});

	return { feedback };
}

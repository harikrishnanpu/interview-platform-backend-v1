import { interviewRepository } from "../repositories/interview.repository.js";

export type CanJoinRoomQuery = {
	interviewId: string;
	userId: string;
	role: string;
};

export async function handleCanJoinRoom(query: CanJoinRoomQuery) {
	const interview = await interviewRepository.findById(query.interviewId);
	if (!interview) {
		return { allowed: false };
	}

	if (interview.status !== "scheduled") {
		return { allowed: false };
	}

	const allowed =
		query.role === "admin" ||
		interview.candidateId === query.userId ||
		interview.interviewerId === query.userId;

	return { allowed };
}

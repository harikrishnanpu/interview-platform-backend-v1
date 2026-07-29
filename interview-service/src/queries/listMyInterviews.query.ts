import { interviewRepository } from "../repositories/interview.repository.js";

/**
 * QUERY (read side)
 * Candidate (user) interviews.
 */
export async function handleListMyInterviews(candidateId: string) {
	const interviews = await interviewRepository.findForCandidate(candidateId);
	return { interviews };
}

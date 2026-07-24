import { interviewRepository } from "../repositories/interview.repository.js";

/**
 * QUERY (read side)
 * Returns every interview. Queries never change state.
 */
export async function handleListAllInterviews() {
	const interviews = await interviewRepository.findAll();
	return { interviews };
}

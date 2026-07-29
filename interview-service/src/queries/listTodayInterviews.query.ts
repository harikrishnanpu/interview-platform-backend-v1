import { interviewRepository } from "../repositories/interview.repository.js";

export async function handleListTodayInterviews(input: {
	role: "admin" | "interviewer";
	userId: string;
	date?: string;
}) {
	const day = input.date ? new Date(input.date) : new Date();

	// Admin: calendar day. Interviewer: all assigned interviews (easier to join rooms).
	if (input.role === "admin") {
		const interviews = await interviewRepository.findForDate(day);
		return { interviews, date: day.toISOString().slice(0, 10) };
	}

	const interviews = await interviewRepository.findForInterviewer(input.userId);
	return { interviews, date: day.toISOString().slice(0, 10) };
}

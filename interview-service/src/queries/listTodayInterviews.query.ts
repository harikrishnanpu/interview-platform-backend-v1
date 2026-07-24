import { interviewRepository } from "../repositories/interview.repository.js";

/** QUERY — interviews for a calendar day (server local day). Pending: timezone support. */
export async function handleListTodayInterviews(input: {
	role: "admin" | "interviewer";
	userId: string;
	date?: string;
}) {
	const day = input.date ? new Date(input.date) : new Date();

	const interviews =
		input.role === "admin"
			? await interviewRepository.findForDate(day)
			: await interviewRepository.findForInterviewerOnDate(input.userId, day);

	return { interviews, date: day.toISOString().slice(0, 10) };
}

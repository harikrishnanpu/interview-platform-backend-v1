import { interviewRepository } from "../repositories/interview.repository.js";

export type ScheduleInterviewCommand = {
	title: string;
	scheduledAt: string;
	timezone: string;
	candidateId: string;
	candidateName: string;
	candidateEmail: string;
	interviewerId: string;
	interviewerName: string;
	interviewerEmail: string;
	createdByAdminId: string;
	notes?: string;
};

export async function handleScheduleInterview(
	command: ScheduleInterviewCommand,
) {
	const interview = await interviewRepository.create({
		title: command.title,
		scheduledAt: new Date(command.scheduledAt),
		timezone: command.timezone,
		candidateId: command.candidateId,
		candidateName: command.candidateName,
		candidateEmail: command.candidateEmail,
		interviewerId: command.interviewerId,
		interviewerName: command.interviewerName,
		interviewerEmail: command.interviewerEmail,
		createdByAdminId: command.createdByAdminId,
		notes: command.notes,
	});

	return { interview };
}

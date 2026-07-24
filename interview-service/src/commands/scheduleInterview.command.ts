import { interviewRepository } from "../repositories/interview.repository.js";

/**
 * COMMAND (write)
 * Pending: later resolve candidate/interviewer via service-to-service call.
 * For now the admin UI sends name/email with the ids.
 */
export type ScheduleInterviewCommand = {
	title: string;
	scheduledAt: string;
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

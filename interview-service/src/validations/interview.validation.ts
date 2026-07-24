import { z } from "zod";

export const scheduleInterviewSchema = z.object({
	title: z.string().min(1, "title is required"),
	scheduledAt: z.string().min(1, "scheduledAt is required"),
	candidateId: z.string().min(1, "candidateId is required"),
	candidateName: z.string().min(1, "candidateName is required"),
	candidateEmail: z.string().email("valid candidate email is required"),
	interviewerId: z.string().min(1, "interviewerId is required"),
	interviewerName: z.string().min(1, "interviewerName is required"),
	interviewerEmail: z.string().email("valid interviewer email is required"),
	notes: z.string().optional(),
});

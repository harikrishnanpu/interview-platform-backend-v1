import { z } from "zod";

export const scheduleInterviewSchema = z.object({
	title: z.string().min(1),
	scheduledAt: z.string().min(1),
	timezone: z.string().min(1),
	candidateId: z.string().min(1),
	candidateName: z.string().min(1),
	candidateEmail: z.string().email(),
	interviewerId: z.string().min(1),
	interviewerName: z.string().min(1),
	interviewerEmail: z.string().email(),
	notes: z.string().optional(),
});

export const endInterviewSchema = z.object({
	rating: z.number().int().min(1).max(5),
	comment: z.string().optional(),
});

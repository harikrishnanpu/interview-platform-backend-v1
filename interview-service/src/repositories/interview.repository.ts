import { prisma } from "../db.js";
import type { FeedbackRecord, InterviewRecord } from "../types/interview.js";

function dayRange(date: Date) {
	const start = new Date(date);
	start.setHours(0, 0, 0, 0);
	const end = new Date(date);
	end.setHours(23, 59, 59, 999);
	return { start, end };
}

function toInterview(row: InterviewRecord): InterviewRecord {
	return {
		id: row.id,
		title: row.title,
		scheduledAt: row.scheduledAt,
		timezone: row.timezone,
		candidateId: row.candidateId,
		candidateName: row.candidateName,
		candidateEmail: row.candidateEmail,
		interviewerId: row.interviewerId,
		interviewerName: row.interviewerName,
		interviewerEmail: row.interviewerEmail,
		createdByAdminId: row.createdByAdminId,
		status: row.status,
		notes: row.notes,
		createdAt: row.createdAt,
		updatedAt: row.updatedAt,
	};
}

function toFeedback(row: FeedbackRecord): FeedbackRecord {
	return {
		id: row.id,
		interviewId: row.interviewId,
		interviewerId: row.interviewerId,
		candidateId: row.candidateId,
		rating: row.rating,
		comment: row.comment,
		createdAt: row.createdAt,
	};
}

export const interviewRepository = {
	async create(data: {
		title: string;
		scheduledAt: Date;
		timezone: string;
		candidateId: string;
		candidateName: string;
		candidateEmail: string;
		interviewerId: string;
		interviewerName: string;
		interviewerEmail: string;
		createdByAdminId: string;
		notes?: string;
	}) {
		const row = await prisma.interview.create({ data });
		return toInterview(row);
	},

	async findById(id: string) {
		const row = await prisma.interview.findUnique({ where: { id } });
		return row ? toInterview(row) : null;
	},

	async findAll() {
		const rows = await prisma.interview.findMany({
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toInterview);
	},

	async findForDate(date: Date) {
		const { start, end } = dayRange(date);
		const rows = await prisma.interview.findMany({
			where: { scheduledAt: { gte: start, lte: end } },
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toInterview);
	},

	async findForInterviewerOnDate(interviewerId: string, date: Date) {
		const { start, end } = dayRange(date);
		const rows = await prisma.interview.findMany({
			where: {
				interviewerId,
				scheduledAt: { gte: start, lte: end },
			},
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toInterview);
	},

	async findForInterviewer(interviewerId: string) {
		const rows = await prisma.interview.findMany({
			where: { interviewerId },
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toInterview);
	},

	async findForCandidate(candidateId: string) {
		const rows = await prisma.interview.findMany({
			where: { candidateId },
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toInterview);
	},

	async markCompleted(id: string) {
		const row = await prisma.interview.update({
			where: { id },
			data: { status: "completed" },
		});
		return toInterview(row);
	},

	async createFeedback(data: {
		interviewId: string;
		interviewerId: string;
		candidateId: string;
		rating: number;
		comment?: string;
	}) {
		const row = await prisma.feedback.create({ data });
		return toFeedback(row);
	},

	async findFeedbackByInterviewId(interviewId: string) {
		const row = await prisma.feedback.findUnique({ where: { interviewId } });
		return row ? toFeedback(row) : null;
	},
};

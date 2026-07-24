import { prisma } from "../db.js";
import type { InterviewRecord } from "../types/interview.js";

function dayRange(date: Date) {
	const start = new Date(date);
	start.setHours(0, 0, 0, 0);
	const end = new Date(date);
	end.setHours(23, 59, 59, 999);
	return { start, end };
}

function toRecord(row: {
	id: string;
	title: string;
	scheduledAt: Date;
	candidateId: string;
	candidateName: string;
	candidateEmail: string;
	interviewerId: string;
	interviewerName: string;
	interviewerEmail: string;
	createdByAdminId: string;
	status: "scheduled" | "completed" | "cancelled";
	notes: string | null;
	createdAt: Date;
	updatedAt: Date;
}): InterviewRecord {
	return row;
}

export const interviewRepository = {
	async create(data: {
		title: string;
		scheduledAt: Date;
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
		return toRecord(row);
	},

	async findAll() {
		const rows = await prisma.interview.findMany({
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toRecord);
	},

	async findForDate(date: Date) {
		const { start, end } = dayRange(date);
		const rows = await prisma.interview.findMany({
			where: { scheduledAt: { gte: start, lte: end } },
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toRecord);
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
		return rows.map(toRecord);
	},

	async findForCandidate(candidateId: string) {
		const rows = await prisma.interview.findMany({
			where: { candidateId },
			orderBy: { scheduledAt: "asc" },
		});
		return rows.map(toRecord);
	},
};

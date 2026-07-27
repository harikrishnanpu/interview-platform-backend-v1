export type Role = "user" | "admin" | "interviewer";

export type AuthUser = {
	id: string;
	name: string;
	email: string;
	role: Role;
};

export type InterviewRecord = {
	id: string;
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
	status: "scheduled" | "completed" | "cancelled";
	notes: string | null;
	createdAt: Date;
	updatedAt: Date;
};

export type FeedbackRecord = {
	id: string;
	interviewId: string;
	interviewerId: string;
	candidateId: string;
	rating: number;
	comment: string | null;
	createdAt: Date;
};

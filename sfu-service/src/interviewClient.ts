const interviewServiceUrl =
	process.env.INTERVIEW_SERVICE_URL || "http://localhost:4001";

/** Ask interview-service if this cookie can join the room. */
export async function canJoinInterview(
	interviewId: string,
	cookieHeader?: string,
) {
	const res = await fetch(
		`${interviewServiceUrl}/interviews/${interviewId}/room-access`,
		{
			headers: cookieHeader ? { cookie: cookieHeader } : {},
		},
	);

	if (!res.ok) return false;
	const body = (await res.json()) as { success?: boolean };
	return Boolean(body.success);
}

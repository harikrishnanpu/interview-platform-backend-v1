export const ROUTES = {
	health: "/health",
	interviews: {
		root: "/v1/interviews",
		list: "/",
		schedule: "/",
		today: "/today",
		mine: "/mine",
		byId: "/:id",
		end: "/:id/end",
		feedback: "/:id/feedback",
	},
} as const;

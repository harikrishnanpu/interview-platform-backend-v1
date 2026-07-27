export const ROUTES = {
	health: "/health",
	interviews: {
		root: "/interviews",
		list: "/",
		schedule: "/",
		today: "/today",
		mine: "/mine",
		end: "/:id/end",
		feedback: "/:id/feedback",
	},
} as const;

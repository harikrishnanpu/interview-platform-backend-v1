export const ROUTES = {
	health: "/health",
	auth: {
		root: "/auth",
		signup: "/signup",
		login: "/login",
		forgotPassword: "/forgot-password",
		resetPassword: "/reset-password",
		me: "/me",
		logout: "/logout",
		admin: {
			users: "/admin/users",
			interviewers: "/admin/interviewers",
		},
	},
} as const;

import "dotenv/config";
import cors from "cors";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const port = Number(process.env.PORT) || 8080;
const authServiceUrl = process.env.AUTH_SERVICE_URL || "http://localhost:4000";
const interviewServiceUrl =
	process.env.INTERVIEW_SERVICE_URL || "http://localhost:4001";

const app = express();

app.use(
	cors({
		origin: true,
		credentials: true,
	}),
);

app.get("/health", (_req, res) => {
	res.json({
		success: true,
		message: "ok",
		data: {
			gateway: "up",
			authService: authServiceUrl,
			interviewService: interviewServiceUrl,
		},
	});
});

/**
 * Express strips the mount path before the proxy sees it.
 * So /auth/me arrives as /me — we put /auth back on.
 */
app.use(
	"/auth",
	createProxyMiddleware({
		target: authServiceUrl,
		changeOrigin: true,
		pathRewrite: (path) => `/auth${path}`,
	}),
);

app.use(
	"/interviews",
	createProxyMiddleware({
		target: interviewServiceUrl,
		changeOrigin: true,
		pathRewrite: (path) => `/interviews${path}`,
	}),
);

app.use((_req, res) => {
	res.status(404).json({
		success: false,
		message: "route not found on gateway",
	});
});

app.listen(port, () => {
	console.log(`api-gateway running on http://localhost:${port}`);
	console.log(`  /auth       → ${authServiceUrl}`);
	console.log(`  /interviews → ${interviewServiceUrl}`);
});

import "dotenv/config";
import http from "node:http";
import cors from "cors";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const port = Number(process.env.PORT) || 8080;
const authServiceUrl = process.env.AUTH_SERVICE_URL || "http://localhost:4000";
const interviewServiceUrl =
	process.env.INTERVIEW_SERVICE_URL || "http://localhost:4001";
const sfuServiceUrl = process.env.SFU_SERVICE_URL || "http://localhost:4002";

const app = express();

app.use(
	cors({
		origin: true,
		credentials: true,
	}),
);

app.get("/health", (_req, res) => {
	res.json({ success: true, message: "ok" });
});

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

const socketProxy = createProxyMiddleware({
	target: sfuServiceUrl,
	changeOrigin: true,
	ws: true,
});

app.use("/socket.io", socketProxy);

app.use((_req, res) => {
	res.status(404).json({
		success: false,
		message: "route not found on gateway",
	});
});

const server = http.createServer(app);
server.on("upgrade", socketProxy.upgrade);

server.listen(port, () => {
	console.log(`gateway running on http://localhost:${port}`);
});

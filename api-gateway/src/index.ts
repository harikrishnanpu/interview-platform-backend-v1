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
	createProxyMiddleware({
		target: authServiceUrl,
		changeOrigin: true,
		pathFilter: "/v1/auth",
	}),
);

app.use(
	createProxyMiddleware({
		target: interviewServiceUrl,
		changeOrigin: true,
		pathFilter: "/v1/interviews",
	}),
);

const socketProxy = createProxyMiddleware({
	target: sfuServiceUrl,
	changeOrigin: true,
	ws: true,
	pathFilter: "/v1/socket.io",
});

app.use(socketProxy);

app.use((_req, res) => {
	res.status(404).json({
		success: false,
		message: "route not found on gateway",
	});
});

const server = http.createServer(app);

server.on("upgrade", (req, socket, head) => {
	if (req.url?.startsWith("/v1/socket.io")) {
		socketProxy.upgrade(req, socket, head);
	} else {
		socket.destroy();
	}
});

server.listen(port, () => {
	console.log(`gateway running on http://localhost:${port}`);
});

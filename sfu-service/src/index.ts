import "dotenv/config";
import http from "node:http";
import cors from "cors";
import express from "express";
import { startMediasoup } from "./mediasoup.js";
import { attachSocket } from "./socket.js";

const app = express();
const port = Number(process.env.PORT) || 4002;

app.use(
	cors({
		origin: true,
		credentials: true,
	}),
);

app.get("/health", (_req, res) => {
	res.json({ success: true, message: "ok" });
});

async function start() {
	await startMediasoup();
	const server = http.createServer(app);
	attachSocket(server);

	server.listen(port, () => {
		console.log(`sfu-service on http://localhost:${port}`);
	});
}

start().catch((err) => {
	console.error("failed to start sfu-service", err);
	process.exit(1);
});

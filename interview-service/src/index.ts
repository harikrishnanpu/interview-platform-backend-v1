import "dotenv/config";
import http from "node:http";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { MESSAGES } from "./config/messages.js";
import { ROUTES } from "./config/routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import interviewRoutes from "./routes/interview.js";
import { startMediasoup } from "./sfu/mediasoup.js";
import { attachSocket } from "./sfu/socket.js";
import { sendSuccess } from "./utils/response.js";

const app = express();
const port = Number(process.env.PORT) || 4001;

app.use(
	cors({
		origin: true,
		credentials: true,
	}),
);
app.use(express.json());
app.use(cookieParser());

app.get(ROUTES.health, (_req, res) => {
	sendSuccess(res, MESSAGES.ok);
});

app.use(ROUTES.interviews.root, interviewRoutes);
app.use(errorHandler);

async function start() {
	await startMediasoup();
	const server = http.createServer(app);
	attachSocket(server);

	server.listen(port, () => {
		console.log(`interview-service on http://localhost:${port}`);
	});
}

start().catch((err) => {
	console.error("failed to start", err);
	process.exit(1);
});

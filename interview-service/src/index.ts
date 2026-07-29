import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { MESSAGES } from "./config/messages.js";
import { ROUTES } from "./config/routes.js";
import { startInterviewGrpc } from "./grpc/server.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import interviewRoutes from "./routes/interview.js";
import { sendSuccess } from "./utils/response.js";

const app = express();
const port = Number(process.env.PORT) || 4001;
const grpcPort = Number(process.env.GRPC_PORT) || 50052;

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
	await startInterviewGrpc(grpcPort);
	app.listen(port, () => {
		console.log(`interview-service on http://localhost:${port}`);
	});
}

start().catch((err) => {
	console.error("failed to start interview-service", err);
	process.exit(1);
});

import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { MESSAGES } from "./config/messages.js";
import { ROUTES } from "./config/routes.js";
import { connectDb } from "./db.js";
import { startAuthGrpc } from "./grpc/server.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.js";
import { seedAdmin } from "./seed.js";
import { sendSuccess } from "./utils/response.js";

const app = express();
const port = Number(process.env.PORT) || 4000;
const grpcPort = Number(process.env.GRPC_PORT) || 50051;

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

app.use(ROUTES.auth.root, authRoutes);
app.use(errorHandler);

async function start() {
	await connectDb(
		process.env.MONGO_URI || "mongodb://localhost:27017/interview_auth",
	);
	await seedAdmin();
	await startAuthGrpc(grpcPort);
	app.listen(port, () => {
		console.log(`auth-service running on http://localhost:${port}`);
	});
}

start().catch((err) => {
	console.error("failed to start", err);
	process.exit(1);
});

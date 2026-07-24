import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { MESSAGES } from "./config/messages.js";
import { ROUTES } from "./config/routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import interviewRoutes from "./routes/interview.js";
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

app.listen(port, () => {
	console.log(`interview-service running on http://localhost:${port}`);
});

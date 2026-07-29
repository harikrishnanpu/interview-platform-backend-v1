import path from "node:path";
import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTO_PATH = path.join(__dirname, "../protos/interview.proto");

type CanJoinReply = { allowed: boolean };

function createClient() {
	const def = protoLoader.loadSync(PROTO_PATH, {
		keepCase: true,
		longs: String,
		enums: String,
		defaults: true,
		oneofs: true,
	});
	const proto = grpc.loadPackageDefinition(def) as any;
	const url = process.env.INTERVIEW_GRPC_URL || "localhost:50052";
	return new proto.interview.room.InterviewRoom(
		url,
		grpc.credentials.createInsecure(),
	);
}

const client = createClient();

/** Ask interview-service over gRPC (no cookies / REST). */
export function canJoinInterview(
	interviewId: string,
	userId: string,
	role: string,
): Promise<boolean> {
	return new Promise((resolve, reject) => {
		client.CanJoinRoom(
			{ interview_id: interviewId, user_id: userId, role },
			(err: Error | null, res: CanJoinReply) => {
				if (err) {
					reject(err);
					return;
				}
				resolve(Boolean(res?.allowed));
			},
		);
	});
}

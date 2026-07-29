import path from "node:path";
import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { handleCanJoinRoom } from "../queries/canJoinRoom.query.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTO_PATH = path.join(__dirname, "../../protos/interview.proto");

type CanJoinRequest = {
	interview_id: string;
	user_id: string;
	role: string;
};

type CanJoinReply = { allowed: boolean };

export function startInterviewGrpc(port = 50052) {
	const def = protoLoader.loadSync(PROTO_PATH, {
		keepCase: true,
		longs: String,
		enums: String,
		defaults: true,
		oneofs: true,
	});
	const proto = grpc.loadPackageDefinition(def) as any;
	const server = new grpc.Server();

	server.addService(proto.interview.room.InterviewRoom.service, {
		CanJoinRoom: async (
			call: { request: CanJoinRequest },
			callback: (err: Error | null, res: CanJoinReply) => void,
		) => {
			try {
				const result = await handleCanJoinRoom({
					interviewId: call.request.interview_id,
					userId: call.request.user_id,
					role: call.request.role,
				});
				callback(null, result);
			} catch (err) {
				callback(err as Error, { allowed: false });
			}
		},
	});

	return new Promise<void>((resolve, reject) => {
		server.bindAsync(
			`0.0.0.0:${port}`,
			grpc.ServerCredentials.createInsecure(),
			(err) => {
				if (err) {
					reject(err);
					return;
				}
				console.log(`interview gRPC on :${port}`);
				resolve();
			},
		);
	});
}

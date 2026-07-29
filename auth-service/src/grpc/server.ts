import path from "node:path";
import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { handleGetUserById } from "../queries/getUserById.query.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTO_PATH = path.join(__dirname, "../../protos/user.proto");

type UserReply = {
	id: string;
	name: string;
	email: string;
	role: string;
	found: boolean;
};

export function startAuthGrpc(port = 50051) {
	const def = protoLoader.loadSync(PROTO_PATH, {
		keepCase: true,
		longs: String,
		enums: String,
		defaults: true,
		oneofs: true,
	});
	const proto = grpc.loadPackageDefinition(def) as any;
	const server = new grpc.Server();

	server.addService(proto.interview.auth.UserService.service, {
		GetUserById: async (
			call: { request: { id: string } },
			callback: (err: Error | null, res: UserReply) => void,
		) => {
			try {
				const user = await handleGetUserById(call.request.id);
				if (!user) {
					callback(null, {
						id: "",
						name: "",
						email: "",
						role: "",
						found: false,
					});
					return;
				}

				callback(null, {
					id: user.id,
					name: user.name,
					email: user.email,
					role: user.role,
					found: true,
				});
			} catch (err) {
				callback(err as Error, {
					id: "",
					name: "",
					email: "",
					role: "",
					found: false,
				});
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
				console.log(`auth gRPC on :${port}`);
				resolve();
			},
		);
	});
}

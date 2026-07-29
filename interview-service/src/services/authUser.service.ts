import path from "node:path";
import { fileURLToPath } from "node:url";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import type { AuthUser } from "../types/interview.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTO_PATH = path.join(__dirname, "../../protos/user.proto");

type UserReply = AuthUser & { found: boolean };

function createClient() {
	const def = protoLoader.loadSync(PROTO_PATH, {
		keepCase: true,
		longs: String,
		enums: String,
		defaults: true,
		oneofs: true,
	});
	const proto = grpc.loadPackageDefinition(def) as any;
	const url = process.env.AUTH_GRPC_URL || "localhost:50051";

	return new proto.interview.auth.UserService(
		url,
		grpc.credentials.createInsecure(),
	);
}

const client = createClient();

export const authUserService = {
	getUserById(id: string): Promise<AuthUser | null> {
		return new Promise((resolve, reject) => {
			client.GetUserById({ id }, (err: Error | null, res: UserReply) => {
				if (err) {
					reject(err);
					return;
				}
				if (!res?.found) {
					resolve(null);
					return;
				}
				resolve({
					id: res.id,
					name: res.name,
					email: res.email,
					role: res.role as AuthUser["role"],
				});
			});
		});
	},
};

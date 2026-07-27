import type { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { interviewRepository } from "../repositories/interview.repository.js";
import {
	createWebRtcTransport,
	getOrCreateRoom,
	getRoom,
	type Peer,
} from "./mediasoup.js";

type SocketUser = {
	id: string;
	name: string;
	email: string;
	role: string;
};

function readUserFromCookie(cookieHeader?: string): SocketUser | null {
	if (!cookieHeader) return null;
	const name = process.env.COOKIE_NAME || "token";
	const part = cookieHeader
		.split(";")
		.map((c) => c.trim())
		.find((c) => c.startsWith(`${name}=`));
	if (!part) return null;

	const token = part.slice(name.length + 1);
	try {
		const secret = process.env.JWT_SECRET || "interview_platform_dev_secret";
		return jwt.verify(token, secret) as SocketUser;
	} catch {
		return null;
	}
}

export function attachSocket(httpServer: HttpServer) {
	const io = new Server(httpServer, {
		cors: { origin: true, credentials: true },
	});

	io.on("connection", (socket) => {
		const user = readUserFromCookie(socket.handshake.headers.cookie);
		if (!user) {
			socket.emit("error-message", "unauthorized");
			socket.disconnect(true);
			return;
		}

		let currentRoomId: string | null = null;

		socket.on("join-room", async ({ interviewId }, callback) => {
			try {
				const interview = await interviewRepository.findById(interviewId);
				if (!interview) {
					callback?.({ error: "interview not found" });
					return;
				}

				const allowed =
					interview.candidateId === user.id ||
					interview.interviewerId === user.id ||
					user.role === "admin";

				if (!allowed) {
					callback?.({ error: "forbidden" });
					return;
				}

				const room = await getOrCreateRoom(interviewId);
				const peer: Peer = {
					id: user.id,
					name: user.name,
					transports: new Map(),
					producers: new Map(),
					consumers: new Map(),
				};
				room.peers.set(socket.id, peer);
				currentRoomId = interviewId;
				socket.join(interviewId);

				callback?.({
					rtpCapabilities: room.router.rtpCapabilities,
					peers: [...room.peers.values()]
						.filter((p) => p.id !== user.id)
						.map((p) => ({ id: p.id, name: p.name })),
				});

				socket.to(interviewId).emit("peer-joined", {
					id: user.id,
					name: user.name,
				});
			} catch (err) {
				console.error(err);
				callback?.({ error: "join failed" });
			}
		});

		socket.on("create-transport", async ({ direction }, callback) => {
			try {
				if (!currentRoomId) {
					callback?.({ error: "not in room" });
					return;
				}
				const room = getRoom(currentRoomId);
				const peer = room?.peers.get(socket.id);
				if (!room || !peer) {
					callback?.({ error: "peer missing" });
					return;
				}

				const { transport, params } = await createWebRtcTransport(room.router);
				peer.transports.set(transport.id, transport);
				callback?.({ ...params, direction });
			} catch (err) {
				console.error(err);
				callback?.({ error: "transport failed" });
			}
		});

		socket.on(
			"connect-transport",
			async ({ transportId, dtlsParameters }, callback) => {
				try {
					const room = currentRoomId ? getRoom(currentRoomId) : null;
					const peer = room?.peers.get(socket.id);
					const transport = peer?.transports.get(transportId);
					if (!transport) {
						callback?.({ error: "transport missing" });
						return;
					}
					await transport.connect({ dtlsParameters });
					callback?.({ connected: true });
				} catch (err) {
					console.error(err);
					callback?.({ error: "connect failed" });
				}
			},
		);

		socket.on(
			"produce",
			async ({ transportId, kind, rtpParameters }, callback) => {
				try {
					const room = currentRoomId ? getRoom(currentRoomId) : null;
					const peer = room?.peers.get(socket.id);
					const transport = peer?.transports.get(transportId);
					if (!transport || !peer || !room) {
						callback?.({ error: "produce failed" });
						return;
					}

					const roomId = currentRoomId;
					if (!roomId) {
						callback?.({ error: "produce failed" });
						return;
					}

					const producer = await transport.produce({ kind, rtpParameters });
					peer.producers.set(producer.id, producer);

					socket.to(roomId).emit("new-producer", {
						producerId: producer.id,
						peerId: user.id,
						kind,
					});

					callback?.({ id: producer.id });
				} catch (err) {
					console.error(err);
					callback?.({ error: "produce failed" });
				}
			},
		);

		socket.on(
			"consume",
			async ({ transportId, producerId, rtpCapabilities }, callback) => {
				try {
					const room = currentRoomId ? getRoom(currentRoomId) : null;
					const peer = room?.peers.get(socket.id);
					const transport = peer?.transports.get(transportId);
					if (!room || !peer || !transport) {
						callback?.({ error: "consume failed" });
						return;
					}

					if (!room.router.canConsume({ producerId, rtpCapabilities })) {
						callback?.({ error: "cannot consume" });
						return;
					}

					const consumer = await transport.consume({
						producerId,
						rtpCapabilities,
						paused: false,
					});
					peer.consumers.set(consumer.id, consumer);

					callback?.({
						id: consumer.id,
						producerId,
						kind: consumer.kind,
						rtpParameters: consumer.rtpParameters,
					});
				} catch (err) {
					console.error(err);
					callback?.({ error: "consume failed" });
				}
			},
		);

		socket.on("get-producers", (callback) => {
			const room = currentRoomId ? getRoom(currentRoomId) : null;
			if (!room) {
				callback?.({ producers: [] });
				return;
			}

			const producers: { producerId: string; peerId: string; kind: string }[] =
				[];
			for (const [sid, peer] of room.peers) {
				if (sid === socket.id) continue;
				for (const producer of peer.producers.values()) {
					producers.push({
						producerId: producer.id,
						peerId: peer.id,
						kind: producer.kind,
					});
				}
			}
			callback?.({ producers });
		});

		socket.on("disconnect", () => {
			if (!currentRoomId) return;
			const room = getRoom(currentRoomId);
			const peer = room?.peers.get(socket.id);
			if (room && peer) {
				for (const t of peer.transports.values()) t.close();
				room.peers.delete(socket.id);
				socket.to(currentRoomId).emit("peer-left", { id: peer.id });
			}
		});
	});

	return io;
}

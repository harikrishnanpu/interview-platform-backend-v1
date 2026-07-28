import * as mediasoup from "mediasoup";
import type {
	Consumer,
	Producer,
	Router,
	WebRtcTransport,
	Worker,
} from "mediasoup/types";

const mediaCodecs: mediasoup.types.RtpCodecCapability[] = [
	{
		kind: "audio",
		mimeType: "audio/opus",
		clockRate: 48000,
		channels: 2,
		preferredPayloadType: 111,
	},
	{
		kind: "video",
		mimeType: "video/VP8",
		clockRate: 90000,
		preferredPayloadType: 96,
	},
];

let worker: Worker;

export type Peer = {
	id: string;
	name: string;
	transports: Map<string, WebRtcTransport>;
	producers: Map<string, Producer>;
	consumers: Map<string, Consumer>;
};

export type Room = {
	router: Router;
	peers: Map<string, Peer>;
};

const rooms = new Map<string, Room>();

export async function startMediasoup() {
	worker = await mediasoup.createWorker({
		rtcMinPort: 40000,
		rtcMaxPort: 40100,
	});

	worker.on("died", () => {
		console.error("mediasoup worker died");
		process.exit(1);
	});

	console.log("mediasoup worker started");
}

export async function getOrCreateRoom(interviewId: string) {
	let room = rooms.get(interviewId);
	if (room) return room;

	const router = await worker.createRouter({ mediaCodecs });
	room = { router, peers: new Map() };
	rooms.set(interviewId, room);
	return room;
}

export function getRoom(interviewId: string) {
	return rooms.get(interviewId) || null;
}

export async function createWebRtcTransport(router: Router) {
	const announcedIp = process.env.MEDIASOUP_ANNOUNCED_IP || "127.0.0.1";

	const transport = await router.createWebRtcTransport({
		listenIps: [{ ip: "0.0.0.0", announcedIp }],
		enableUdp: true,
		enableTcp: true,
		preferUdp: true,
	});

	return {
		transport,
		params: {
			id: transport.id,
			iceParameters: transport.iceParameters,
			iceCandidates: transport.iceCandidates,
			dtlsParameters: transport.dtlsParameters,
		},
	};
}

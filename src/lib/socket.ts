// socket.ts
import { io, Socket } from "socket.io-client";
import { SERVER_URI } from "@/constants/env";
import { socketAuthPayload } from "@/lib/liveConnection";

let socket: Socket | null = null;

export const getSocket = (): Socket => {
    if (!socket) {
        // Same backend address as every API call (NEXT_PUBLIC_SERVER_URI).
        // The session cookie is used first (withCredentials). If a browser restart cleared it, the
        // server accepts the same login token from Socket.IO's handshake `auth` (Phase 5C-2A).
        // The callback form re-reads the token on every (re)connect; it never goes in the URL.
        socket = io(SERVER_URI, {
            withCredentials: true,
            auth: (cb) => cb(socketAuthPayload(() => (typeof window === "undefined" ? null : window.localStorage.getItem("token")))),
        });
        // The server disconnects sockets whose session was revoked (logout, password change),
        // and socket.io does not reconnect after that; the next getSocket() starts a fresh one.
        socket.on("disconnect", (reason) => {
            if (reason === "io server disconnect") socket = null;
        });
    }
    return socket;
};

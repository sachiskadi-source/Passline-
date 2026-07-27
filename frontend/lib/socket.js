"use client";
import { io } from "socket.io-client";

let socket;

export function getSocket() {
  if (typeof window === "undefined") return null;
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000", {
      autoConnect: true,
    });
    const token = window.localStorage.getItem("passline_token");
    if (token) socket.emit("auth", token);
  }
  return socket;
}

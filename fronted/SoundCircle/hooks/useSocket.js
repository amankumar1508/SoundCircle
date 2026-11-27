import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import api from "../services/api";

export default function useSocket(roomId, { onSyncPlay, onSyncPause } = {}) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  const onSyncPlayRef = useRef(onSyncPlay);
  const onSyncPauseRef = useRef(onSyncPause);
  onSyncPlayRef.current = onSyncPlay;
  onSyncPauseRef.current = onSyncPause;

  useEffect(() => {
    if (!roomId) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    const socket = io(api.defaults.baseURL);
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-room", roomId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("sync-play", (data) => {
      if (onSyncPlayRef.current) onSyncPlayRef.current(data);
    });

    socket.on("sync-pause", () => {
      if (onSyncPauseRef.current) onSyncPauseRef.current();
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [roomId]);

  const emitPlay = useCallback(
    (index, songData) => {
      if (socketRef.current && roomId) {
        socketRef.current.emit("sync-play", { roomId, index, songData });
      }
    },
    [roomId]
  );

  const emitPause = useCallback(() => {
    if (socketRef.current && roomId) {
      socketRef.current.emit("sync-pause", { roomId });
    }
  }, [roomId]);

  return { connected, emitPlay, emitPause };
}


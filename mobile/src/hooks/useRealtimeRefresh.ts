import { useEffect } from "react";
import { getSocket } from "../services/socket";

export function useRealtimeRefresh(onRefresh: () => void): void {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleRefresh = () => onRefresh();

    socket.on("request:updated", handleRefresh);
    socket.on("notification:new", handleRefresh);

    return () => {
      socket.off("request:updated", handleRefresh);
      socket.off("notification:new", handleRefresh);
    };
  }, [onRefresh]);
}

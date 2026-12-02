import { io, Socket } from 'socket.io-client';
import { ENV } from '@/core/config/env';
import { getCookie } from '@/shared/utils/cookie';

let socket: Socket | null = null;

export function getSocket(token?: string): Socket {
  const authToken = token || getCookie(ENV.TOKEN_KEY) || '';

  if (!socket) {
    socket = io(ENV.SOCKET_URL, {
      auth: { token: authToken },
      transports: ['websocket', 'polling'],
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  } else if (authToken && socket.auth) {
    (socket.auth as Record<string, string>).token = authToken;
  }

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

import { io } from 'socket.io-client'

let socket

export function connectSocket(accessToken) {
  if (!accessToken) return null
  socket?.disconnect()
  socket = io(import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000', {
    auth: { token: accessToken },
    transports: ['websocket', 'polling'],
  })
  return socket
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = undefined
}

export function getSocket() { return socket }

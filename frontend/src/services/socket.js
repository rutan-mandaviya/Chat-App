import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io('http://10.71.107.179:5000/', {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected');
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners(); // ✅ Clean up all listeners
    socket.disconnect();
    socket = null;
  }
};

export const sendMessage = (data) => {
  socket?.emit('message-send', data);
};

export const startTyping = (roomId, userId) => {
  socket?.emit('typing-start', { roomId, userId });
};

export const stopTyping = (roomId, userId) => {
  socket?.emit('typing-stop', { roomId, userId });
};

export const markMessagesRead = (roomId, userId) => {
  socket?.emit('mark-read', { roomId, userId });
};

// ✅ Remove old listener before adding new
export const onMessageReceived = (callback) => {
  socket?.off('message-notification'); // Remove old
  socket?.on('message-notification', callback); // Add new
};

export const onUserTyping = (callback) => {
  socket?.off('user-typing');
  socket?.on('user-typing', callback);
};

export const onUserOnline = (callback) => {
  socket?.off('user-online');
  socket?.on('user-online', callback);
};

export const onUserOffline = (callback) => {
  socket?.off('user-offline');
  socket?.on('user-offline', callback);
};

export const onMessageSent = (callback) => {
  socket?.off('message-sent-ack');
  socket?.on('message-sent-ack', callback);
};

export const onMessagesRead = (callback) => {
  socket?.off('messages-read');
  socket?.on('messages-read', callback);
};

export const addReaction = (data) => {
  socket?.emit('add-reaction', data);
};

export const onReactionUpdated = (callback) => {
  socket?.off('reaction-updated');
  socket?.on('reaction-updated', callback);
};
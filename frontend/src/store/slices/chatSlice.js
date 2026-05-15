import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  rooms: [],
  selectedRoom: null,
  messages: {},
  loading: false,
  typing: {},
  showNewChat: false,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setRooms: (state, action) => {
      state.rooms = action.payload;
    },
    setSelectedRoom: (state, action) => {
      state.selectedRoom = action.payload;
    },
    setMessages: (state, action) => {
      const { roomId, messages } = action.payload;
      state.messages[roomId] = messages;

    },
       
    addMessage: (state, action) => {
      const { roomId, message } = action.payload;

      if (!state.messages[roomId]) {
        state.messages[roomId] = [];
      }

      // Check if message already exists (by ID or tempId)
      const exists = state.messages[roomId].some(m =>
        (message.id && m.id === message.id) ||
        (message.tempId && m.tempId === message.tempId)
      );

      if (!exists) {
        state.messages[roomId].push(message);
      }
    },

    replaceOptimisticMessage: (state, action) => {
      const { tempId, message } = action.payload;

      if (!tempId) return;

      Object.keys(state.messages).forEach(roomId => {
        const messages = state.messages[roomId] || [];
        const index = messages.findIndex(m => m.tempId === tempId);

        if (index !== -1) {
          // Replace optimistic with real message
          state.messages[roomId][index] = {
            ...message,
            tempId: null, // Clear tempId
          };
        }
      });
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setTyping: (state, action) => {
      const { roomId, userId, isTyping } = action.payload;
      if (isTyping) {
        state.typing[roomId] = userId;
      } else {
        delete state.typing[roomId];
      }
    },
    toggleNewChat: (state, action) => {
      state.showNewChat = action.payload !== undefined ? action.payload : !state.showNewChat;
    },
    updateUserOnlineStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;

      // Update in rooms list
      state.rooms.forEach(room => {
        room.participants?.forEach(p => {
          if (p.userId === userId && p.user) {
            p.user.isOnline = isOnline;
            p.user.lastSeen = lastSeen;
          }
        });
      });

      // Update selected room
      if (state.selectedRoom?.participants) {
        state.selectedRoom.participants.forEach(p => {
          if (p.userId === userId && p.user) {
            p.user.isOnline = isOnline;
            p.user.lastSeen = lastSeen;
          }
        });
      }
    },
    // NEW: Increment unread when message received
    incrementUnread: (state, action) => {
      const { roomId, senderId, currentUserId } = action.payload;

      console.log('📬 INCREMENT UNREAD:', {
        roomId,
        senderId,
        currentUserId,
        selectedRoomId: state.selectedRoom?.id,

      });

      const room = state.rooms.find(r => r.id === roomId);

      if (!room) {
        console.log('❌ Room not found:', roomId);
        return;
      }

      const isMyMessage = senderId === currentUserId;
      const isRoomActive = state.selectedRoom?.id === roomId;

      console.log('🔍 Check:', {
        isMyMessage,
        isRoomActive,
        shouldIncrement: !isMyMessage && !isRoomActive,
        roomUnreadCount: room.unreadCount || 0,
      });

      if (!isMyMessage && !isRoomActive) {
        const oldCount = room.unreadCount || 0;
        room.unreadCount = oldCount + 1;
        console.log(`✅ Unread count increased: ${oldCount} → ${room.unreadCount}`);
      } else {
        console.log('⏭️ Not incrementing unread count');
      }
    },

    // NEW: Clear unread when opening chat
    clearUnread: (state, action) => {
      const roomId = action.payload;
      const room = state.rooms.find(r => r.id === roomId);
      if (room) {
        room.unreadCount = 0;
      }
    },
    updateMessageStatus: (state, action) => {
      const { messageIds, roomId } = action.payload;

      // Update message status
      Object.keys(state.messages).forEach(rId => {
        state.messages[rId]?.forEach(msg => {
          if (messageIds.includes(msg.id)) {
            msg.status = 'read';
            msg.readAt = new Date().toISOString();
          }
        });
      });

      // Clear unread count for this room
      const room = state.rooms.find(r => r.id === roomId);
      if (room) {
        room.unreadCount = 0;
      }
    },
    updateReactions: (state, action) => {
      const { messageId, reactions } = action.payload;

      Object.keys(state.messages).forEach(roomId => {
        const message = state.messages[roomId]?.find(m => m.id === messageId);
        if (message) {
          message.reactions = reactions;
        }
      });
    },
    // Add this reducer
    updateRoomLastMessage: (state, action) => {
      const { roomId, lastMessage, updatedAt } = action.payload;
      const room = state.rooms.find(r => r.id === roomId);
      if (room) {
        room.lastMessage = lastMessage;
        room.updatedAt = updatedAt;

        // Re-sort rooms by updatedAt (most recent first)
        state.rooms.sort((a, b) =>
          new Date(b.updatedAt) - new Date(a.updatedAt)
        );
      }
    },
  }
});

export const { setRooms, setSelectedRoom, setMessages, addMessage, setLoading, setTyping, toggleNewChat, updateUserOnlineStatus, updateMessageStatus, replaceOptimisticMessage, incrementUnread, clearUnread, updateReactions, updateRoomLastMessage  } = chatSlice.actions;
export default chatSlice.reducer;
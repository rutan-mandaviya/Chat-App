import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { 
  connectSocket, disconnectSocket, onMessageReceived, 
  onMessageSent, onMessagesRead, onReactionUpdated, 
  onUserOffline, onUserOnline, onUserTyping 
} from "../services/socket";
import { 
  addMessage, incrementUnread, replaceOptimisticMessage, 
  setTyping, updateMessageStatus, updateReactions, updateUserOnlineStatus 
} from "../store/slices/chatSlice";

export const useSocketManager = (token, user) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token || !user) return;

    console.log('🔌 Connecting socket for user:', user.id);
    const socket = connectSocket(token);

    // Set up listeners - ONLY ONCE
    onMessageReceived((data) => {
      const isMyMessage = data.message.senderId === user.id;
      const isTextMessage = data.message.type === 'text';
      
      // Skip ONLY my own TEXT messages (already added optimistically)
      if (isMyMessage && isTextMessage && data.message.tempId) {
        console.log('⏭️ Skipping - optimistic message already added');
        return;
      }

      // Add all other messages
      dispatch(addMessage({ roomId: data.roomId, message: data.message }));

      // Increment unread only for others' messages
      if (!isMyMessage) {
        dispatch(incrementUnread({
          roomId: data.roomId,
          senderId: data.message.senderId,
          currentUserId: user.id,
        }));
      }
    });

    onUserTyping((data) => {
      dispatch(setTyping(data));
    });

    onUserOnline((data) => {
      dispatch(updateUserOnlineStatus({ userId: data.userId, isOnline: true }));
    });

    onUserOffline((data) => {
      dispatch(updateUserOnlineStatus({ userId: data.userId, isOnline: false, lastSeen: data.lastSeen }));
    });

    onMessageSent((data) => {
      dispatch(replaceOptimisticMessage({ tempId: data.message.tempId, message: data.message }));
    });

    onMessagesRead((data) => {
      dispatch(updateMessageStatus({ messageIds: data.messageIds, roomId: data.roomId }));
    });

    onReactionUpdated((data) => {
      console.log('👍 Reaction updated:', data);
      dispatch(updateReactions({
        messageId: data.messageId,
        reactions: data.reactions,
      }));
    });

    // Cleanup on unmount
    return () => {
      console.log('🔌 Disconnecting socket');
      disconnectSocket();
    };
  }, [token, user, dispatch]);
};

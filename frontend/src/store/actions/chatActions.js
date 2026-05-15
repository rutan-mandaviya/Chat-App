import api from '../../api/axios';
import { setRooms, setMessages, setLoading } from '../slices/chatSlice';

export const fetchRooms = () => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const { data } = await api.get('/chat/rooms');
    dispatch(setRooms(data));
  } catch (error) {
    console.error('Fetch rooms error:', error);
  } finally {
    dispatch(setLoading(false));
  }
};


export const fetchMessages = (roomId, limit = 50, offset = 0) => async (dispatch) => {
  try {
    const { data } = await api.get(`/chat/rooms/${roomId}/messages`, {
      params: { limit, offset }
    });
   
    dispatch(setMessages({ roomId, messages: data }));
  } catch (error) {
    console.error('Fetch messages error:', error);
  }
};

export const createRoom = (otherUserId) => async (dispatch) => {
  try {
    const { data } = await api.post('/chat/rooms', { otherUserId });
    dispatch(fetchRooms());
    return data;
  } catch (error) {
    console.error('Create room error:', error);
    throw error;
  }
};

// NEW: Clear chat history
export const clearChatHistory = (roomId) => async (dispatch) => {
  try {
    const { data } = await api.delete(`/chat/rooms/${roomId}/clear`);
    
    // Clear messages from Redux
    dispatch(setMessages({ roomId, messages: [] }));
    
    return data;
  } catch (error) {
    console.error('Clear chat error:', error);
    throw error;
  }
};
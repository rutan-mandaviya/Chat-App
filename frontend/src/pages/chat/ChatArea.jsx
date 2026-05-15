import { memo, useState, useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addMessage, clearUnread, setSelectedRoom } from '../../store/slices/chatSlice';
import { clearChatHistory } from '../../store/actions/chatActions';
import { sendMessage, markMessagesRead, startTyping, stopTyping } from '../../services/socket';
import api from '../../api/axios';

// Imported Micro-Components
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import ChatFooter from './ChatFooter';
import UserProfilePanel from './UserProfilePanel'; // <--- Naya imported
import ConfirmDialog from '../../components/common/ConfirmDialog';

const ChatArea = memo(() => {
  const dispatch = useDispatch();
  const { selectedRoom, messages, typing } = useSelector(state => state.chat);
  const { user } = useSelector(state => state.auth);

  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);

  const typingTimeout = useRef(null);

  const roomMessages = selectedRoom?.id ? messages[selectedRoom.id] || [] : [];
  const other = selectedRoom?.participants?.find(p => p.userId !== user?.id)?.user;
  console.log("oitherssssssss", other)
  const isDraft = selectedRoom?.isDraft === true;
  const isOtherTyping = selectedRoom?.id && typing[selectedRoom.id] === other?.id;

  // Mark as read logic
  useEffect(() => {
    if (selectedRoom?.id && !isDraft) {
      dispatch(clearUnread(selectedRoom.id));
      markMessagesRead(selectedRoom.id, user.id);
    }
  }, [selectedRoom?.id, isDraft, user?.id, dispatch]);


  // 📱 MOBILE HARDWARE BACK BUTTON LOGIC
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    
    // Sirf tab push history karo jab room khule
    if (selectedRoom?.id && isMobile) {
      window.history.pushState({ isChatOpen: true }, '');
    }
    
    const handleHardwareBack = (e) => {
      if (selectedRoom?.id) {
        dispatch(setSelectedRoom(null));
        setShowProfilePanel(false);
      }
    };
    
    window.addEventListener('popstate', handleHardwareBack);
    
    return () => {
      window.removeEventListener('popstate', handleHardwareBack);
    };
  }, [selectedRoom?.id, dispatch]); // Dhyan dein: Yahan roomMessages.length nahi hai!
 // ✅ MARK MESSAGES AS READ LOGIC
  useEffect(() => {
    if (selectedRoom?.id && !isDraft && roomMessages.length > 0) {
      const unreadMessages = roomMessages.filter(
        msg => msg.senderId !== user.id && msg.status !== 'read'
      );
      
      if (unreadMessages.length > 0) {
        markMessagesRead(selectedRoom.id, user.id);
        dispatch(clearUnread(selectedRoom.id));
      }
    }
  }, [roomMessages.length, selectedRoom?.id, isDraft, user?.id, dispatch]);
  // Typing Handler
  const handleTextChange = useCallback((value) => {
    setText(value);
    if (selectedRoom?.id && !isDraft) {
      startTyping(selectedRoom.id, user.id);
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        stopTyping(selectedRoom.id, user.id);
      }, 2000);
    }
  }, [selectedRoom?.id, isDraft, user?.id]);

  useEffect(() => {
    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, []);

  // File & Send Logic
  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  }, []);

  const handleSend = useCallback(async () => {
    if (selectedFile) {
      try {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);
        if (text.trim()) formData.append('caption', text);

        let roomId = selectedRoom.id;
        if (isDraft) {
          const { data } = await api.post('/chat/rooms', { otherUserId: other.id });
          roomId = data.id;
          dispatch(setSelectedRoom(data));
        }

        await api.post(`/chat/rooms/${roomId}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        setSelectedFile(null);
        setFilePreview(null);
        setText('');
      } catch (error) {
        console.error('Upload error:', error);
        alert('Failed to upload file');
      } finally {
        setUploading(false);
      }
    } else if (text.trim()) {
      try {
        let roomId = selectedRoom.id;
        if (isDraft) {
          const { data } = await api.post('/chat/rooms', { otherUserId: other.id });
          roomId = data.id;
          dispatch(setSelectedRoom(data));
        }

        const tempId = `temp_${Date.now()}_${Math.random()}`;
        const optimisticMsg = {
          id: null, tempId, roomId, senderId: user.id, content: text,
          type: 'text', status: 'sent', createdAt: new Date().toISOString(),
          sender: user, reactions: [],
        };
        stopTyping(selectedRoom.id, user.id);
        dispatch(addMessage({ roomId, message: optimisticMsg }));
        sendMessage({ roomId, content: text, userId: user.id, tempId });
        setText('');
      } catch (error) {
        console.error('Send error:', error);
      }
    }
  }, [text, selectedFile, selectedRoom, user, other, isDraft, dispatch]);

  const handleClearChat = useCallback(async () => {
    try {
      await dispatch(clearChatHistory(selectedRoom.id)).unwrap();
      setShowClearConfirm(false);
      alert('Chat cleared successfully');
    } catch (error) {
      alert('Failed to clear chat');
    }
  }, [selectedRoom, dispatch]);

  // Mobile Back Button Logic
  const handleBack = useCallback(() => {

    dispatch(setSelectedRoom(null));


    setShowProfilePanel(false);
  }, [dispatch]);

  if (!selectedRoom) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center max-w-xs">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-center mb-3 md:mb-4 mx-auto">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-purple-200 md:w-8 md:h-8">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h2 className="text-base md:text-lg font-bold text-slate-800">Select a chat</h2>
          <p className="text-slate-500 text-xs md:text-sm mt-2">Choose a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1  flex flex-col bg-white h-full relative overflow-hidden">
      <ChatHeader className="shrink-0"
        user={other}
        isTyping={isOtherTyping}
        onBack={handleBack}
        onClearChat={() => setShowClearConfirm(true)}
        onViewProfile={() => setShowProfilePanel(true)}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <div className={`flex-1 flex flex-col w-full min-w-0 transition-all duration-300 ${showProfilePanel ? 'mr-0 md:mr-64 lg:mr-80' : ''}`}>
          <MessageList
            messages={roomMessages}
            currentUserId={user.id}
            otherUser={other}
          />

          <ChatFooter
            value={text}
            onChange={handleTextChange}
            onSend={handleSend}
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            filePreview={filePreview}
            onClearFile={() => {
              setSelectedFile(null);
              setFilePreview(null);
            }}
            disabled={uploading}
          />
        </div>

        {/* 1. Naya Extracted Component Yahan Laga Hai */}
        {showProfilePanel && (
          <UserProfilePanel
            other={other}
            onClose={() => setShowProfilePanel(false)}
          />
        )}
      </div>

      <ConfirmDialog
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearChat}
        title="Clear Chat History?"
        message="This will permanently delete all your messages in this conversation. This action cannot be undone."
        confirmText="Clear Chat"
        confirmColor="red"
      />
    </div>
  );
});

export default ChatArea;
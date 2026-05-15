import { memo, useState, useEffect, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedRoom, toggleNewChat, updateRoomLastMessage } from '../../store/slices/chatSlice';
import { fetchMessages } from '../../store/actions/chatActions';
import api from '../../api/axios';

// Imported Micro-Components
import SidebarHeader from '../../components/chat/sidebar/SidebarHeader';
// import NewUserItem from './NewUserItem';
// import ChatListItem from './ChatListItem';
import NewUserItem from '../../components/chat/sidebar/NewUserItem';
import ChatListItem from '../../components/chat/sidebar/ChatListItem';

const ConversationList = memo(() => {
  const dispatch = useDispatch();
  const { rooms, selectedRoom, loading, showNewChat, messages } = useSelector(state => state.chat);
  const { user } = useSelector(state => state.auth);
  
  const [search, setSearch] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Update last message logic (Optimized check included)
  useEffect(() => {
    if (!rooms || rooms.length === 0) return;
    
    rooms.forEach(room => {
      const roomMessages = messages[room.id] || [];
      if (roomMessages.length > 0) {
        const latestMessage = roomMessages[roomMessages.length - 1];
        const currentLastTime = room.lastMessage?.createdAt ? new Date(room.lastMessage.createdAt).getTime() : 0;
        const newMsgTime = new Date(latestMessage.createdAt).getTime();

        if (newMsgTime > currentLastTime) {
          dispatch(updateRoomLastMessage({
            roomId: room.id,
            lastMessage: latestMessage,
            updatedAt: latestMessage.createdAt
          }));
        }
      }
    });
  }, [messages, dispatch]);

  const handleSelect = useCallback((room) => {
    dispatch(setSelectedRoom(room));
    dispatch(fetchMessages(room.id));
    dispatch(toggleNewChat(false));
  }, [dispatch]);

  const handleNewChatClick = async () => {
    dispatch(toggleNewChat(true));
    setLoadingUsers(true);
    try {
      const { data } = await api.get('/chat/users');
      setAllUsers(data);
    } catch (error) {
      console.error('Fetch users error:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleUserSelect = useCallback((userId) => {
    const selectedUser = allUsers.find(u => u.id === userId);
    const tempRoom = {
      id: null,
      isDraft: true,
      type: 'dm',
      participants: [
        { userId: user.id, user },
        { userId: selectedUser.id, user: selectedUser }
      ]
    };
    dispatch(setSelectedRoom(tempRoom));
    dispatch(toggleNewChat(false));
  }, [allUsers, user, dispatch]);

  const handleBack = () => {
    dispatch(toggleNewChat(false));
    setSearch('');
  };

  // Filter Logic
  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    if (showNewChat) {
      return allUsers.filter(u => u.email?.toLowerCase().includes(query));
    }
    return rooms.filter(r => {
      const other = r.participants?.find(p => p.userId !== user?.id)?.user;
      return other?.email?.toLowerCase().includes(query) || other?.name?.toLowerCase().includes(query);
    });
  }, [search, showNewChat, allUsers, rooms, user?.id]);

  return (
    <aside className={`${
      selectedRoom ? 'hidden md:flex' : 'flex'
    } w-full md:w-72 lg:w-80 border-r border-slate-200 flex-col bg-white shrink-0 h-full`}>
      
      {/* 1. Extracted Header */}
      <SidebarHeader 
        showNewChat={showNewChat}
        search={search}
        onSearchChange={setSearch}
        onNewChatClick={handleNewChatClick}
        onBackClick={handleBack}
      />

      {/* 2. List Container */}
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5 custom-scrollbar pb-4">
        {loading || loadingUsers ? (
          <div className="flex justify-center items-center h-32">
            <div className="w-6 h-6 border-2 border-purple-700 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : showNewChat ? (
          
          // NEW CHAT LIST
          filtered.length > 0 ? (
            filtered.map(usr => (
              <NewUserItem 
                key={usr.id} 
                usr={usr} 
                onSelect={handleUserSelect} 
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <p className="text-xs text-slate-400 italic">No other registered users found.</p>
            </div>
          )
          
        ) : (
          
          // EXISTING CONVERSATIONS LIST
          filtered.length > 0 ? (
            filtered.map(room => (
              <ChatListItem 
                key={room.id}
                room={room}
                currentUser={user}
                isActive={selectedRoom?.id === room.id}
                onSelect={handleSelect}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <p className="text-xs text-slate-400 italic">No recent conversations yet.</p>
            </div>
          )
          
        )}
      </div>
    </aside>
  );
});

export default ConversationList;